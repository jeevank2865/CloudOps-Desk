import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import net from 'node:net';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';

let mongod, directory, a, b, incidentA, incidentB;
const password = 'correct horse battery';
const incident = { title: 'Gateway outage', description: 'Gateway is returning errors', service: 'Gateway', environment: 'Production', severity: 'Critical' };
const auth = (token) => `Bearer ${token}`;
before(async () => {
  process.env.JWT_SECRET = 'isolated-integration-test-secret-at-least-32-bytes';
  directory = await mkdtemp(path.join(tmpdir(), 'cloudops-test-'));
  const port = await new Promise((resolve, reject) => { const server = net.createServer(); server.on('error', reject); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); });
  mongod = spawn('mongod', ['--bind_ip', '127.0.0.1', '--port', String(port), '--dbpath', directory, '--quiet'], { stdio: 'ignore' });
  let spawnError; mongod.on('error', (error) => { spawnError = error; });
  const uri = `mongodb://127.0.0.1:${port}/cloudops_isolated_test?directConnection=true`;
  for (let i = 0; i < 50; i++) { if (spawnError) throw spawnError; try { await mongoose.connect(uri, { serverSelectionTimeoutMS: 250 }); return; } catch { await new Promise((resolve) => setTimeout(resolve, 100)); } }
  throw new Error('Could not start isolated temporary MongoDB');
});
after(async () => { await mongoose.disconnect(); if (mongod && mongod.exitCode === null && !mongod.killed) { mongod.kill('SIGTERM'); await new Promise((resolve) => { mongod.once('exit', resolve); setTimeout(resolve, 5000).unref(); }); } if (directory) await rm(directory, { recursive: true, force: true }); });

test('API security and incident workflows', async (t) => {
  await t.test('registration, duplicate email, hashing and safe serialization', async () => {
    let response = await request(app).post('/api/auth/register').send({ name: 'User Alpha', email: 'alpha@example.com', password }).expect(201); a = response.body.token; assert.ok(a); assert.equal(response.body.user.password, undefined);
    const user = await User.findOne({ email: 'alpha@example.com' }).select('+password'); assert.notEqual(user.password, password); assert.ok(await user.comparePassword(password)); assert.equal(user.toJSON().password, undefined);
    await request(app).post('/api/auth/register').send({ name: 'User Alpha', email: 'alpha@example.com', password }).expect(409);
    response = await request(app).post('/api/auth/register').send({ name: 'User Beta', email: 'beta@example.com', password }).expect(201); b = response.body.token;
  });
  await t.test('login, incorrect password and missing or invalid JWT', async () => {
    const response = await request(app).post('/api/auth/login').send({ email: 'alpha@example.com', password }).expect(200); assert.ok(response.body.token);
    const invalid = await request(app).post('/api/auth/login').send({ email: 'alpha@example.com', password: 'wrong password' }).expect(401); assert.match(invalid.body.message, /Invalid email or password/);
    await request(app).get('/api/incidents').expect(401); await request(app).get('/api/incidents').set('Authorization', 'Bearer invalid').expect(401);
    const expired = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, { expiresIn: -1 });
    await request(app).get('/api/incidents').set('Authorization', auth(expired)).expect(401);
  });
  await t.test('multibyte password byte boundary', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Boundary User', email: 'boundary@example.com', password: 'é'.repeat(36) }).expect(201);
    await request(app).post('/api/auth/login').send({ email: 'boundary@example.com', password: 'é'.repeat(36) }).expect(200);
    await request(app).post('/api/auth/register').send({ name: 'Too Long', email: 'long@example.com', password: 'é'.repeat(36) + 'a' }).expect(400);
    await request(app).post('/api/auth/login').send({ email: 'boundary@example.com', password: 'é'.repeat(36) + 'a' }).expect(400);
    await assert.rejects(new User({ name: 'Long User', email: 'longmodel@example.com', password: 'é'.repeat(37) }).validate());
  });
  await t.test('create and allowlist fields', async () => {
    let response = await request(app).post('/api/incidents').set('Authorization', auth(a)).send({ ...incident, _id: '507f1f77bcf86cd799439011', reportedBy: '507f1f77bcf86cd799439012', status: 'Resolved', resolvedAt: '2020-01-01', resolutionNotes: 'injected' }).expect(201);
    incidentA = response.body.incident; assert.notEqual(incidentA._id, '507f1f77bcf86cd799439011'); assert.notEqual(incidentA.reportedBy, '507f1f77bcf86cd799439012'); assert.equal(incidentA.status, 'Open'); assert.equal(incidentA.resolvedAt, null); assert.equal(incidentA.resolutionNotes, '');
    response = await request(app).post('/api/incidents').set('Authorization', auth(b)).send({ ...incident, title: 'Beta private incident', severity: 'Low' }).expect(201); incidentB = response.body.incident;
  });
  await t.test('two-user isolation for list, read, update, delete and statistics', async () => {
    const list = await request(app).get('/api/incidents').set('Authorization', auth(a)).expect(200); assert.deepEqual(list.body.incidents.map((item) => item._id), [incidentA._id]);
    await request(app).get(`/api/incidents/${incidentB._id}`).set('Authorization', auth(a)).expect(404);
    await request(app).patch(`/api/incidents/${incidentB._id}`).set('Authorization', auth(a)).send({ title: 'Compromised' }).expect(404);
    await request(app).delete(`/api/incidents/${incidentB._id}`).set('Authorization', auth(a)).expect(404);
    const stats = await request(app).get('/api/incidents/stats').set('Authorization', auth(a)).expect(200); assert.equal(stats.body.totalIncidents, 1); assert.equal(stats.body.severityDistribution.Low, 0); assert.equal(stats.body.severityDistribution.Critical, 1);
    const unchanged = await request(app).get(`/api/incidents/${incidentB._id}`).set('Authorization', auth(b)).expect(200); assert.equal(unchanged.body.incident.title, incidentB.title); assert.equal(unchanged.body.incident.status, 'Open');
  });
  await t.test('retrieve, search, filters, update, resolve and reopen', async () => {
    await request(app).get(`/api/incidents/${incidentA._id}`).set('Authorization', auth(a)).expect(200);
    let result = await request(app).get('/api/incidents').query({ search: 'gateway', severity: 'Critical', status: 'Open', sort: 'asc' }).set('Authorization', auth(a)).expect(200); assert.equal(result.body.count, 1);
    result = await request(app).get('/api/incidents').query({ search: 'absent' }).set('Authorization', auth(a)).expect(200); assert.equal(result.body.count, 0);
    result = await request(app).patch(`/api/incidents/${incidentA._id}`).set('Authorization', auth(a)).send({ status: 'Resolved', resolutionNotes: 'Service restored' }).expect(200); assert.ok(result.body.incident.resolvedAt); assert.equal(result.body.incident.resolutionNotes, 'Service restored');
    result = await request(app).patch(`/api/incidents/${incidentA._id}`).set('Authorization', auth(a)).send({ status: 'In Progress', title: 'Gateway issue' }).expect(200); assert.equal(result.body.incident.resolvedAt, null); assert.equal(result.body.incident.title, 'Gateway issue');
  });
  await t.test('invalid input and malformed JSON', async () => {
    await request(app).post('/api/incidents').set('Authorization', auth(a)).send({ ...incident, severity: 'Impossible' }).expect(400);
    await request(app).get('/api/incidents').query({ sort: 'invalid' }).set('Authorization', auth(a)).expect(400);
    const response = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{invalid').expect(400); assert.equal(response.body.message, 'Malformed JSON request body');
  });
  await t.test('delete incident', async () => { await request(app).delete(`/api/incidents/${incidentA._id}`).set('Authorization', auth(a)).expect(204); await request(app).get(`/api/incidents/${incidentA._id}`).set('Authorization', auth(a)).expect(404); });
});

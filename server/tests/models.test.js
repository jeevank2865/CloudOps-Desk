import assert from 'node:assert/strict';
import test from 'node:test';
import Incident from '../models/Incident.js';
import User from '../models/User.js';

test('User schema requires a valid unique email and hides password in JSON', async () => {
  const user = new User({ name: 'Ada Lovelace', email: 'not-an-email', password: 'password123' });
  await assert.rejects(user.validate(), /valid email address/);
  assert.equal(User.schema.path('email').options.unique, true);

  user.email = 'ada@example.com';
  await user.validate();
  assert.equal('password' in user.toJSON(), false);
});

test('Incident schema enforces required fields and enum values', async () => {
  const incident = new Incident({
    title: 'API outage',
    description: 'Requests are returning errors.',
    service: 'Gateway',
    environment: 'Staging',
    severity: 'Urgent',
    reportedBy: '507f1f77bcf86cd799439011',
  });
  await assert.rejects(incident.validate(), /`Staging` is not a valid enum value/);
  assert.equal(incident.status, 'Open');
});

test('Incident schema accepts the requested values', async () => {
  const incident = new Incident({
    title: 'Worker queue delay',
    description: 'Background jobs have been delayed for five minutes.',
    service: 'Worker',
    environment: 'Production',
    severity: 'Critical',
    status: 'In Progress',
    reportedBy: '507f1f77bcf86cd799439011',
  });

  await incident.validate();
});

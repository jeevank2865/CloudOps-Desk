import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import app from './app.js';
import connectDB from './config/db.js';

dotenv.config({ quiet: true });

async function start() {
  const { MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN = '7d', PORT = '5000' } = process.env;
  if (!MONGO_URI || !/^mongodb(?:\+srv)?:\/\//.test(MONGO_URI)) throw new Error('Invalid MongoDB configuration');
  if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32) throw new Error('Invalid JWT signing configuration');
  if (!/^\d+$/.test(PORT) || Number(PORT) < 1 || Number(PORT) > 65535) throw new Error('Invalid port configuration');
  try { jwt.sign({ userId: 'configuration-check' }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN }); } catch { throw new Error('Invalid JWT signing configuration'); }
  await connectDB(MONGO_URI);
  const server = app.listen(Number(PORT), () => console.log(`Server listening on port ${PORT}`));
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
start().catch((error) => {
  const category = ['Invalid MongoDB configuration', 'Invalid JWT signing configuration', 'Invalid port configuration'].includes(error.message) ? error.message : 'Database connection or startup failed';
  console.error(`Startup error: ${category}`);
  process.exitCode = 1;
});

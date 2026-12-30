const app = require('../src/app');
const { connectDB } = require('../src/config/db');
const { env } = require('../src/config/env');

let connectionPromise = null;

async function ensureDbConnected() {
  if (!env.mongodbUri) return;
  if (!connectionPromise) {
    connectionPromise = connectDB(env.mongodbUri).catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  await connectionPromise;
}

module.exports = async (req, res) => {
  try {
    if (req.url !== '/' && !req.url.startsWith('/api/health')) {
      await ensureDbConnected();
    } else if (req.url.startsWith('/api/health') && env.mongodbUri) {
      try {
        await ensureDbConnected();
      } catch {
        // /api/health reports degraded database status cleanly
      }
    }
  } catch (err) {
    return res.status(503).json({
      success: false,
      message: 'Database connection failed. Please configure MONGODB_URI in Vercel environment variables.',
    });
  }
  return app(req, res);
};

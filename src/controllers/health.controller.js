import mongoose from 'mongoose';

export const health = async (_req, res) => {
  const out = {
    status: 'ok',
    db: 'disconnected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  };
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().ping();
      out.db = 'connected';
    }
  } catch {
    out.status = 'error';
  }
  res.status(out.status === 'ok' ? 200 : 503).json(out);
};

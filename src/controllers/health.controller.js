import mongoose from 'mongoose';

// version simple, en otro commit la ampliamos con db status
export const health = (_req, res) =>
  res.json({
    ok: true,
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    t: Date.now(),
  });

import { AppError } from '../utils/AppError.js';
import { notify5xx } from '../services/slack.service.js';

export const errorMw = (err, req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ ok: false, msg: err.message, info: err.info });
  }
  if (err.code === 11000) {
    return res.status(409).json({ ok: false, msg: 'duplicado', info: err.keyValue });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ ok: false, msg: err.message });
  }
  if (err.name === 'MulterError') {
    return res.status(400).json({ ok: false, msg: err.message });
  }
  console.error('unhandled', err);
  // 5xx -> notificar a slack
  notify5xx(req, err);
  res.status(500).json({ ok: false, msg: 'fallo del server' });
};

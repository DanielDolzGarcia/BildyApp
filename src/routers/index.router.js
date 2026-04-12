import { Router } from 'express';
import userRouter from './user.router.js';

const r = Router();

r.get('/health', (_req, res) => res.json({ ok: true, t: Date.now() }));
r.use('/user', userRouter);

export default r;

import { Router } from 'express';
import userRouter from './user.routes.js';
import clientRouter from './client.routes.js';
import projectRouter from './project.routes.js';
import deliveryNoteRouter from './deliverynote.routes.js';
import { health } from '../controllers/health.controller.js';

const r = Router();

r.get('/health', health);
r.use('/user', userRouter);
r.use('/client', clientRouter);
r.use('/project', projectRouter);
r.use('/deliverynote', deliveryNoteRouter);

export default r;

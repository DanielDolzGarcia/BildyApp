import { Router } from 'express';
import * as C from '../controllers/user.controller.js';
import { authMw } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { uploader } from '../middleware/upload.middleware.js';
import { V } from '../schemas/user.schema.js';

const r = Router();

r.post('/register', validate(V.register), C.register);
r.post('/login', validate(V.login), C.login);
r.post('/refresh', validate(V.refresh), C.refresh);

r.put('/validation', authMw, validate(V.confirm), C.confirm);
r.put('/register', authMw, validate(V.onboarding), C.onboarding);
r.patch('/company', authMw, validate(V.company), C.company);
r.patch('/logo', authMw, uploader.single('logo'), C.logo);
r.get('/', authMw, C.me);
r.post('/logout', authMw, C.logout);
r.delete('/', authMw, validate(V.remove), C.remove);
r.post('/invite', authMw, requireRole('admin'), validate(V.invite), C.invite);
r.patch('/password', authMw, validate(V.changePass), C.changePassword);

export default r;

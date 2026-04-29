import { Router } from 'express';
import * as C from '../controllers/project.controller.js';
import { authMw } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { VProject } from '../schemas/project.schema.js';

const r = Router();

r.use(authMw);

r.get('/archived', C.archived);
r.patch('/:id/restore', validate(VProject.byId), C.restore);

r.post('/', validate(VProject.create), C.create);
r.put('/:id', validate(VProject.update), C.update);
r.get('/', validate(VProject.list), C.list);
r.get('/:id', validate(VProject.byId), C.byId);
r.delete('/:id', validate(VProject.remove), C.remove);

export default r;

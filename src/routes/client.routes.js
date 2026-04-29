import { Router } from 'express';
import * as C from '../controllers/client.controller.js';
import { authMw } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { VClient } from '../schemas/client.schema.js';

const r = Router();

r.use(authMw);

r.get('/archived', C.archived);
r.patch('/:id/restore', validate(VClient.byId), C.restore);

r.post('/', validate(VClient.create), C.create);
r.put('/:id', validate(VClient.update), C.update);
r.get('/', validate(VClient.list), C.list);
r.get('/:id', validate(VClient.byId), C.byId);
r.delete('/:id', validate(VClient.remove), C.remove);

export default r;

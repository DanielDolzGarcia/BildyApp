import { Router } from 'express';
import * as C from '../controllers/deliverynote.controller.js';
import { authMw } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { memUploader } from '../middleware/upload.middleware.js';
import { VDeliveryNote } from '../schemas/deliverynote.schema.js';

const r = Router();

r.use(authMw);

r.post('/', validate(VDeliveryNote.create), C.create);
r.get('/', validate(VDeliveryNote.list), C.list);
r.get('/pdf/:id', validate(VDeliveryNote.byId), C.pdf);
r.get('/:id', validate(VDeliveryNote.byId), C.byId);
r.patch('/:id/sign', memUploader.single('signature'), validate(VDeliveryNote.sign), C.sign);
r.delete('/:id', validate(VDeliveryNote.remove), C.remove);

export default r;

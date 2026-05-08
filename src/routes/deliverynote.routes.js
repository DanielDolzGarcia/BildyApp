import { Router } from 'express';
import * as C from '../controllers/deliverynote.controller.js';
import { authMw } from '../middleware/auth.middleware.js';
import { tenantMw } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { memUploader } from '../middleware/upload.middleware.js';
import { VDeliveryNote } from '../schemas/deliverynote.schema.js';

const r = Router();

r.use(authMw, tenantMw);

/**
 * @openapi
 * tags:
 *   - name: DeliveryNote
 *     description: Albaranes (horas o materiales)
 */

/**
 * @openapi
 * /api/deliverynote:
 *   post:
 *     tags: [DeliveryNote]
 *     security: [{ bearerAuth: [] }]
 *     summary: Crea un albaran
 *     responses:
 *       201: { description: creado }
 *       400: { description: validacion / proyecto invalido }
 *   get:
 *     tags: [DeliveryNote]
 *     security: [{ bearerAuth: [] }]
 *     summary: Lista paginada de albaranes
 *     parameters:
 *       - in: query
 *         name: project
 *         schema: { type: string }
 *       - in: query
 *         name: client
 *         schema: { type: string }
 *       - in: query
 *         name: format
 *         schema: { type: string, enum: [material, hours] }
 *       - in: query
 *         name: signed
 *         schema: { type: string, enum: [true, false] }
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date }
 */
r.post('/', validate(VDeliveryNote.create), C.create);
r.get('/', validate(VDeliveryNote.list), C.list);

/**
 * @openapi
 * /api/deliverynote/pdf/{id}:
 *   get:
 *     tags: [DeliveryNote]
 *     security: [{ bearerAuth: [] }]
 *     summary: Descarga el albaran en PDF
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: pdf }
 *       302: { description: redirect a la nube }
 */
r.get('/pdf/:id', validate(VDeliveryNote.byId), C.pdf);

/**
 * @openapi
 * /api/deliverynote/{id}:
 *   get:
 *     tags: [DeliveryNote]
 *     security: [{ bearerAuth: [] }]
 *     summary: Obtiene un albaran (con populate)
 *   delete:
 *     tags: [DeliveryNote]
 *     security: [{ bearerAuth: [] }]
 *     summary: Borra (solo si no esta firmado)
 *     responses:
 *       200: { description: ok }
 *       409: { description: ya firmado }
 *
 * /api/deliverynote/{id}/sign:
 *   patch:
 *     tags: [DeliveryNote]
 *     security: [{ bearerAuth: [] }]
 *     summary: Firma el albaran (multipart con campo signature)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               signature:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200: { description: firmado }
 *       409: { description: ya firmado }
 */
r.get('/:id', validate(VDeliveryNote.byId), C.byId);
r.patch('/:id/sign', memUploader.single('signature'), validate(VDeliveryNote.sign), C.sign);
r.delete('/:id', validate(VDeliveryNote.remove), C.remove);

export default r;

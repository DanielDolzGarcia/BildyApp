import { Router } from 'express';
import * as C from '../controllers/client.controller.js';
import { authMw } from '../middleware/auth.middleware.js';
import { tenantMw } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { VClient } from '../schemas/client.schema.js';

const r = Router();

r.use(authMw, tenantMw);

/**
 * @openapi
 * tags:
 *   - name: Client
 *     description: Clientes de la empresa
 */

/**
 * @openapi
 * /api/client/archived:
 *   get:
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     summary: Lista clientes archivados
 *     responses:
 *       200: { description: ok }
 *       401: { description: sin auth }
 */
r.get('/archived', C.archived);

/**
 * @openapi
 * /api/client/{id}/restore:
 *   patch:
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     summary: Restaura un cliente archivado
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: ok }
 *       404: { description: no existe }
 */
r.patch('/:id/restore', validate(VClient.byId), C.restore);

/**
 * @openapi
 * /api/client:
 *   post:
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     summary: Crea un cliente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Client' }
 *     responses:
 *       201: { description: creado }
 *       400: { description: validacion }
 *       409: { description: cif repetido }
 *   get:
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     summary: Lista paginada de clientes
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: name
 *         schema: { type: string }
 *     responses:
 *       200: { description: ok }
 */
r.post('/', validate(VClient.create), C.create);
r.get('/', validate(VClient.list), C.list);

/**
 * @openapi
 * /api/client/{id}:
 *   get:
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     summary: Obtiene un cliente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: ok }
 *       404: { description: no existe }
 *   put:
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     summary: Actualiza un cliente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: ok }
 *   delete:
 *     tags: [Client]
 *     security: [{ bearerAuth: [] }]
 *     summary: Borra cliente (soft por defecto)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: soft
 *         schema: { type: string, enum: [true, false], default: true }
 *     responses:
 *       200: { description: ok }
 */
r.put('/:id', validate(VClient.update), C.update);
r.get('/:id', validate(VClient.byId), C.byId);
r.delete('/:id', validate(VClient.remove), C.remove);

export default r;

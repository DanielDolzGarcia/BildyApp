import { Router } from 'express';
import * as C from '../controllers/project.controller.js';
import { authMw } from '../middleware/auth.middleware.js';
import { tenantMw } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { VProject } from '../schemas/project.schema.js';

const r = Router();

r.use(authMw, tenantMw);

/**
 * @openapi
 * tags:
 *   - name: Project
 *     description: Proyectos asociados a clientes
 */

/**
 * @openapi
 * /api/project/archived:
 *   get:
 *     tags: [Project]
 *     security: [{ bearerAuth: [] }]
 *     summary: Lista proyectos archivados
 *     responses:
 *       200: { description: ok }
 */
r.get('/archived', C.archived);

/**
 * @openapi
 * /api/project/{id}/restore:
 *   patch:
 *     tags: [Project]
 *     security: [{ bearerAuth: [] }]
 *     summary: Restaura un proyecto archivado
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: ok }
 */
r.patch('/:id/restore', validate(VProject.byId), C.restore);

/**
 * @openapi
 * /api/project:
 *   post:
 *     tags: [Project]
 *     security: [{ bearerAuth: [] }]
 *     summary: Crea un proyecto
 *     responses:
 *       201: { description: creado }
 *       400: { description: cliente o codigo invalido }
 *       409: { description: codigo repetido }
 *   get:
 *     tags: [Project]
 *     security: [{ bearerAuth: [] }]
 *     summary: Lista paginada de proyectos
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: client
 *         schema: { type: string }
 *       - in: query
 *         name: active
 *         schema: { type: string, enum: [true, false] }
 *     responses:
 *       200: { description: ok }
 */
r.post('/', validate(VProject.create), C.create);
r.get('/', validate(VProject.list), C.list);

/**
 * @openapi
 * /api/project/{id}:
 *   get:
 *     tags: [Project]
 *     security: [{ bearerAuth: [] }]
 *     summary: Obtiene un proyecto
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: ok }
 *   put:
 *     tags: [Project]
 *     security: [{ bearerAuth: [] }]
 *     summary: Actualiza un proyecto
 *   delete:
 *     tags: [Project]
 *     security: [{ bearerAuth: [] }]
 *     summary: Borra proyecto (soft por defecto)
 *     parameters:
 *       - in: query
 *         name: soft
 *         schema: { type: string, enum: [true, false], default: true }
 */
r.put('/:id', validate(VProject.update), C.update);
r.get('/:id', validate(VProject.byId), C.byId);
r.delete('/:id', validate(VProject.remove), C.remove);

export default r;

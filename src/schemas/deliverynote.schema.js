import { z } from 'zod';

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'id invalido');
const idParam = z.object({ id: objectId });

const worker = z.object({
  name: z.string().min(1),
  hours: z.coerce.number().min(0),
});

// material o hours, segun el formato. lo validamos con un refine simple
const baseBody = z.object({
  project: objectId,
  format: z.enum(['material', 'hours']),
  description: z.string().optional().default(''),
  workDate: z.coerce.date().optional(),
  material: z.string().optional(),
  quantity: z.coerce.number().min(0).optional(),
  unit: z.string().optional(),
  hours: z.coerce.number().min(0).optional(),
  workers: z.array(worker).optional().default([]),
});

const createBody = baseBody.refine(
  (d) =>
    d.format === 'material'
      ? !!d.material && (d.quantity ?? 0) > 0
      : (d.hours ?? 0) > 0 || (d.workers && d.workers.length > 0),
  { message: 'faltan campos para el formato', path: ['format'] },
);

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  project: objectId.optional(),
  client: objectId.optional(),
  format: z.enum(['material', 'hours']).optional(),
  signed: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  sort: z.string().default('-workDate'),
});

export const VDeliveryNote = {
  create: { body: createBody },
  byId: { params: idParam },
  list: { query: listQuery },
  remove: { params: idParam },
  sign: { params: idParam },
};

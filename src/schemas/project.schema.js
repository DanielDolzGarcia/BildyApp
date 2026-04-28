import { z } from 'zod';

const addressShape = {
  street: z.string().default(''),
  number: z.string().default(''),
  postal: z.string().default(''),
  city: z.string().default(''),
  province: z.string().default(''),
};

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'id invalido');
const idParam = z.object({ id: objectId });

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  client: objectId.optional(),
  name: z.string().optional(),
  active: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  sort: z.string().default('-createdAt'),
});

const removeQuery = z.object({
  soft: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
});

export const VProject = {
  create: {
    body: z.object({
      name: z.string().min(2).trim(),
      projectCode: z.string().min(1).trim(),
      client: objectId,
      email: z.string().email().optional().or(z.literal('')),
      notes: z.string().optional().default(''),
      address: z.object(addressShape).default({}),
    }),
  },

  update: {
    params: idParam,
    body: z.object({
      name: z.string().min(2).trim().optional(),
      email: z.string().email().optional().or(z.literal('')),
      notes: z.string().optional(),
      active: z.boolean().optional(),
      address: z.object(addressShape).partial().optional(),
    }),
  },

  byId: { params: idParam },

  list: { query: listQuery },

  remove: {
    params: idParam,
    query: removeQuery,
  },
};

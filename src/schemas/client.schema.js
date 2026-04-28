import { z } from 'zod';

const cif = z
  .string()
  .regex(/^[A-HJNPQRSUVW0-9][0-9]{7}[0-9A-J]$/i, 'cif invalido')
  .transform((v) => v.toUpperCase());

const addressShape = {
  street: z.string().default(''),
  number: z.string().default(''),
  postal: z.string().default(''),
  city: z.string().default(''),
  province: z.string().default(''),
};

const idParam = z.object({ id: z.string().regex(/^[a-f0-9]{24}$/i, 'id invalido') });

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  name: z.string().optional(),
  sort: z.string().default('-createdAt'),
});

const removeQuery = z.object({
  soft: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
});

export const VClient = {
  create: {
    body: z.object({
      name: z.string().min(2, 'nombre corto').trim(),
      cif,
      email: z.string().email().optional().or(z.literal('')),
      phone: z.string().optional().default(''),
      address: z.object(addressShape).default({}),
    }),
  },

  update: {
    params: idParam,
    body: z.object({
      name: z.string().min(2).trim().optional(),
      email: z.string().email().optional().or(z.literal('')),
      phone: z.string().optional(),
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

import { z } from 'zod';

const email = z.string().email('email invalido').toLowerCase().trim();

const password = z
  .string()
  .min(8, 'minimo 8')
  .max(64, 'maximo 64')
  .regex(/[A-Z]/, 'falta mayuscula')
  .regex(/[a-z]/, 'falta minuscula')
  .regex(/[0-9]/, 'falta digito');

const cif = z
  .string()
  .regex(/^[A-HJNPQRSUVW][0-9]{7}[0-9A-J]$/i, 'cif invalido')
  .transform((v) => v.toUpperCase());

const nif = z
  .string()
  .regex(/^[0-9]{8}[A-Z]$/i, 'nif invalido')
  .transform((v) => v.toUpperCase());

const addressShape = {
  street: z.string().default(''),
  number: z.coerce.number().int().min(0).default(0),
  postal: z.string().default(''),
  city: z.string().default(''),
  province: z.string().default(''),
};

const businessBody = z.object({
  type: z.literal('business'),
  name: z.string().min(2, 'nombre corto').trim(),
  cif,
  ...addressShape,
});

const freelanceBody = z.object({
  type: z.literal('freelance'),
  ...addressShape,
});

export const V = {
  register: {
    body: z.object({ email, password }),
  },

  login: {
    body: z.object({ email, password: z.string().min(1, 'password vacia') }),
  },

  confirm: {
    body: z.object({
      code: z
        .string()
        .length(6, 'codigo de 6 digitos')
        .regex(/^[0-9]+$/, 'solo numeros'),
    }),
  },

  onboarding: {
    body: z
      .object({
        name: z.string().min(2, 'nombre corto').trim(),
        lastName: z.string().min(2, 'apellidos cortos').trim(),
        nif,
      })
      .refine((d) => d.name !== d.lastName, {
        message: 'nombre y apellido no pueden ser iguales',
        path: ['lastName'],
      }),
  },

  // discriminated union: business vs freelance
  company: {
    body: z.discriminatedUnion('type', [businessBody, freelanceBody]),
  },

  refresh: {
    body: z.object({ refreshToken: z.string().min(1) }),
  },

  invite: {
    body: z.object({ email }),
  },

  remove: {
    query: z.object({
      soft: z
        .enum(['true', 'false'])
        .default('true')
        .transform((v) => v === 'true'),
    }),
  },

  changePass: {
    body: z
      .object({
        currentPassword: z.string().min(1, 'falta password actual'),
        newPassword: password,
        confirmPassword: z.string(),
      })
      .refine((d) => d.newPassword === d.confirmPassword, {
        message: 'no coinciden',
        path: ['confirmPassword'],
      })
      .refine((d) => d.currentPassword !== d.newPassword, {
        message: 'tiene que ser distinta a la actual',
        path: ['newPassword'],
      }),
  },
};

import Joi from 'joi';

const password = Joi.string()
  .min(8)
  .max(64)
  .pattern(/[A-Z]/, 'uppercase')
  .pattern(/[a-z]/, 'lowercase')
  .pattern(/[0-9]/, 'digit')
  .required();

const email = Joi.string().email().lowercase().trim().required();
const cif = Joi.string().pattern(/^[A-HJNPQRSUVW][0-9]{7}[0-9A-J]$/i).required();
const nif = Joi.string().pattern(/^[0-9]{8}[A-Z]$/i).required();

export const V = {
  register: { body: Joi.object({ email, password }) },
  login: { body: Joi.object({ email, password: Joi.string().required() }) },
  confirm: {
    body: Joi.object({
      code: Joi.string().length(6).pattern(/^[0-9]+$/).required(),
    }),
  },
  onboarding: {
    body: Joi.object({
      name: Joi.string().min(2).required(),
      lastName: Joi.string().min(2).required(),
      nif,
    }).custom((v, h) =>
      v.name === v.lastName ? h.error('any.invalid') : v,
    ),
  },
  company: {
    body: Joi.alternatives().try(
      Joi.object({
        type: Joi.string().valid('business').required(),
        name: Joi.string().min(2).required(),
        cif,
        street: Joi.string().allow('').default(''),
        number: Joi.number().integer().min(0).default(0),
        postal: Joi.string().allow('').default(''),
        city: Joi.string().allow('').default(''),
        province: Joi.string().allow('').default(''),
      }),
      Joi.object({
        type: Joi.string().valid('freelance').required(),
        street: Joi.string().allow('').default(''),
        number: Joi.number().integer().min(0).default(0),
        postal: Joi.string().allow('').default(''),
        city: Joi.string().allow('').default(''),
        province: Joi.string().allow('').default(''),
      }),
    ),
  },
  refresh: { body: Joi.object({ refreshToken: Joi.string().required() }) },
  invite: { body: Joi.object({ email }) },
  remove: {
    query: Joi.object({
      soft: Joi.string().valid('true', 'false').default('true'),
    }),
  },
  changePass: {
    body: Joi.object({
      currentPassword: Joi.string().required(),
      newPassword: password,
      confirmPassword: Joi.string().required(),
    })
      .custom((v, h) =>
        v.newPassword !== v.confirmPassword ? h.error('any.invalid') : v,
      )
      .custom((v, h) =>
        v.currentPassword === v.newPassword ? h.error('any.invalid') : v,
      ),
  },
};

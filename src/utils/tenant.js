import { AppError } from './AppError.js';

// guard centralizado: el usuario tiene que tener empresa para tocar recursos
export const ensureCompany = (user) => {
  if (!user?.company) throw new AppError(400, 'sin empresa');
  return user.company;
};

import { ensureCompany } from '../utils/tenant.js';

// corre despues del authMw, garantiza que hay company y la pone en req.companyId
export const tenantMw = (req, _res, next) => {
  try {
    req.companyId = ensureCompany(req.user);
    next();
  } catch (e) {
    next(e);
  }
};

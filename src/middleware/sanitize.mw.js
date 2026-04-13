const scrub = (obj) => {
  if (!obj || typeof obj !== 'object') return;
  for (const k of Object.keys(obj)) {
    if (k[0] === '$' || k.includes('.')) {
      delete obj[k];
      continue;
    }
    if (typeof obj[k] === 'object') scrub(obj[k]);
  }
};

export const stripDangerKeys = (req, _res, next) => {
  scrub(req.body);
  next();
};

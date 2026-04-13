import multer from 'multer';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

const max = Number(process.env.LOGO_MAX_MB || 2);

export const uploader = multer({
  storage: multer.diskStorage({
    destination: (_r, _f, cb) => cb(null, 'storage'),
    filename: (_r, file, cb) => {
      const id = randomBytes(8).toString('hex');
      cb(null, `${Date.now()}_${id}${path.extname(file.originalname)}`);
    },
  }),
  fileFilter: (_r, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('formato no permitido'), ok);
  },
  limits: { fileSize: max * 1024 * 1024 },
});

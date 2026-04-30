import multer from 'multer';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

const max = Number(process.env.LOGO_MAX_MB || 2);

const imgOk = (file, cb) => {
  const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
  cb(ok ? null : new Error('formato no permitido'), ok);
};

// el de disco lo seguimos usando para el logo de la empresa
export const uploader = multer({
  storage: multer.diskStorage({
    destination: (_r, _f, cb) => cb(null, 'storage'),
    filename: (_r, file, cb) => {
      const id = randomBytes(8).toString('hex');
      cb(null, `${Date.now()}_${id}${path.extname(file.originalname)}`);
    },
  }),
  fileFilter: (_r, f, cb) => imgOk(f, cb),
  limits: { fileSize: max * 1024 * 1024 },
});

// el de memoria lo usa la firma para subir directo a la nube
export const memUploader = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_r, f, cb) => imgOk(f, cb),
  limits: { fileSize: max * 1024 * 1024 },
});

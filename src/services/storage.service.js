import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'node:stream';
import sharp from 'sharp';

let configured = false;
const setup = () => {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  configured = true;
};

const enabled = () => !!process.env.CLOUDINARY_CLOUD_NAME;

// si no hay cloudinary, devuelve un fake con url local para no romper en dev/test
const uploadStream = (buffer, options) =>
  new Promise((resolve, reject) => {
    setup();
    const stream = cloudinary.uploader.upload_stream(options, (err, res) => {
      if (err) reject(err);
      else resolve(res);
    });
    Readable.from(buffer).pipe(stream);
  });

export const uploadSignature = async (buffer) => {
  // sharp: redimensiono y paso a webp para reducir peso
  const optimized = await sharp(buffer)
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  if (!enabled()) {
    return { secure_url: `local://signature_${Date.now()}.webp`, public_id: null };
  }
  return uploadStream(optimized, { folder: 'bildyapp/signatures', resource_type: 'image' });
};

export const uploadPdf = async (buffer, name) => {
  if (!enabled()) {
    return { secure_url: `local://${name}`, public_id: null };
  }
  return uploadStream(buffer, {
    folder: 'bildyapp/pdf',
    resource_type: 'raw',
    public_id: name.replace(/\.pdf$/, ''),
    format: 'pdf',
  });
};

import { asyncHandler, AppError } from '../utils/AppError.js';
import { DeliveryNoteService } from '../services/deliverynote.service.js';
import { uploadSignature, uploadPdf } from '../services/storage.service.js';
import { buildDeliveryNotePdf } from '../services/pdf.service.js';

export const create = asyncHandler(async (req, res) => {
  const dn = await DeliveryNoteService.create(req.user, req.body);
  res.status(201).json(dn);
});

export const list = asyncHandler(async (req, res) => {
  res.json(await DeliveryNoteService.list(req.user, req.qv));
});

export const byId = asyncHandler(async (req, res) => {
  res.json(await DeliveryNoteService.byId(req.user, req.params.id));
});

export const remove = asyncHandler(async (req, res) => {
  await DeliveryNoteService.remove(req.user, req.params.id);
  res.json({ ok: true });
});

export const sign = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, 'falta imagen de firma');
  // pre-check: si no existe o no es de tu empresa, ni gastamos cloudinary
  const pre = await DeliveryNoteService.byId(req.user, req.params.id);
  if (pre.signed) throw new AppError(409, 'ya firmado');

  const up = await uploadSignature(req.file.buffer);
  let dn = await DeliveryNoteService.sign(req.user, req.params.id, {
    signatureUrl: up.secure_url,
  });
  // generamos el pdf y lo subimos a la nube tambien
  dn = await DeliveryNoteService.byId(req.user, dn._id);
  const buf = await buildDeliveryNotePdf(dn);
  const pdfRes = await uploadPdf(buf, `albaran_${dn._id}.pdf`);
  await DeliveryNoteService.setPdfUrl(dn._id, pdfRes.secure_url);
  dn.pdfUrl = pdfRes.secure_url;
  res.json(dn);
});

export const pdf = asyncHandler(async (req, res) => {
  const dn = await DeliveryNoteService.byId(req.user, req.params.id);
  // si ya esta subido a la nube, redirigimos
  if (dn.signed && dn.pdfUrl && /^https?:/.test(dn.pdfUrl)) {
    return res.redirect(dn.pdfUrl);
  }
  const buf = await buildDeliveryNotePdf(dn);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=albaran_${dn._id}.pdf`);
  res.send(buf);
});

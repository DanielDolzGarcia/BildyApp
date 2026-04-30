import { asyncHandler, AppError } from '../utils/AppError.js';
import { DeliveryNoteService } from '../services/deliverynote.service.js';
import { uploadSignature } from '../services/storage.service.js';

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
  const up = await uploadSignature(req.file.buffer);
  const dn = await DeliveryNoteService.sign(req.user, req.params.id, {
    signatureUrl: up.secure_url,
  });
  res.json(dn);
});

export const pdf = asyncHandler(async (req, res) => {
  const dn = await DeliveryNoteService.byId(req.user, req.params.id);
  // de momento devolvemos el json para no romper hasta que llegue pdfkit
  res.json({ note: dn, pdf: dn.pdfUrl ?? null });
});

import { asyncHandler, AppError } from '../utils/AppError.js';
import { DeliveryNoteService } from '../services/deliverynote.service.js';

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

// firma y pdf se rellenan en commits siguientes con storage + pdf
export const sign = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, 'falta imagen de firma');
  const url = `/static/${req.file.filename}`;
  const dn = await DeliveryNoteService.sign(req.user, req.params.id, {
    signatureUrl: url,
  });
  res.json(dn);
});

export const pdf = asyncHandler(async (req, res) => {
  const dn = await DeliveryNoteService.byId(req.user, req.params.id);
  // de momento devolvemos el json para no romper hasta que llegue pdfkit
  res.json({ note: dn, pdf: dn.pdfUrl ?? null });
});

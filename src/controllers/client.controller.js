import { asyncHandler } from '../utils/AppError.js';
import { ClientService } from '../services/client.service.js';

export const create = asyncHandler(async (req, res) => {
  const c = await ClientService.create(req.user, req.body);
  res.status(201).json(c);
});

export const update = asyncHandler(async (req, res) => {
  res.json(await ClientService.update(req.user, req.params.id, req.body));
});

export const list = asyncHandler(async (req, res) => {
  res.json(await ClientService.list(req.user, req.qv));
});

export const byId = asyncHandler(async (req, res) => {
  res.json(await ClientService.byId(req.user, req.params.id));
});

export const archived = asyncHandler(async (req, res) => {
  res.json({ items: await ClientService.listArchived(req.user) });
});

export const restore = asyncHandler(async (req, res) => {
  res.json(await ClientService.restore(req.user, req.params.id));
});

export const remove = asyncHandler(async (req, res) => {
  const soft = req.qv?.soft ?? true;
  const r = await ClientService.remove(req.user, req.params.id, soft);
  res.json({ ok: true, soft, client: r });
});

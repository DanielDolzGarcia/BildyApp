import { asyncHandler } from '../utils/AppError.js';
import { ProjectService } from '../services/project.service.js';

export const create = asyncHandler(async (req, res) => {
  const p = await ProjectService.create(req.user, req.body);
  res.status(201).json(p);
});

export const update = asyncHandler(async (req, res) => {
  res.json(await ProjectService.update(req.user, req.params.id, req.body));
});

export const list = asyncHandler(async (req, res) => {
  res.json(await ProjectService.list(req.user, req.qv));
});

export const byId = asyncHandler(async (req, res) => {
  res.json(await ProjectService.byId(req.user, req.params.id));
});

export const archived = asyncHandler(async (req, res) => {
  res.json({ items: await ProjectService.listArchived(req.user) });
});

export const restore = asyncHandler(async (req, res) => {
  res.json(await ProjectService.restore(req.user, req.params.id));
});

export const remove = asyncHandler(async (req, res) => {
  const soft = req.qv?.soft ?? true;
  const r = await ProjectService.remove(req.user, req.params.id, soft);
  res.json({ ok: true, soft, project: r });
});

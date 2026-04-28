import Project from '../models/project.model.js';
import Client from '../models/client.model.js';
import { AppError } from '../utils/AppError.js';
import { bus } from '../events/bus.js';

const ensureCompany = (user) => {
  if (!user.company) throw new AppError(400, 'sin empresa');
  return user.company;
};

export const ProjectService = {
  async create(user, data) {
    const company = ensureCompany(user);
    // el cliente tiene que ser de la misma empresa
    const cli = await Client.findOne({ _id: data.client, company, deleted: false });
    if (!cli) throw new AppError(400, 'cliente no valido');

    const dup = await Project.findOne({ company, projectCode: data.projectCode });
    if (dup) throw new AppError(409, 'ya existe ese codigo');

    const p = await Project.create({ ...data, user: user._id, company });
    bus.emit('project:created', { id: p._id, company });
    return p;
  },

  async update(user, id, data) {
    const company = ensureCompany(user);
    const p = await Project.findOneAndUpdate(
      { _id: id, company, deleted: false },
      data,
      { new: true, runValidators: true },
    );
    if (!p) throw new AppError(404, 'no existe');
    return p;
  },

  async list(user, q) {
    const company = ensureCompany(user);
    const filter = { company, deleted: false };
    if (q.client) filter.client = q.client;
    if (q.name) filter.name = new RegExp(q.name, 'i');
    if (typeof q.active === 'boolean') filter.active = q.active;

    const total = await Project.countDocuments(filter);
    const items = await Project.find(filter)
      .populate('client', 'name cif')
      .sort(q.sort)
      .skip((q.page - 1) * q.limit)
      .limit(q.limit);

    return {
      items,
      totalItems: total,
      totalPages: Math.ceil(total / q.limit),
      currentPage: q.page,
    };
  },

  async byId(user, id) {
    const company = ensureCompany(user);
    const p = await Project.findOne({ _id: id, company, deleted: false }).populate('client');
    if (!p) throw new AppError(404, 'no existe');
    return p;
  },

  async listArchived(user) {
    const company = ensureCompany(user);
    return Project.find({ company, deleted: true }).sort('-updatedAt');
  },

  async restore(user, id) {
    const company = ensureCompany(user);
    const p = await Project.findOneAndUpdate(
      { _id: id, company, deleted: true },
      { deleted: false },
      { new: true },
    );
    if (!p) throw new AppError(404, 'no existe');
    return p;
  },

  async remove(user, id, soft) {
    const company = ensureCompany(user);
    if (soft) {
      const p = await Project.findOneAndUpdate(
        { _id: id, company, deleted: false },
        { deleted: true },
        { new: true },
      );
      if (!p) throw new AppError(404, 'no existe');
      return p;
    }
    const r = await Project.deleteOne({ _id: id, company });
    if (!r.deletedCount) throw new AppError(404, 'no existe');
    return null;
  },
};

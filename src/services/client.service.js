import Client from '../models/client.model.js';
import { AppError } from '../utils/AppError.js';
import { bus } from '../events/bus.js';

const ensureCompany = (user) => {
  if (!user.company) throw new AppError(400, 'sin empresa');
  return user.company;
};

export const ClientService = {
  async create(user, data) {
    const company = ensureCompany(user);
    const dup = await Client.findOne({ company, cif: data.cif, deleted: false });
    if (dup) throw new AppError(409, 'ya existe ese cif');
    const c = await Client.create({ ...data, user: user._id, company });
    bus.emit('client:created', { id: c._id, company });
    return c;
  },

  async update(user, id, data) {
    const company = ensureCompany(user);
    const c = await Client.findOneAndUpdate(
      { _id: id, company, deleted: false },
      data,
      { new: true, runValidators: true },
    );
    if (!c) throw new AppError(404, 'no existe');
    return c;
  },

  // listado con paginacion + filtros simples
  async list(user, q) {
    const company = ensureCompany(user);
    const filter = { company, deleted: false };
    if (q.name) filter.name = new RegExp(q.name, 'i');

    const total = await Client.countDocuments(filter);
    const items = await Client.find(filter)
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
    const c = await Client.findOne({ _id: id, company, deleted: false });
    if (!c) throw new AppError(404, 'no existe');
    return c;
  },

  async listArchived(user) {
    const company = ensureCompany(user);
    return Client.find({ company, deleted: true }).sort('-updatedAt');
  },

  async restore(user, id) {
    const company = ensureCompany(user);
    const c = await Client.findOneAndUpdate(
      { _id: id, company, deleted: true },
      { deleted: false },
      { new: true },
    );
    if (!c) throw new AppError(404, 'no existe');
    return c;
  },

  async remove(user, id, soft) {
    const company = ensureCompany(user);
    if (soft) {
      const c = await Client.findOneAndUpdate(
        { _id: id, company, deleted: false },
        { deleted: true },
        { new: true },
      );
      if (!c) throw new AppError(404, 'no existe');
      return c;
    }
    const r = await Client.deleteOne({ _id: id, company });
    if (!r.deletedCount) throw new AppError(404, 'no existe');
    return null;
  },
};

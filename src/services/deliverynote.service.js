import DeliveryNote from '../models/deliverynote.model.js';
import Project from '../models/project.model.js';
import { AppError } from '../utils/AppError.js';
import { bus } from '../events/bus.js';

const ensureCompany = (user) => {
  if (!user.company) throw new AppError(400, 'sin empresa');
  return user.company;
};

export const DeliveryNoteService = {
  async create(user, body) {
    const company = ensureCompany(user);
    const project = await Project.findOne({
      _id: body.project,
      company,
      deleted: false,
    });
    if (!project) throw new AppError(400, 'proyecto no valido');

    const dn = await DeliveryNote.create({
      ...body,
      user: user._id,
      company,
      client: project.client,
    });
    bus.emit('deliverynote:created', { id: dn._id, company });
    return dn;
  },

  async list(user, q) {
    const company = ensureCompany(user);
    const filter = { company, deleted: false };
    if (q.project) filter.project = q.project;
    if (q.client) filter.client = q.client;
    if (q.format) filter.format = q.format;
    if (typeof q.signed === 'boolean') filter.signed = q.signed;
    if (q.from || q.to) {
      filter.workDate = {};
      if (q.from) filter.workDate.$gte = q.from;
      if (q.to) filter.workDate.$lte = q.to;
    }

    const total = await DeliveryNote.countDocuments(filter);
    const items = await DeliveryNote.find(filter)
      .populate('client', 'name cif')
      .populate('project', 'name projectCode')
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
    const dn = await DeliveryNote.findOne({ _id: id, company, deleted: false })
      .populate('user', 'email name lastName')
      .populate('client')
      .populate('project');
    if (!dn) throw new AppError(404, 'no existe');
    return dn;
  },

  async remove(user, id) {
    const company = ensureCompany(user);
    const dn = await DeliveryNote.findOne({ _id: id, company });
    if (!dn) throw new AppError(404, 'no existe');
    if (dn.signed) throw new AppError(409, 'firmado, no se puede borrar');
    await DeliveryNote.deleteOne({ _id: id });
    return null;
  },

  // marca como firmado y guarda urls (firma + pdf opcional)
  async sign(user, id, { signatureUrl, pdfUrl }) {
    const company = ensureCompany(user);
    const dn = await DeliveryNote.findOne({ _id: id, company, deleted: false });
    if (!dn) throw new AppError(404, 'no existe');
    if (dn.signed) throw new AppError(409, 'ya firmado');

    dn.signed = true;
    dn.signedAt = new Date();
    dn.signatureUrl = signatureUrl;
    if (pdfUrl) dn.pdfUrl = pdfUrl;
    await dn.save();
    bus.emit('deliverynote:signed', { id: dn._id, company });
    return dn;
  },

  async setPdfUrl(id, pdfUrl) {
    await DeliveryNote.updateOne({ _id: id }, { pdfUrl });
  },
};

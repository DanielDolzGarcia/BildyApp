import { randomInt, randomBytes } from 'node:crypto';
import User from '../models/user.model.js';
import Company from '../models/company.model.js';
import { hashPassword, matchPassword } from '../helpers/password.helper.js';
import { makeAccess, makeRefresh, readRefresh } from '../helpers/jwt.helper.js';
import { HttpError } from '../helpers/httpError.js';
import { bus } from '../events/bus.js';

const sixDigits = () => String(randomInt(0, 1_000_000)).padStart(6, '0');

export const UserService = {
  async signUp({ email, password }) {
    if (await User.findOne({ email })) throw new HttpError(409, 'email ya existe');
    const code = sixDigits();
    const u = await User.create({
      email,
      password: await hashPassword(password),
      confirmCode: code,
    });
    const refreshToken = makeRefresh(u);
    u.sessionToken = refreshToken;
    await u.save();
    bus.emit('user.created', { email, code, id: u._id });
    return { accessToken: makeAccess(u), refreshToken, user: u.toSafe() };
  },

  async signIn({ email, password }) {
    const u = await User.findOne({ email, removed: false }).select('+password');
    if (!u) throw new HttpError(401, 'credenciales');
    if (!(await matchPassword(password, u.password))) throw new HttpError(401, 'credenciales');
    const refreshToken = makeRefresh(u);
    u.sessionToken = refreshToken;
    await u.save();
    return { accessToken: makeAccess(u), refreshToken, user: u.toSafe() };
  },

  async confirmCode(userId, code) {
    const u = await User.findById(userId).select('+confirmCode +triesLeft');
    if (!u) throw new HttpError(404, 'no existe');
    if (u.state === 'active') throw new HttpError(400, 'ya confirmado');
    if (u.triesLeft <= 0) throw new HttpError(403, 'sin intentos');
    if (u.confirmCode !== code) {
      u.triesLeft -= 1;
      await u.save();
      throw new HttpError(400, `codigo erroneo, quedan ${u.triesLeft}`);
    }
    u.state = 'active';
    u.confirmCode = undefined;
    await u.save();
    bus.emit('user.confirmed', { email: u.email, id: u._id });
    return u.toSafe();
  },

  async fillProfile(userId, { name, lastName, nif }) {
    const u = await User.findById(userId);
    if (!u) throw new HttpError(404, 'no existe');
    Object.assign(u, { name, lastName, nif });
    await u.save();
    return u.toSafe();
  },

  async assignCompany(userId, body) {
    const u = await User.findById(userId);
    if (!u) throw new HttpError(404, 'no existe');

    if (body.type === 'freelance') {
      if (!u.nif || !u.name) throw new HttpError(400, 'completar perfil primero');
      const c = await Company.create({
        owner: u._id,
        name: `${u.name} ${u.lastName}`.trim(),
        cif: u.nif,
        freelance: true,
        address: pickAddress(body),
      });
      u.company = c._id;
      await u.save();
      return u.toSafe();
    }

    let c = await Company.findOne({ cif: body.cif, removed: false });
    if (c) {
      u.company = c._id;
      u.role = 'guest';
      await u.save();
      return u.toSafe();
    }
    c = await Company.create({
      owner: u._id,
      name: body.name,
      cif: body.cif,
      address: pickAddress(body),
    });
    u.company = c._id;
    u.role = 'admin';
    await u.save();
    return u.toSafe();
  },

  async setLogo(userId, file) {
    if (!file) throw new HttpError(400, 'sin archivo');
    const u = await User.findById(userId);
    if (!u.company) throw new HttpError(400, 'sin empresa');
    const c = await Company.findById(u.company);
    if (!c) throw new HttpError(404, 'empresa no encontrada');
    c.logoUrl = `/static/${file.filename}`;
    await c.save();
    return c;
  },

  async profile(userId) {
    const u = await User.findById(userId).populate('company');
    if (!u) throw new HttpError(404, 'no existe');
    return u;
  },

  async rotate(refreshToken) {
    let payload;
    try {
      payload = readRefresh(refreshToken);
    } catch {
      throw new HttpError(401, 'refresh invalido');
    }
    const u = await User.findById(payload.sub).select('+sessionToken');
    if (!u || u.removed) throw new HttpError(401, 'no existe');
    if (u.sessionToken !== refreshToken) throw new HttpError(401, 'token revocado');
    const newRefresh = makeRefresh(u);
    u.sessionToken = newRefresh;
    await u.save();
    return { accessToken: makeAccess(u), refreshToken: newRefresh };
  },

  async signOut(userId) {
    const u = await User.findById(userId).select('+sessionToken');
    if (!u) throw new HttpError(404, 'no existe');
    u.sessionToken = null;
    await u.save();
  },

  async drop(userId, soft) {
    const u = await User.findById(userId);
    if (!u) throw new HttpError(404, 'no existe');
    if (soft) {
      u.removed = true;
      u.removedAt = new Date();
      u.sessionToken = null;
      await u.save();
    } else {
      await User.deleteOne({ _id: u._id });
    }
    bus.emit('user.removed', { id: u._id, soft });
    return soft;
  },

  async invite(byUser, email) {
    if (!byUser.company) throw new HttpError(400, 'sin empresa para invitar');
    if (await User.findOne({ email })) throw new HttpError(409, 'email ya existe');
    const tmp = randomBytes(6).toString('hex') + 'A1';
    const guest = await User.create({
      email,
      password: await hashPassword(tmp),
      role: 'guest',
      company: byUser.company,
      confirmCode: sixDigits(),
    });
    bus.emit('user.invited', { email, tmp, by: byUser._id });
    return { user: guest.toSafe(), tmp };
  },

  async changePassword(userId, current, next) {
    const u = await User.findById(userId).select('+password');
    if (!u) throw new HttpError(404, 'no existe');
    if (!(await matchPassword(current, u.password))) throw new HttpError(400, 'pass actual incorrecta');
    u.password = await hashPassword(next);
    await u.save();
  },
};

const pickAddress = (b) => ({
  street: b.street,
  number: b.number,
  postal: b.postal,
  city: b.city,
  province: b.province,
});

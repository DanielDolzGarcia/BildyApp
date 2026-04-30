import { Server } from 'socket.io';
import { readAccess } from '../utils/jwt.helper.js';
import User from '../models/user.model.js';
import { bus } from '../events/bus.js';

let io = null;

export const getIo = () => io;

// auth handshake con jwt. el room es la company del usuario
const authMw = async (socket, next) => {
  try {
    const raw =
      socket.handshake.auth?.token ||
      socket.handshake.headers.authorization?.split(' ')[1];
    if (!raw) return next(new Error('sin token'));
    const payload = readAccess(raw);
    if (payload.kind !== 'a') return next(new Error('token erroneo'));
    const u = await User.findById(payload.sub);
    if (!u || u.removed) return next(new Error('usuario invalido'));
    socket.user = u;
    next();
  } catch {
    next(new Error('token invalido'));
  }
};

const wireListeners = () => {
  const fwd = (event) => (p) => {
    if (!io || !p?.company) return;
    io.to(String(p.company)).emit(event, p);
  };
  bus.on('client:created', fwd('client:new'));
  bus.on('project:created', fwd('project:new'));
  bus.on('deliverynote:created', fwd('deliverynote:new'));
  bus.on('deliverynote:signed', fwd('deliverynote:signed'));
};

export const initSocket = (httpServer) => {
  io = new Server(httpServer, { cors: { origin: '*' } });
  io.use(authMw);
  io.on('connection', (socket) => {
    if (socket.user.company) socket.join(String(socket.user.company));
    socket.emit('hello', { id: socket.id });
  });
  wireListeners();
  return io;
};

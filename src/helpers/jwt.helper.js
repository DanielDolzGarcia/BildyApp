import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';

export const makeAccess = (u) =>
  jwt.sign(
    { sub: String(u._id), role: u.role, kind: 'a', jti: randomUUID() },
    process.env.ACCESS_SECRET,
    { expiresIn: process.env.ACCESS_TTL || '15m' },
  );

export const makeRefresh = (u) =>
  jwt.sign(
    { sub: String(u._id), kind: 'r', jti: randomUUID() },
    process.env.REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_TTL || '7d' },
  );

export const readAccess = (t) => jwt.verify(t, process.env.ACCESS_SECRET);
export const readRefresh = (t) => jwt.verify(t, process.env.REFRESH_SECRET);

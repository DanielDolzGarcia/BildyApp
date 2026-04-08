import bcrypt from 'bcryptjs';

export const hashPassword = (raw) => bcrypt.hash(raw, 10);
export const matchPassword = (raw, hash) => bcrypt.compare(raw, hash);

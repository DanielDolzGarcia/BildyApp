import mongoose from 'mongoose';
import request from 'supertest';
import { buildApp } from '../src/app.js';

let app;

// el global setup ya pone MONGO_URL antes
export const getApp = async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URL);
  }
  if (!app) app = buildApp();
  return app;
};

export const closeMongo = () => mongoose.connection.close();

// helpers de uso comun en los tests
export const wipeDb = async () => {
  const cols = mongoose.connection.collections;
  for (const k of Object.keys(cols)) await cols[k].deleteMany({});
};

const rand = () => Math.random().toString(36).slice(2, 8);

// crea usuario admin con empresa y devuelve token
export const newAdmin = async () => {
  const a = await getApp();
  const email = `t_${rand()}@x.test`;
  const pass = 'Password123';
  const reg = await request(a).post('/api/user/register').send({ email, password: pass });
  const token = reg.body.accessToken;

  await request(a)
    .put('/api/user/register')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Ana', lastName: 'Garcia', nif: '12345678Z' });

  // cif valido: letra + 7 digitos + control. usamos B + 7 random + 0
  const cif = `B${Math.floor(1_000_000 + Math.random() * 8_999_999)}0`;
  const r = await request(a)
    .patch('/api/user/company')
    .set('Authorization', `Bearer ${token}`)
    .send({
      type: 'business',
      name: `Empresa ${rand()}`,
      cif,
      street: 'a',
      number: 1,
      postal: '1',
      city: 'x',
      province: 'x',
    });
  if (r.status >= 400) throw new Error('newAdmin company KO: ' + JSON.stringify(r.body));

  return { token, email };
};

export const auth = (token) => ({ Authorization: `Bearer ${token}` });

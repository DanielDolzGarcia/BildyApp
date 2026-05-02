import request from 'supertest';
import { getApp, closeMongo, wipeDb, newAdmin, auth } from './helpers.js';

let app, token;
beforeAll(async () => { app = await getApp(); });
afterAll(closeMongo);
beforeEach(async () => {
  await wipeDb();
  ({ token } = await newAdmin());
});

const baseClient = {
  name: 'Cliente A',
  cif: 'B12345678',
  email: 'cli@a.test',
  phone: '600000000',
  address: { street: 'c', number: '1', postal: '1', city: 'x', province: 'x' },
};

describe('client crud', () => {
  it('crea, lista y obtiene', async () => {
    const c = await request(app).post('/api/client').set(auth(token)).send(baseClient).expect(201);
    expect(c.body._id).toBeTruthy();

    const l = await request(app).get('/api/client').set(auth(token)).expect(200);
    expect(l.body.totalItems).toBe(1);

    const g = await request(app).get(`/api/client/${c.body._id}`).set(auth(token)).expect(200);
    expect(g.body.cif).toBe('B12345678');
  });

  it('no admite cif duplicado en la misma empresa', async () => {
    await request(app).post('/api/client').set(auth(token)).send(baseClient).expect(201);
    await request(app).post('/api/client').set(auth(token)).send(baseClient).expect(409);
  });

  it('soft delete + archived + restore', async () => {
    const c = await request(app).post('/api/client').set(auth(token)).send(baseClient).expect(201);
    await request(app).delete(`/api/client/${c.body._id}?soft=true`).set(auth(token)).expect(200);

    const arc = await request(app).get('/api/client/archived').set(auth(token)).expect(200);
    expect(arc.body.items.length).toBe(1);

    await request(app).patch(`/api/client/${c.body._id}/restore`).set(auth(token)).expect(200);
    const arc2 = await request(app).get('/api/client/archived').set(auth(token)).expect(200);
    expect(arc2.body.items.length).toBe(0);
  });

  it('rechaza sin token', async () => {
    await request(app).get('/api/client').expect(401);
  });
});

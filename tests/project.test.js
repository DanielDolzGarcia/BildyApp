import request from 'supertest';
import { getApp, closeMongo, wipeDb, newAdmin, auth } from './helpers.js';

let app, token;
beforeAll(async () => { app = await getApp(); });
afterAll(closeMongo);
beforeEach(async () => {
  await wipeDb();
  ({ token } = await newAdmin());
});

const newClient = async () => {
  const r = await request(app)
    .post('/api/client')
    .set(auth(token))
    .send({
      name: 'Cli X',
      cif: 'B12345678',
      email: 'x@x.test',
      address: { street: 'a', number: '1', postal: '1', city: 'x', province: 'x' },
    });
  return r.body._id;
};

describe('project crud', () => {
  it('crea con cliente valido', async () => {
    const cid = await newClient();
    const p = await request(app)
      .post('/api/project')
      .set(auth(token))
      .send({ name: 'Reforma', projectCode: 'P-1', client: cid })
      .expect(201);
    expect(p.body.client).toBe(cid);
  });

  it('rechaza cliente inexistente', async () => {
    await request(app)
      .post('/api/project')
      .set(auth(token))
      .send({ name: 'X', projectCode: 'P-2', client: '64aaaaaaaaaaaaaaaaaaaaaa' })
      .expect(400);
  });

  it('codigo duplicado en la misma empresa => 409', async () => {
    const cid = await newClient();
    await request(app).post('/api/project').set(auth(token)).send({ name: 'AA', projectCode: 'P-3', client: cid }).expect(201);
    await request(app).post('/api/project').set(auth(token)).send({ name: 'BB', projectCode: 'P-3', client: cid }).expect(409);
  });

  it('listado paginado y filtro por client', async () => {
    const cid = await newClient();
    for (let i = 0; i < 3; i++) {
      await request(app)
        .post('/api/project')
        .set(auth(token))
        .send({ name: `R${i}`, projectCode: `P-${i}`, client: cid });
    }
    const l = await request(app).get(`/api/project?client=${cid}&limit=2`).set(auth(token)).expect(200);
    expect(l.body.totalItems).toBe(3);
    expect(l.body.items.length).toBe(2);
    expect(l.body.totalPages).toBe(2);
  });
});

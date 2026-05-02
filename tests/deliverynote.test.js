import request from 'supertest';
import { getApp, closeMongo, wipeDb, newAdmin, auth } from './helpers.js';

let app, token, projectId;
beforeAll(async () => { app = await getApp(); });
afterAll(closeMongo);

beforeEach(async () => {
  await wipeDb();
  ({ token } = await newAdmin());
  const cli = await request(app).post('/api/client').set(auth(token)).send({
    name: 'Cliente DN', cif: 'B12345678',
    address: { street: 'a', number: '1', postal: '1', city: 'x', province: 'x' },
  });
  const proj = await request(app)
    .post('/api/project').set(auth(token))
    .send({ name: 'Obra', projectCode: 'P-DN', client: cli.body._id });
  projectId = proj.body._id;
});

describe('deliverynote', () => {
  it('crea uno de horas y lo lista', async () => {
    const r = await request(app)
      .post('/api/deliverynote').set(auth(token))
      .send({ project: projectId, format: 'hours', hours: 8, description: 'monto pared' })
      .expect(201);
    expect(r.body.signed).toBe(false);

    const l = await request(app).get('/api/deliverynote').set(auth(token)).expect(200);
    expect(l.body.totalItems).toBe(1);
  });

  it('uno de material requiere material y quantity > 0', async () => {
    await request(app)
      .post('/api/deliverynote').set(auth(token))
      .send({ project: projectId, format: 'material', material: '', quantity: 0 })
      .expect(400);
  });

  it('borra solo si no esta firmado', async () => {
    const r = await request(app)
      .post('/api/deliverynote').set(auth(token))
      .send({ project: projectId, format: 'hours', hours: 4 });
    await request(app).delete(`/api/deliverynote/${r.body._id}`).set(auth(token)).expect(200);
  });

  it('endpoint pdf devuelve algo (sin firmar -> pdf inline)', async () => {
    const r = await request(app)
      .post('/api/deliverynote').set(auth(token))
      .send({ project: projectId, format: 'hours', hours: 2 });
    const pdf = await request(app).get(`/api/deliverynote/pdf/${r.body._id}`).set(auth(token)).expect(200);
    expect(pdf.headers['content-type']).toMatch(/pdf/);
  });
});

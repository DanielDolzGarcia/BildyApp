import request from 'supertest';
import { getApp, closeMongo, wipeDb, newAdmin, auth } from './helpers.js';

// La idea de este suite: dos empresas distintas (A y B) cada una con su admin.
// El admin de A NO puede leer, modificar, archivar ni firmar nada de B.
// Cubre la garantia de aislamiento multi-tenant pedida en F11.

let app;
let A, B;

const baseAddress = { street: 'a', number: '1', postal: '1', city: 'x', province: 'x' };

beforeAll(async () => { app = await getApp(); });
afterAll(closeMongo);

beforeEach(async () => {
  await wipeDb();
  A = await newAdmin();
  B = await newAdmin();
});

const createClient = async (token, opts = {}) => {
  const r = await request(app)
    .post('/api/client')
    .set(auth(token))
    .send({
      name: opts.name || 'Cliente Suite',
      cif: opts.cif || 'B11111111',
      address: baseAddress,
    });
  return r.body;
};

const createProject = async (token, clientId) => {
  const r = await request(app)
    .post('/api/project')
    .set(auth(token))
    .send({ name: 'Proyecto X', projectCode: `PC-${Date.now()}-${Math.random().toString(36).slice(2,5)}`, client: clientId });
  return r.body;
};

const createDeliveryNote = async (token, projectId) => {
  const r = await request(app)
    .post('/api/deliverynote')
    .set(auth(token))
    .send({ project: projectId, format: 'hours', hours: 4 });
  return r.body;
};

describe('aislamiento cross-company', () => {
  it('admin A no ve clientes de B en listado ni en byId', async () => {
    const cliB = await createClient(B.token, { name: 'Cliente B', cif: 'B22222222' });

    // listado de A: vacio
    const list = await request(app).get('/api/client').set(auth(A.token)).expect(200);
    expect(list.body.totalItems).toBe(0);

    // byId del cliente de B con token de A: 404
    await request(app).get(`/api/client/${cliB._id}`).set(auth(A.token)).expect(404);
  });

  it('admin A no puede actualizar ni archivar un proyecto de B', async () => {
    const cliB = await createClient(B.token, { name: 'Cli B', cif: 'B33333333' });
    const projB = await createProject(B.token, cliB._id);

    await request(app)
      .put(`/api/project/${projB._id}`)
      .set(auth(A.token))
      .send({ active: false })
      .expect(404);

    await request(app)
      .delete(`/api/project/${projB._id}?soft=true`)
      .set(auth(A.token))
      .expect(404);

    // y B sigue viendolo activo
    const ver = await request(app).get(`/api/project/${projB._id}`).set(auth(B.token)).expect(200);
    expect(ver.body.active).toBe(true);
  });

  it('admin A no puede firmar ni borrar un albaran de B', async () => {
    const cliB = await createClient(B.token, { name: 'Cli B', cif: 'B44444444' });
    const projB = await createProject(B.token, cliB._id);
    const dnB = await createDeliveryNote(B.token, projB._id);

    // intento de firma con token de A
    await request(app)
      .patch(`/api/deliverynote/${dnB._id}/sign`)
      .set(auth(A.token))
      .attach('signature', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), { filename: 'f.png', contentType: 'image/png' })
      .expect(404);

    // intento de borrado con token de A
    await request(app).delete(`/api/deliverynote/${dnB._id}`).set(auth(A.token)).expect(404);

    // sigue siendo de B y sin firmar
    const sigue = await request(app).get(`/api/deliverynote/${dnB._id}`).set(auth(B.token)).expect(200);
    expect(sigue.body.signed).toBe(false);
  });

  it('admin A no puede crear proyecto referenciando un cliente de B', async () => {
    const cliB = await createClient(B.token, { name: 'Cli B', cif: 'B55555555' });

    await request(app)
      .post('/api/project')
      .set(auth(A.token))
      .send({ name: 'Inj', projectCode: 'INJ-1', client: cliB._id })
      .expect(400);
  });

  it('admin sin empresa (token con company=null) recibe 400 del tenantMw', async () => {
    // simulamos: registramos un user sin completar empresa y le pegamos el header
    const email = `nocomp_${Date.now()}@x.test`;
    const reg = await request(app)
      .post('/api/user/register')
      .send({ email, password: 'Password123' })
      .expect(201);
    const noToken = reg.body.accessToken;

    const r = await request(app).get('/api/client').set(auth(noToken)).expect(400);
    expect(r.body.msg).toMatch(/sin empresa/);
  });
});

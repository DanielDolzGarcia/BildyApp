import request from 'supertest';
import { getApp, closeMongo, wipeDb, newAdmin, auth } from './helpers.js';

let app, token;
beforeAll(async () => { app = await getApp(); });
afterAll(closeMongo);
beforeEach(async () => {
  await wipeDb();
  ({ token } = await newAdmin());
});

describe('user extras', () => {
  it('me devuelve el usuario', async () => {
    const r = await request(app).get('/api/user').set(auth(token)).expect(200);
    expect(r.body.email).toMatch(/@x.test$/);
  });

  it('cambia password y luego loguea con la nueva', async () => {
    const me = await request(app).get('/api/user').set(auth(token));
    await request(app)
      .patch('/api/user/password')
      .set(auth(token))
      .send({ currentPassword: 'Password123', newPassword: 'NuevoPass456', confirmPassword: 'NuevoPass456' })
      .expect(200);
    await request(app)
      .post('/api/user/login')
      .send({ email: me.body.email, password: 'NuevoPass456' })
      .expect(200);
  });

  it('logout corta el refresh', async () => {
    await request(app).post('/api/user/logout').set(auth(token)).expect(200);
  });

  it('soft delete del usuario', async () => {
    await request(app).delete('/api/user?soft=true').set(auth(token)).expect(200);
  });

  it('invite necesita rol admin', async () => {
    const r = await request(app)
      .post('/api/user/invite')
      .set(auth(token))
      .send({ email: 'guest@x.test' })
      .expect(201);
    expect(r.body.user.role).toBe('guest');
  });
});

describe('client + project extras', () => {
  const baseClient = {
    name: 'Cliente Z', cif: 'B12345678',
    address: { street: 'a', number: '1', postal: '1', city: 'x', province: 'x' },
  };

  it('update + 404', async () => {
    const c = await request(app).post('/api/client').set(auth(token)).send(baseClient);
    const u = await request(app)
      .put(`/api/client/${c.body._id}`)
      .set(auth(token))
      .send({ phone: '900' })
      .expect(200);
    expect(u.body.phone).toBe('900');

    await request(app).get('/api/client/64aaaaaaaaaaaaaaaaaaaaaa').set(auth(token)).expect(404);
  });

  it('hard delete del cliente', async () => {
    const c = await request(app).post('/api/client').set(auth(token)).send(baseClient);
    await request(app).delete(`/api/client/${c.body._id}?soft=false`).set(auth(token)).expect(200);
    await request(app).get(`/api/client/${c.body._id}`).set(auth(token)).expect(404);
  });

  it('project archived/restore + update + byId', async () => {
    const cli = await request(app).post('/api/client').set(auth(token)).send(baseClient);
    const p = await request(app)
      .post('/api/project').set(auth(token))
      .send({ name: 'PP', projectCode: 'PC1', client: cli.body._id })
      .expect(201);

    await request(app).put(`/api/project/${p.body._id}`).set(auth(token)).send({ active: false }).expect(200);
    await request(app).get(`/api/project/${p.body._id}`).set(auth(token)).expect(200);

    await request(app).delete(`/api/project/${p.body._id}?soft=true`).set(auth(token)).expect(200);
    const arc = await request(app).get('/api/project/archived').set(auth(token));
    expect(arc.body.items.length).toBe(1);
    await request(app).patch(`/api/project/${p.body._id}/restore`).set(auth(token)).expect(200);
  });
});

describe('deliverynote extras', () => {
  let projectId;
  beforeEach(async () => {
    const cli = await request(app).post('/api/client').set(auth(token)).send({
      name: 'CC', cif: 'B22345678',
      address: { street: 'a', number: '1', postal: '1', city: 'x', province: 'x' },
    });
    const proj = await request(app).post('/api/project').set(auth(token))
      .send({ name: 'OO', projectCode: 'PCDN', client: cli.body._id });
    projectId = proj.body._id;
  });

  it('material valido', async () => {
    await request(app).post('/api/deliverynote').set(auth(token))
      .send({ project: projectId, format: 'material', material: 'cemento', quantity: 5, unit: 'sacos' })
      .expect(201);
  });

  it('byId con populate', async () => {
    const r = await request(app).post('/api/deliverynote').set(auth(token))
      .send({ project: projectId, format: 'hours', hours: 3 });
    const g = await request(app).get(`/api/deliverynote/${r.body._id}`).set(auth(token)).expect(200);
    expect(g.body.project.name).toBe('OO');
  });

  it('borrar 404 si no existe', async () => {
    await request(app).delete('/api/deliverynote/64aaaaaaaaaaaaaaaaaaaaaa').set(auth(token)).expect(404);
  });
});

import request from 'supertest';
import { getApp, closeMongo, wipeDb } from './helpers.js';

let app;
beforeAll(async () => { app = await getApp(); });
afterAll(closeMongo);
afterEach(wipeDb);

describe('auth', () => {
  const u = { email: 'a@b.test', password: 'Password123' };

  it('register + login basico', async () => {
    const r = await request(app).post('/api/user/register').send(u).expect(201);
    expect(r.body).toHaveProperty('accessToken');

    const l = await request(app).post('/api/user/login').send(u).expect(200);
    expect(l.body.accessToken).toBeTruthy();
  });

  it('rechaza email duplicado', async () => {
    await request(app).post('/api/user/register').send(u).expect(201);
    await request(app).post('/api/user/register').send(u).expect(409);
  });

  it('valida password debil', async () => {
    await request(app)
      .post('/api/user/register')
      .send({ email: 'b@c.test', password: 'corta' })
      .expect(400);
  });

  it('me requiere token', async () => {
    await request(app).get('/api/user').expect(401);
  });

  it('health responde', async () => {
    const r = await request(app).get('/api/health').expect(200);
    expect(r.body.status).toBe('ok');
  });
});

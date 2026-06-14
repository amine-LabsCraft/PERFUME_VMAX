/**
 * VMAX — Tests d'authentification
 * Couvre : register, verify-email, login, /api/me, logout
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-jest';

const request = require('supertest');
const { app, db } = require('../server');

function cleanUser(email) {
  try { db.prepare('DELETE FROM users WHERE email=?').run(email); } catch {}
}

describe('POST /api/register', () => {
  const email = 'test_register@vmax.test';
  beforeEach(() => cleanUser(email));
  afterAll(() => cleanUser(email));

  test('crée un compte non vérifié et renvoie un OTP en dev', async () => {
    const res = await request(app).post('/api/register').send({
      prenom: 'Test', nom: 'User', email, password: 'password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.devCode).toMatch(/^\d{6}$/);
  });

  test('rejette un email invalide', async () => {
    const res = await request(app).post('/api/register').send({
      prenom: 'T', nom: 'U', email: 'pas-un-email', password: 'password123',
    });
    expect(res.status).toBe(400);
  });

  test('rejette un mot de passe trop court', async () => {
    const res = await request(app).post('/api/register').send({
      prenom: 'T', nom: 'U', email, password: '123',
    });
    expect(res.status).toBe(400);
  });

  test('refuse les champs manquants', async () => {
    const res = await request(app).post('/api/register').send({ email });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/verify-email', () => {
  const email = 'test_verify@vmax.test';
  let code;
  beforeAll(async () => {
    cleanUser(email);
    const res = await request(app).post('/api/register').send({
      prenom: 'V', nom: 'E', email, password: 'password123',
    });
    code = res.body.devCode;
  });
  afterAll(() => cleanUser(email));

  test('valide un OTP correct et renvoie un JWT', async () => {
    const res = await request(app).post('/api/verify-email').send({ email, code });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
  });

  test('rejette un OTP incorrect', async () => {
    const res = await request(app).post('/api/verify-email').send({ email, code: '000000' });
    expect([400, 404]).toContain(res.status);
  });
});

describe('GET /api/me', () => {
  test('rejette sans token', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
  });

  test('rejette un token invalide', async () => {
    const res = await request(app).get('/api/me').set('Authorization', 'Bearer xxx');
    expect([401, 403]).toContain(res.status);
  });
});

describe('Healthcheck', () => {
  test('GET /healthz retourne ok:true', async () => {
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.services.db).toBe('up');
  });
});

/**
 * VMAX — Tests de sécurité
 * Injection SQL, JWT forgery, accès admin sans droits.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-jest';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { app, db } = require('../server');

describe('Sécurité — Injection SQL', () => {
  test('rejette une payload SQL injection dans email', async () => {
    const res = await request(app).post('/api/login').send({
      email: "' OR '1'='1' --",
      password: 'anything',
    });
    expect([400, 401]).toContain(res.status);
  });

  test('rejette une SQL injection dans /api/orders/:ref', async () => {
    const res = await request(app).get("/api/orders/'; DROP TABLE orders; --");
    expect(res.status).toBe(404);
  });
});

describe('Sécurité — JWT', () => {
  test('rejette un JWT signé avec une autre clé', async () => {
    const fakeToken = jwt.sign({ id: 1, is_admin: 1 }, 'mauvaise-cle');
    const res = await request(app).get('/api/me').set('Authorization', `Bearer ${fakeToken}`);
    expect([401, 403]).toContain(res.status);
  });

  test('rejette un JWT expiré', async () => {
    const expired = jwt.sign({ id: 1 }, process.env.JWT_SECRET, { expiresIn: '-1s' });
    const res = await request(app).get('/api/me').set('Authorization', `Bearer ${expired}`);
    expect([401, 403]).toContain(res.status);
  });

  test('rejette un Authorization header malformé', async () => {
    const res = await request(app).get('/api/me').set('Authorization', 'NotBearer xxx');
    expect(res.status).toBe(401);
  });
});

describe('Sécurité — Accès admin', () => {
  test('rejette /api/admin/users sans token', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  test('rejette /api/admin/users avec token non-admin', async () => {
    // Créer un user non-admin
    const bcrypt = require('bcrypt');
    const email = 'nonadmin@vmax.test';
    const hash = bcrypt.hashSync('password123', 12);
    db.prepare('INSERT OR REPLACE INTO users (prenom,nom,email,password,email_verified,is_admin) VALUES (?,?,?,?,1,0)')
      .run('Non', 'Admin', email, hash);
    const user = db.prepare('SELECT id FROM users WHERE email=?').get(email);
    const token = jwt.sign({ id: user.id, email, is_admin: 0 }, process.env.JWT_SECRET);
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    db.prepare('DELETE FROM users WHERE email=?').run(email);
  });
});

describe('Sécurité — Headers HTTP', () => {
  test('Helmet ajoute les headers de sécurité', async () => {
    const res = await request(app).get('/healthz');
    expect(res.headers['x-frame-options']).toBeTruthy();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });
});

describe('Sécurité — Webhook Stripe', () => {
  test('refuse le webhook si Stripe non configuré', async () => {
    delete process.env.STRIPE_SECRET_KEY;
    const res = await request(app).post('/api/webhook/stripe').send({});
    expect([400, 503]).toContain(res.status);
  });
});

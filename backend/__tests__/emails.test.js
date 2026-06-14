/**
 * VMAX — Tests d'intégration des EMAILS
 * Vérifie que chaque action déclenche bien l'envoi attendu :
 *   1. Inscription      → OTP + Welcome (après vérif OTP)
 *   2. Commande         → Confirmation de commande
 *   3. Newsletter       → Welcome newsletter
 *
 * Stratégie : on injecte un transporter mock qui enregistre tous les
 * appels à sendMail(). Les tests assertent sur ces enregistrements.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-emails';

const request = require('supertest');
const { app, db, setTransporter } = require('../server');

/* ─── Mock transporter ────────────────────────────────────── */
let sentEmails = [];
const mockTransporter = {
  sendMail: jest.fn((options) => {
    sentEmails.push(options);
    return Promise.resolve({ accepted: [options.to], messageId: 'mock-' + Date.now() });
  }),
};

beforeAll(() => {
  setTransporter(mockTransporter);
});

beforeEach(() => {
  sentEmails = [];
  mockTransporter.sendMail.mockClear();
});

function lastEmailTo(email) {
  return sentEmails.find(e => e.to === email);
}
function emailsSentTo(email) {
  return sentEmails.filter(e => e.to === email);
}

function cleanUser(email) {
  try { db.prepare('DELETE FROM users WHERE email=?').run(email); } catch {}
}
function cleanSubscriber(email) {
  try { db.prepare('DELETE FROM newsletter_subscribers WHERE email=?').run(email); } catch {}
}

/* ════════════════════════════════════════════════════════════
   FLOW 1 — INSCRIPTION
   ════════════════════════════════════════════════════════════ */
describe('📧 FLOW 1 — Inscription (OTP + Bienvenue)', () => {
  const email = 'test_signup@vmax.test';
  beforeEach(() => cleanUser(email));
  afterAll(() => cleanUser(email));

  test('1.1 POST /api/register envoie 1 email avec un code OTP à 6 chiffres', async () => {
    const res = await request(app).post('/api/register').send({
      prenom: 'Test', nom: 'Signup', email, password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(mockTransporter.sendMail).toHaveBeenCalledTimes(1);

    const otpEmail = lastEmailTo(email);
    expect(otpEmail).toBeDefined();
    expect(otpEmail.subject).toMatch(/code de vérification/i);
    expect(otpEmail.html).toMatch(/\d{6}/);   // contient un code 6 chiffres
    expect(otpEmail.from).toMatch(/VMAX Parfums/);
  });

  test('1.2 POST /api/verify-email envoie un email de BIENVENUE après validation', async () => {
    // Étape 1 — inscription (génère OTP)
    const reg = await request(app).post('/api/register').send({
      prenom: 'Test', nom: 'Welcome', email, password: 'password123',
    });
    const otp = reg.body.devCode;
    expect(otp).toMatch(/^\d{6}$/);

    sentEmails = []; // reset après OTP

    // Étape 2 — validation
    const res = await request(app).post('/api/verify-email').send({ email, code: otp });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();

    // Laisser le temps au fire-and-forget de partir
    await new Promise(r => setTimeout(r, 50));

    const welcome = lastEmailTo(email);
    expect(welcome).toBeDefined();
    expect(welcome.subject).toMatch(/Bienvenue/i);
    expect(welcome.html).toMatch(/Bienvenue, Test/);
    expect(welcome.html).toMatch(/22 fragrances/);  // contenu spécifique au welcome
  });
});

/* ════════════════════════════════════════════════════════════
   FLOW 2 — COMMANDE
   ════════════════════════════════════════════════════════════ */
describe('📧 FLOW 2 — Commande (Email de confirmation/facture)', () => {
  test('2.1 POST /api/orders envoie un email avec le récap + référence', async () => {
    const orderEmail = 'test_order@vmax.test';

    const res = await request(app).post('/api/orders').send({
      items: [{ id: 1, qty: 2 }],   // Noir Absolu × 2 = 1900 MAD
      subtotal: 1900,
      delivery_cost: 0,
      discount: 0,
      total: 1900,
      delivery: {
        name: 'Jean Test',
        email: orderEmail,
        phone: '+212 600000000',
        address: '1 rue Test',
        city: 'Casablanca',
        country: 'MA',
        mode: 'standard',
      },
      payment_method: 'cod',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.ref).toMatch(/^VMAX-\d+$/);

    await new Promise(r => setTimeout(r, 100));

    const confirmation = lastEmailTo(orderEmail);
    expect(confirmation).toBeDefined();
    expect(confirmation.subject).toMatch(/Commande VMAX-\d+ confirmée/);
    expect(confirmation.html).toMatch(/Noir Absolu/);     // produit listé
    expect(confirmation.html).toMatch(/1[\s ]?900 MAD/);   // total affiché
    expect(confirmation.html).toMatch(res.body.ref);       // référence dans le body

    // Cleanup
    db.prepare('DELETE FROM orders WHERE ref=?').run(res.body.ref);
  });
});

/* ════════════════════════════════════════════════════════════
   FLOW 3 — NEWSLETTER
   ════════════════════════════════════════════════════════════ */
describe('📧 FLOW 3 — Newsletter (Confirmation d\'abonnement)', () => {
  const email = 'test_newsletter@vmax.test';
  beforeEach(() => cleanSubscriber(email));
  afterAll(() => cleanSubscriber(email));

  test('3.1 POST /api/newsletter inscrit en DB + envoie l\'email de bienvenue', async () => {
    const res = await request(app).post('/api/newsletter').send({ email });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/Inscription confirmée/i);

    /* Vérifier l'enregistrement DB */
    const row = db.prepare('SELECT * FROM newsletter_subscribers WHERE email=?').get(email);
    expect(row).toBeDefined();
    expect(row.unsubscribed_at).toBeNull();
    expect(row.source).toBe('website');

    /* Laisser partir le fire-and-forget */
    await new Promise(r => setTimeout(r, 50));

    /* Vérifier l'email envoyé */
    const sent = lastEmailTo(email);
    expect(sent).toBeDefined();
    expect(sent.subject).toMatch(/Newsletter exclusive/i);
    expect(sent.html).toMatch(/cercle/i);
    expect(sent.html).toMatch(/avant-première/i);
  });

  test('3.2 POST /api/newsletter avec email déjà inscrit ne renvoie PAS d\'email', async () => {
    // 1re inscription
    await request(app).post('/api/newsletter').send({ email });
    await new Promise(r => setTimeout(r, 50));
    sentEmails = [];

    // 2e inscription (même email)
    const res = await request(app).post('/api/newsletter').send({ email });
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/déjà inscrit/i);

    await new Promise(r => setTimeout(r, 50));
    expect(emailsSentTo(email)).toHaveLength(0);  // PAS de doublon d'email
  });

  test('3.3 POST /api/newsletter rejette une adresse invalide', async () => {
    const res = await request(app).post('/api/newsletter').send({ email: 'pas-un-email' });
    expect(res.status).toBe(400);
    expect(mockTransporter.sendMail).not.toHaveBeenCalled();
  });

  test('3.4 POST /api/newsletter/unsubscribe désinscrit l\'abonné', async () => {
    await request(app).post('/api/newsletter').send({ email });
    sentEmails = [];

    const res = await request(app).post('/api/newsletter/unsubscribe').send({ email });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const row = db.prepare('SELECT unsubscribed_at FROM newsletter_subscribers WHERE email=?').get(email);
    expect(row.unsubscribed_at).not.toBeNull();
  });
});

/* ════════════════════════════════════════════════════════════
   SANITY — Le transporter est bien injecté
   ════════════════════════════════════════════════════════════ */
describe('📧 Setup', () => {
  test('Le transporter mock est bien injecté', () => {
    const { getTransporter } = require('../server');
    expect(getTransporter()).toBe(mockTransporter);
  });
});

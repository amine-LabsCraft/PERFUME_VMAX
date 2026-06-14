/**
 * VMAX — Test END-TO-END d'un parcours utilisateur complet
 *
 * Simule étape par étape ce que fait un vrai utilisateur :
 *  ① Visite le site                  → /api/me (token absent)
 *  ② S'inscrit                        → POST /api/register
 *      → ATTENDU : email OTP envoyé, PAS de token retourné
 *  ③ Reçoit le code OTP par email     → vérifié dans les emails captés
 *  ④ Saisit le code OTP               → POST /api/verify-email
 *      → ATTENDU : token JWT retourné + email de bienvenue envoyé
 *  ⑤ Le user est connecté             → GET /api/me avec le token OK
 *  ⑥ Passe une commande               → POST /api/orders
 *      → ATTENDU : commande créée + email de confirmation envoyé
 *  ⑦ Vérifie que les 3 emails sont arrivés
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'e2e-test-secret';

const request = require('supertest');
const { app, db, setTransporter } = require('../server');

const sentEmails = [];
const mockTransporter = {
  sendMail: jest.fn((options) => {
    sentEmails.push(options);
    return Promise.resolve({ accepted: [options.to], messageId: 'e2e-' + Date.now() });
  }),
};

beforeAll(() => setTransporter(mockTransporter));

const USER = {
  prenom: 'Amine',
  nom:    'Test',
  email:  'amine_e2e@vmax.test',
  password: 'PasswordSecure123!',
};

afterAll(() => {
  try { db.prepare('DELETE FROM users WHERE email=?').run(USER.email); } catch {}
});

function emailsFor(addr) {
  return sentEmails.filter(e => e.to === addr);
}

/* ════════════════════════════════════════════════════════════
   PARCOURS COMPLET D'UN NOUVEAU CLIENT
   ════════════════════════════════════════════════════════════ */
describe('🎯 E2E — Parcours complet d\'inscription et de commande', () => {
  let otpCode;
  let token;
  let orderRef;

  test('① L\'utilisateur arrive sur le site (pas connecté)', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  test('② Il s\'inscrit — un email OTP doit lui être envoyé', async () => {
    db.prepare('DELETE FROM users WHERE email=?').run(USER.email);
    sentEmails.length = 0;

    const res = await request(app).post('/api/register').send(USER);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeUndefined();    // PAS de token avant validation OTP
    expect(res.body.devCode).toMatch(/^\d{6}$/);
    otpCode = res.body.devCode;

    // Vérifier qu'1 email a été envoyé avec le code
    expect(sentEmails).toHaveLength(1);
    const otpEmail = emailsFor(USER.email)[0];
    expect(otpEmail.subject).toMatch(/code de vérification/i);
    expect(otpEmail.html).toContain(otpCode);
  });

  test('③ Le compte est en attente de vérification (email_verified=0)', () => {
    const user = db.prepare('SELECT email_verified, verification_code FROM users WHERE email=?').get(USER.email);
    expect(user.email_verified).toBe(0);
    expect(user.verification_code).toBe(otpCode);
  });

  test('④ Il saisit le code OTP — un email de BIENVENUE doit suivre', async () => {
    sentEmails.length = 0;

    const res = await request(app).post('/api/verify-email').send({
      email: USER.email,
      code: otpCode,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.prenom).toBe(USER.prenom);
    token = res.body.token;

    // Laisser partir le fire-and-forget (sendWelcomeEmail)
    await new Promise(r => setTimeout(r, 100));

    const welcome = emailsFor(USER.email).find(e => /Bienvenue chez VMAX/i.test(e.subject));
    expect(welcome).toBeDefined();
    expect(welcome.html).toContain(USER.prenom);
    expect(welcome.html).toMatch(/22 fragrances/);
  });

  test('⑤ Le compte est maintenant vérifié + accessible via token', async () => {
    const user = db.prepare('SELECT email_verified FROM users WHERE email=?').get(USER.email);
    expect(user.email_verified).toBe(1);

    const res = await request(app)
      .get('/api/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(USER.email);
  });

  test('⑥ Il passe une commande — un email RÉCAP doit arriver', async () => {
    sentEmails.length = 0;

    const orderData = {
      items: [
        { id: 1, qty: 1 },   // Noir Absolu = 950
        { id: 4, qty: 1 },   // Oriental    = 1100
      ],
      subtotal:      2050,
      delivery_cost: 50,
      discount:      0,
      total:         2100,
      delivery: {
        name:    `${USER.prenom} ${USER.nom}`,
        email:   USER.email,
        phone:   '+212 600 000 000',
        address: '15 Bd Mohamed V',
        city:    'Casablanca',
        country: 'MA',
        mode:    'standard',
      },
      payment_method: 'cod',
    };

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send(orderData);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.ref).toMatch(/^VMAX-\d+$/);
    orderRef = res.body.ref;

    // Attendre l'envoi async
    await new Promise(r => setTimeout(r, 150));

    const orderEmail = emailsFor(USER.email).find(e => /Commande VMAX-/i.test(e.subject));
    expect(orderEmail).toBeDefined();
    expect(orderEmail.subject).toContain(orderRef);
    expect(orderEmail.html).toContain('Noir Absolu');
    expect(orderEmail.html).toContain('Oriental');
    expect(orderEmail.html).toMatch(/2[\s ]?100 MAD/);   // total dans le récap
    expect(orderEmail.html).toContain(orderRef);
  });

  test('⑦ La commande est bien enregistrée et liée à l\'utilisateur', () => {
    const order = db.prepare('SELECT * FROM orders WHERE ref=?').get(orderRef);
    expect(order).toBeDefined();
    expect(order.delivery_email).toBe(USER.email);
    expect(order.total).toBe(2100);
    expect(order.status).toBe('confirmed');

    const user = db.prepare('SELECT id FROM users WHERE email=?').get(USER.email);
    expect(order.user_id).toBe(user.id);

    // Cleanup
    db.prepare('DELETE FROM orders WHERE ref=?').run(orderRef);
  });

  test('⑧ BILAN : 3 emails distincts envoyés au cours du parcours', () => {
    // Re-jouons en mémoire pour le bilan
    const allEmails = mockTransporter.sendMail.mock.calls
      .map(c => c[0])
      .filter(e => e.to === USER.email);

    const subjects = allEmails.map(e => e.subject);
    const hasOtp     = subjects.some(s => /code de vérification/i.test(s));
    const hasWelcome = subjects.some(s => /Bienvenue chez VMAX/i.test(s));
    const hasOrder   = subjects.some(s => /Commande VMAX-/i.test(s));

    expect(hasOtp).toBe(true);
    expect(hasWelcome).toBe(true);
    expect(hasOrder).toBe(true);
  });
});

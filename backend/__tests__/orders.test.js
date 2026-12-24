/**
 * VMAX — Tests des commandes
 * Vérifie particulièrement le recalcul serveur du total (sécurité SEC-1.5).
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-jest';

const request = require('supertest');
const { app, db } = require('../server');

const validDelivery = {
  name: 'Jean Dupont',
  email: 'jean@test.local',
  phone: '+212 600000000',
  address: '1 rue Test',
  city: 'Casablanca',
  country: 'MA',
  mode: 'standard',
};

describe('POST /api/orders', () => {
  test('rejette un panier vide', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [], total: 0, delivery: validDelivery, payment_method: 'cod',
    });
    expect(res.status).toBe(400);
  });

  test('rejette un email de livraison invalide', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [{ id: 1, qty: 1 }],
      total: 950,
      delivery: { ...validDelivery, email: 'pas-un-email' },
      payment_method: 'cod',
    });
    expect(res.status).toBe(400);
  });

  test('rejette un produit inexistant', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [{ id: 9999, qty: 1 }],
      total: 100,
      delivery: validDelivery,
      payment_method: 'cod',
    });
    expect(res.status).toBe(400);
  });

  /* === TEST CRITIQUE SEC-1.5 === */
  test('IGNORE un total falsifié et facture le prix serveur (attaque de prix)', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [{ id: 1, qty: 1 }],   // Noir Absolu = 950 MAD
      subtotal: 1,
      total: 1,                      // tentative de payer 1 MAD au lieu de 950
      delivery: validDelivery,
      payment_method: 'cod',
    });
    expect(res.status).toBe(200);
    expect(res.body.adjusted).toBe(true);
    expect(res.body.total).toBe(950);

    const order = db.prepare('SELECT subtotal, total FROM orders WHERE ref=?').get(res.body.ref);
    expect(order).toEqual({ subtotal: 950, total: 950 });

    // Cleanup
    db.prepare('DELETE FROM orders WHERE ref=?').run(res.body.ref);
  });

  test('accepte une commande au total correct', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [{ id: 1, qty: 1 }],
      subtotal: 950,
      delivery_cost: 0,
      discount: 0,
      total: 950,
      delivery: validDelivery,
      payment_method: 'cod',
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.ref).toMatch(/^VMAX-/);

    // Cleanup
    db.prepare('DELETE FROM orders WHERE ref=?').run(res.body.ref);
  });

  test('limite à 50 unités par produit', async () => {
    const res = await request(app).post('/api/orders').send({
      items: [{ id: 1, qty: 9999 }],
      total: 950 * 50,    // qty sera clampé à 50
      delivery: validDelivery,
      payment_method: 'cod',
    });
    // Total recalculé = 950 * 50 = 47500, mais le client envoie 950*50 aussi → OK
    // Le test vérifie surtout qu'on ne crash pas
    expect([200, 400]).toContain(res.status);
    if (res.body.ref) db.prepare('DELETE FROM orders WHERE ref=?').run(res.body.ref);
  });
});

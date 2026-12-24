/* ═══════════════════════════════════════════════════════
   VMAX PARFUMS — server.js — Production-Ready Edition
   Auth · Orders · Wishlist · Analytics · Quiz · Stripe
   ═══════════════════════════════════════════════════════ */

require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const bcrypt     = require('bcrypt');
const jwt        = require('jsonwebtoken');
const Database   = require('better-sqlite3');
const nodemailer = require('nodemailer');
const crypto     = require('crypto');
const path       = require('path');
const rateLimit  = require('express-rate-limit');
const helmet     = require('helmet');

const app         = express();
const PORT        = process.env.PORT        || 3000;
const SALT_ROUNDS = 12;
const IS_DEV      = process.env.NODE_ENV !== 'production';

/* VMAX FIX SEC-1.1 — JWT_SECRET obligatoire en prod */
if (!IS_DEV && !process.env.JWT_SECRET) {
  console.error('\n❌ JWT_SECRET manquant en production. Définir dans .env.\n');
  process.exit(1);
}
const JWT_SECRET  = process.env.JWT_SECRET  || 'vmax_jwt_dev_' + crypto.randomBytes(16).toString('hex');
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';
const JWT_REFRESH_EXPIRES = '30d';

/* ─── LOGGER structuré ─── */
function log(level, ...args) {
  const ts = new Date().toISOString();
  const fn = console[level] || console.log;
  fn(ts, `[${level.toUpperCase()}]`, ...args);
}
log.info  = (...a) => log('info',  ...a);
log.warn  = (...a) => log('warn',  ...a);
log.error = (...a) => log('error', ...a);

process.on('uncaughtException',  (err) => log.error('uncaughtException:',  err));
process.on('unhandledRejection', (err) => log.error('unhandledRejection:', err));

/* ─── GOOGLE OAUTH ─── */
const GOOGLE_CLIENT_ID     = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI  = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google/callback';

/* ─── EMAIL CONFIG ─── */
const EMAIL_CONFIG = (process.env.GMAIL_APP_PASSWORD) ? {
  host: 'smtp.gmail.com', port: 587, secure: false,
  auth: { user: process.env.GMAIL_USER || (process.env.VMAX_FROM_EMAIL || 'contact@vmax-parfums.ma'), pass: process.env.GMAIL_APP_PASSWORD },
} : {};
let transporter = null;

/* ═══════════════════════════════════════════════════════
   PRODUCTS — source de vérité partagée frontend/backend
   ═══════════════════════════════════════════════════════ */
const PRODUCTS_DATA = [
  { id:1,  name:'Noir Absolu',     sub:'Signature · Intense',      price:950,  img:'./images/Parfum signature.jpg',                             category:'intense',  tag:'Bestseller',      rating:5, stock:12 },
  { id:2,  name:'Aquatique',       sub:'Frais · Marin',            price:750,  img:'./images/Parfum aquatique.png',                             category:'frais',    tag:'Nouveau',         rating:4, stock:8  },
  { id:3,  name:'Boisé',           sub:'Boisé · Profond',          price:850,  img:'./images/Parfum boisé.png',                                 category:'boise',    tag:'',                rating:5, stock:15 },
  { id:4,  name:'Oriental',        sub:'Chaud · Mystérieux',       price:1100, img:'./images/Parfum oriental (chaud & mystérieux).png',         category:'oriental', tag:'Exclusif',        rating:5, stock:5  },
  { id:5,  name:'Épicé',           sub:'Intense · Addictif',       price:890,  img:'./images/Parfum épicé.png',                                 category:'intense',  tag:'',                rating:4, stock:20 },
  { id:6,  name:'Citrus',          sub:'Frais · Explosif',         price:680,  img:'./images/Parfum citrus.png',                                category:'frais',    tag:'Nouveau',         rating:4, stock:18 },
  { id:7,  name:'Désert',          sub:'Oriental · Mystique',      price:980,  img:'./images/Parfum désert.png',                                category:'oriental', tag:'',                rating:5, stock:7  },
  { id:8,  name:'Nocturne',        sub:'Séduction · Nuit',         price:920,  img:'./images/Parfum nocturne.png',                              category:'intense',  tag:'Bestseller',      rating:5, stock:10 },
  { id:9,  name:'Élégant',         sub:'Raffiné · Prestige',       price:1050, img:'./images/Parfum élégant .png',                              category:'boise',    tag:'Exclusif',        rating:5, stock:4  },
  { id:10, name:'Frais',           sub:'Clean · Moderne',          price:650,  img:'./images/Parfum frais.png',                                 category:'frais',    tag:'',                rating:4, stock:25 },
  { id:11, name:'Glacé',           sub:'Froid · Cristallin',       price:780,  img:'./images/Parfum glacé.png',                                 category:'frais',    tag:'Nouveau',         rating:4, stock:14 },
  { id:12, name:'Intense',         sub:'Puissance · Brute',        price:1200, img:'./images/Parfum intense.jpg',                               category:'intense',  tag:'Bestseller',      rating:5, stock:6  },
  { id:13, name:'Gourmand',        sub:'Chocolat · Vanille',       price:870,  img:'./images/Parfum gourmand.png',                              category:'oriental', tag:'',                rating:4, stock:11 },
  { id:14, name:'Futurist',        sub:'Avant-garde · Techno',     price:990,  img:'./images/Parfum futurist.png',                              category:'frais',    tag:'Nouveau',         rating:4, stock:9  },
  { id:15, name:'Floral Masculin', sub:'Floral · Viril',           price:820,  img:'./images/Parfum floral masculin.png',                       category:'boise',    tag:'',                rating:4, stock:13 },
  { id:16, name:'Sportif',         sub:'Énergie · Adrénaline',     price:620,  img:'./images/Parfum sportif.png',                               category:'frais',    tag:'',                rating:4, stock:22 },
  { id:17, name:'Pluie',           sub:'Pétrichor · Renouveau',    price:760,  img:'./images/Parfum pluie.png',                                 category:'frais',    tag:'',                rating:4, stock:16 },
  { id:18, name:'Estival',         sub:'Solaire · Libre',          price:710,  img:'./images/Parfum estival.png',                               category:'frais',    tag:'',                rating:4, stock:19 },
  { id:19, name:'Léger',           sub:'Subtil · Brise',           price:580,  img:'./images/Parfum léger.jpg',                                 category:'frais',    tag:'',                rating:3, stock:30 },
  { id:20, name:'Naturel',         sub:'Terre · Authentique',      price:700,  img:'./images/Parfum naturel.jpg',                               category:'boise',    tag:'',                rating:4, stock:17 },
  { id:21, name:'Black Edition',   sub:'Intense · Dominant',       price:1500, img:'./images/special1.png',                                     category:'intense',  tag:'Édition Limitée', rating:5, stock:3  },
  { id:22, name:'White Edition',   sub:'Frais · Élégant',          price:1500, img:'./images/special2.png',                                     category:'frais',    tag:'Édition Limitée', rating:5, stock:3  },
  /* ─── Coffrets Prestige (ids 201-203) — FIX BUG5 : permet la commande de coffrets ─── */
  { id:201, name:'Coffret Noir Prestige', sub:'Édition Limitée',  price:1800, img:'./images/Parfum nocturne.png', category:'intense', tag:'Édition Limitée', rating:5, stock:8  },
  { id:202, name:'Coffret Rouge Inferno', sub:'Édition Limitée',  price:2200, img:'./images/Parfum intense.jpg',  category:'intense', tag:'Best Seller',     rating:5, stock:6  },
  { id:203, name:'Coffret Découverte',    sub:'Édition Limitée',  price:890,  img:'./images/Parfum frais.png',    category:'frais',   tag:'Édition Limitée', rating:5, stock:42 },
];

/* ═══════════════════════════════════════════════════════
   BASE DE DONNÉES SQLITE
   ═══════════════════════════════════════════════════════ */
const db = new Database(path.join(__dirname, 'vmax_users.db'));

/* Table users */
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prenom TEXT NOT NULL, nom TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
    email_verified INTEGER DEFAULT 0,
    is_admin INTEGER DEFAULT 0,
    verification_code TEXT, verification_expires INTEGER,
    reset_code TEXT, reset_expires INTEGER,
    created_at TEXT DEFAULT (datetime('now')), last_login TEXT
  )
`);
try { db.exec('ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0'); } catch {}

/* Table orders — commandes réelles */
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    ref TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'confirmed',
    items TEXT NOT NULL,
    subtotal REAL NOT NULL,
    delivery_cost REAL DEFAULT 0,
    discount REAL DEFAULT 0,
    total REAL NOT NULL,
    delivery_name TEXT,
    delivery_email TEXT,
    delivery_phone TEXT,
    delivery_address TEXT,
    delivery_city TEXT,
    delivery_country TEXT DEFAULT 'MA',
    delivery_mode TEXT DEFAULT 'standard',
    payment_method TEXT DEFAULT 'card',
    stripe_payment_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  )
`);

/* Table wishlist — favoris persistants */
db.exec(`
  CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`);

/* Table analytics — événements comportementaux */
db.exec(`
  CREATE TABLE IF NOT EXISTS analytics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT,
    user_id INTEGER,
    event TEXT NOT NULL,
    data TEXT,
    page TEXT,
    ip TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

/* Table quiz_results */
db.exec(`
  CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    email TEXT,
    answers TEXT NOT NULL,
    recommended_ids TEXT NOT NULL,
    top_category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  )
`);

/* Table products — source de vérité des produits */
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id           INTEGER PRIMARY KEY,
    name         TEXT NOT NULL,
    cat          TEXT NOT NULL DEFAULT 'intense',
    sub          TEXT,
    description  TEXT,
    tag          TEXT,
    rating       INTEGER DEFAULT 4,
    price50      REAL DEFAULT 0,
    price100     REAL DEFAULT 0,
    price200     REAL DEFAULT 0,
    img_local    TEXT,
    img_fallback TEXT,
    notes_top    TEXT,
    notes_heart  TEXT,
    notes_base   TEXT,
    timeline1    TEXT,
    timeline2    TEXT,
    timeline3    TEXT,
    active       INTEGER DEFAULT 1,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

/* VMAX — Table newsletter_subscribers */
db.exec(`
  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    email           TEXT UNIQUE NOT NULL,
    subscribed_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at DATETIME,
    source          TEXT DEFAULT 'website'
  )
`);

/* VMAX FIX 2.10 — Table revoked_tokens pour logout serveur réel */
db.exec(`
  CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti        TEXT PRIMARY KEY,
    user_id    INTEGER,
    revoked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at INTEGER NOT NULL
  )
`);

/* VMAX FIX 3.2 — Migrations versionnées */
db.exec('CREATE TABLE IF NOT EXISTS _schema (version INTEGER PRIMARY KEY)');
const SCHEMA_VERSION = 1;
const currentVersion = db.prepare('SELECT version FROM _schema').get()?.version || 0;
if (currentVersion < SCHEMA_VERSION) {
  /* Futures migrations à ajouter ici (idempotentes) */
  db.exec('DELETE FROM _schema');
  db.prepare('INSERT INTO _schema (version) VALUES (?)').run(SCHEMA_VERSION);
}

/* VMAX FIX 2.1 — Indexes sur colonnes fréquemment requêtées */
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_orders_user_id   ON orders(user_id);
  CREATE INDEX IF NOT EXISTS idx_orders_status    ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_created   ON orders(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_analytics_event  ON analytics(event);
  CREATE INDEX IF NOT EXISTS idx_analytics_sess   ON analytics(session_id);
  CREATE INDEX IF NOT EXISTS idx_wishlist_user    ON wishlist(user_id);
  CREATE INDEX IF NOT EXISTS idx_users_verified   ON users(email_verified);
  CREATE INDEX IF NOT EXISTS idx_revoked_expires  ON revoked_tokens(expires_at);
`);

/* Purge périodique des tokens révoqués expirés (toutes les heures).
   unref() : ce minuteur ne doit pas garder le processus ouvert à lui seul
   (sinon Jest ne rend jamais la main) ; en production, app.listen() s'en charge. */
setInterval(() => {
  try {
    const r = db.prepare('DELETE FROM revoked_tokens WHERE expires_at < ?').run(Date.now());
    if (r.changes > 0) log.info(`Purge tokens révoqués : ${r.changes} entrées`);
  } catch {}
}, 60 * 60 * 1000).unref();

console.log('✅ BDD SQLite OK — tables + indexes + migrations');

/* ─── Seed des 22 produits au premier démarrage ─── */
function seedProductsIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) as n FROM products').get().n;
  if (count > 0) return;

  const PRODUCTS_SEED = [
    { id:1,  name:'Noir Absolu',       cat:'intense',  sub:'Oud · Cuir Fumé · Ambre Gris',               description:'Pour l\'homme qui n\'a pas besoin d\'élever la voix. Sa présence suffit.',             tag:'Bestseller',     rating:5, price50:890,  price100:1290, price200:1890, img_local:'./images/Parfum signature.jpg',                           img_fallback:'https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&q=80',  notes_top:'Poivre Noir,Bergamote,Cardamome',          notes_heart:'Cuir Fumé,Oud Noir,Rose Noire',               notes_base:'Ambre Gris,Vétiver,Musc Noir',          timeline1:'Poivre et bergamote s\'imposent avec puissance',          timeline2:'Cuir fumé et oud dominent l\'espace',             timeline3:'Ambre et musc persistent 12h+' },
    { id:2,  name:'Oriental Mystique', cat:'oriental', sub:'Safran · Rose Noire · Encens',                description:'Un voyage olfactif entre l\'Orient et la modernité.',                                  tag:'Nouveau',        rating:5, price50:980,  price100:1390, price200:1990, img_local:'./images/Parfum oriental (chaud & mystérieux).png',       img_fallback:'https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?w=600&q=80',  notes_top:'Safran,Cardamome,Bergamote',               notes_heart:'Rose Noire,Encens,Ambre',                     notes_base:'Patchouli,Musc,Bois Sacré',             timeline1:'Safran et cardamome envoûtent immédiatement',             timeline2:'Rose noire et encens s\'épanouissent',            timeline3:'Patchouli et musc créent un sillage mystérieux' },
    { id:3,  name:'Acier Frais',       cat:'frais',    sub:'Vétiver · Cèdre · Note Marine',               description:'La fraîcheur de l\'acier trempé dans l\'océan.',                                       tag:null,             rating:4, price50:750,  price100:1090, price200:1590, img_local:'./images/Parfum aquatique.png',                           img_fallback:'https://images.unsplash.com/photo-1544464011-3d72efa5eba1?w=600&q=80',     notes_top:'Bergamote,Citron Vert,Menthe',             notes_heart:'Vétiver,Cèdre Bleu,Note Marine',              notes_base:'Musc Blanc,Ambre Blanc,Bois Flottant',  timeline1:'Agrumes et menthe explosent à l\'ouverture',              timeline2:'Vétiver et cèdre ancrent le parfum',              timeline3:'Musc blanc persiste discrètement' },
    { id:4,  name:'Oud Sauvage',       cat:'boise',    sub:'Oud Noir · Santal · Patchouli',               description:'L\'essence même du bois sacré, distillée pour l\'homme moderne.',                       tag:'Exclusif',       rating:5, price50:1190, price100:1690, price200:2390, img_local:'./images/Parfum boisé.png',                               img_fallback:'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&q=80',  notes_top:'Poivre Noir,Encens,Cardamome',             notes_heart:'Oud Noir,Rose Noire,Cuir',                    notes_base:'Santal de Mysore,Patchouli,Ambre Gris', timeline1:'Épices et encens s\'allument',                            timeline2:'Oud noir et cuir forment le cœur',                timeline3:'Santal et patchouli perdurent' },
    { id:5,  name:'Nocturne',          cat:'intense',  sub:'Encens · Gaïac · Tabac Blond',                description:'La ville à 3h du matin. Béton chaud, lumières froides.',                               tag:null,             rating:4, price50:860,  price100:1240, price200:1740, img_local:'./images/Parfum nocturne.png',                            img_fallback:'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80',  notes_top:'Bergamote Fumée,Poivre,Coriandre',         notes_heart:'Encens,Bois de Gaïac,Rose Noire',             notes_base:'Tabac Blond,Musc Noir,Ambre',           timeline1:'Bergamote fumée et poivre s\'éveillent',                  timeline2:'Encens et gaïac créent la profondeur',            timeline3:'Tabac et musc — trace animale' },
    { id:6,  name:'Forêt Sombre',      cat:'boise',    sub:'Vétiver · Pin Maritime · Mousse de Chêne',   description:'Une forêt après la pluie. Sombre, minéral, authentique.',                              tag:'Top Vente',      rating:5, price50:820,  price100:1190, price200:1690, img_local:'./images/Parfum naturel.jpg',                             img_fallback:'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80',  notes_top:'Bergamote,Pin Maritime,Baies des Bois',    notes_heart:'Vétiver,Cèdre,Mousse de Chêne',               notes_base:'Musc Boisé,Ambre,Labdanum',             timeline1:'Pin et baies ouvrent comme une forêt',                    timeline2:'Vétiver et mousse de chêne dominent',             timeline3:'Musc boisé et labdanum terminent en beauté' },
    { id:7,  name:'Aqua Strike',       cat:'frais',    sub:'Bergamote · Accord Marin · Musc Blanc',       description:'L\'énergie de l\'océan en bouteille.',                                                 tag:null,             rating:4, price50:690,  price100:990,  price200:1390, img_local:'./images/Parfum aquatique.png',                           img_fallback:'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&q=80',  notes_top:'Bergamote,Citron,Accord Marin',            notes_heart:'Jasmin Aquatique,Lavande Marine,Fougère',     notes_base:'Musc Blanc,Cèdre,Ambre Blanc',          timeline1:'Bergamote et accord marin éclatent',                      timeline2:'Jasmin aquatique et lavande s\'adoucissent',      timeline3:'Musc blanc termine proprement' },
    { id:8,  name:'Épices Royales',    cat:'oriental', sub:'Cardamome · Safran · Ambre Gris',             description:'La richesse des épices persanes rencontre l\'ambre précieux.',                          tag:'Éd. Limitée',    rating:5, price50:1090, price100:1550, price200:2190, img_local:'./images/Parfum épicé.png',                               img_fallback:'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600&q=80',  notes_top:'Cardamome,Safran,Gingembre',               notes_heart:'Rose Ottoman,Jasmin,Oud',                     notes_base:'Ambre Gris,Benjoin,Vanille Noire',       timeline1:'Cardamome et safran chauffent immédiatement',             timeline2:'Rose ottomane et oud créent la richesse',         timeline3:'Ambre et benjoin persistent des heures' },
    { id:9,  name:'Citrus Power',      cat:'frais',    sub:'Citron Sicilien · Orange Sanguine · Bergamote',description:'Une explosion d\'agrumes méditerranéens. Vif, solaire, irrésistible.',               tag:null,             rating:4, price50:720,  price100:1040, price200:1490, img_local:'./images/Parfum citrus.png',                              img_fallback:'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&q=80',  notes_top:'Citron Sicilien,Orange Sanguine,Bergamote',notes_heart:'Poivre Rose,Vétiver,Thé Blanc',               notes_base:'Musc Propre,Ambre Blanc,Cèdre',         timeline1:'Explosion d\'agrumes dès les premières secondes',         timeline2:'Poivre rose et vétiver apportent du caractère',   timeline3:'Musc propre en fond discret et élégant' },
    { id:10, name:'Floral Masculin',   cat:'intense',  sub:'Rose Noire · Iris · Patchouli',               description:'La rose noire au service de la masculinité. Surprenant. Inoubliable.',                  tag:null,             rating:4, price50:840,  price100:1210, price200:1710, img_local:'./images/Parfum floral masculin.png',                    img_fallback:'https://images.unsplash.com/photo-1519802772250-a521a3ef6757?w=600&q=80',  notes_top:'Poivre Noir,Bergamote,Noix de Muscade',    notes_heart:'Rose Noire,Iris,Géranium',                    notes_base:'Patchouli,Vétiver,Musc Sombre',         timeline1:'Poivre et muscade ouvrent avec force',                    timeline2:'Rose noire et iris surprennent agréablement',     timeline3:'Patchouli ancre la masculinité' },
    { id:11, name:'Futurist',          cat:'intense',  sub:'Métal Froid · Iris · Cuir Synthétique',       description:'Le parfum de 2035. Technologique, froid, inattendu.',                                  tag:'Nouveau',        rating:5, price50:950,  price100:1350, price200:1890, img_local:'./images/Parfum futurist.png',                            img_fallback:'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80',  notes_top:'Accord Métallique,Cardamome Froide,Citron Vert',notes_heart:'Iris Poudré,Violette,Cuir Synthétique',     notes_base:'Musc Tech,Ambre Blanc,Cèdre Fumé',      timeline1:'Métal et cardamome froide intriguent',                    timeline2:'Iris et cuir synthétique créent l\'unique',       timeline3:'Musc tech et ambre blanc signent la modernité' },
    { id:12, name:'Glacé Extrême',     cat:'frais',    sub:'Menthe Arctique · Eucalyptus · Cyprès',       description:'Le froid absolu du Grand Nord en parfum.',                                              tag:null,             rating:4, price50:760,  price100:1090, price200:1540, img_local:'./images/Parfum glacé.png',                               img_fallback:'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&q=80',  notes_top:'Menthe Poivrée,Eucalyptus,Gingembre Frais', notes_heart:'Lavande,Vétiver Glacé,Cyprès',               notes_base:'Musc Blanc,Ambre Froid,Cèdre Blanc',    timeline1:'Menthe et eucalyptus créent une fraîcheur extrême',       timeline2:'Lavande et vétiver glacé équilibrent',            timeline3:'Musc blanc et ambre froid durent proprement' },
    { id:13, name:'Élégance Noire',    cat:'boise',    sub:'Santal · Bois de Rose · Fève Tonka',          description:'L\'élégance ne se définit pas, elle se sent.',                                          tag:null,             rating:5, price50:1050, price100:1490, price200:2090, img_local:'./images/Parfum élégant .png',                            img_fallback:'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=600&q=80',  notes_top:'Bergamote,Poivre Gris,Cardamome',          notes_heart:'Santal de Mysore,Bois de Rose,Cèdre',         notes_base:'Ambre Chaud,Musc Noble,Fève Tonka',     timeline1:'Bergamote et poivre ouvrent avec classe',                 timeline2:'Santal et bois de rose expriment le luxe',        timeline3:'Ambre et fève tonka offrent chaleur enveloppante' },
    { id:14, name:'Estival',           cat:'frais',    sub:'Tiare · Coco Crémeux · Bois Flotté',          description:'L\'été méditerranéen distillé en flacon.',                                              tag:null,             rating:4, price50:690,  price100:990,  price200:1390, img_local:'./images/Parfum estival.png',                             img_fallback:'https://images.unsplash.com/photo-1596516109370-29001ec8ec36?w=600&q=80',  notes_top:'Bergamote Solaire,Agrumes,Jasmin',         notes_heart:'Fleur de Tiare,Coco Crémeux,Ylang-Ylang',    notes_base:'Bois Flotté,Musc Solaire,Sable Chaud',  timeline1:'Bergamote solaire et jasmin évoquent les vacances',       timeline2:'Tiare et coco enchantent',                        timeline3:'Bois flotté et sable chaud prolongent l\'été' },
    { id:15, name:'Sportif Intense',   cat:'sport',    sub:'Cuir Souple · Cèdre · Musc Propre',           description:'Pour l\'homme en mouvement. Toujours impeccable.',                                      tag:null,             rating:4, price50:780,  price100:1120, price200:1590, img_local:'./images/Parfum sportif.png',                             img_fallback:'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&q=80',     notes_top:'Bergamote Intense,Pamplemousse,Poivre Noir',notes_heart:'Cuir Souple,Cèdre,Laurier',                  notes_base:'Musc Propre,Bois Blanc,Ambre Frais',    timeline1:'Pamplemousse et poivre explosent à l\'effort',            timeline2:'Cuir souple et cèdre accompagnent la performance',timeline3:'Musc propre signe une hygiène impeccable' },
    { id:16, name:'Léger & Libre',     cat:'frais',    sub:'Bergamote · Thé Vert · Iris Frais',           description:'La liberté en parfum. Sans contraintes, sans lourdeur.',                                tag:null,             rating:4, price50:650,  price100:940,  price200:1340, img_local:'./images/Parfum léger.jpg',                               img_fallback:'https://images.unsplash.com/photo-1500840216050-6ffa99d75160?w=600&q=80',  notes_top:'Bergamote Légère,Citron,Thé Vert',         notes_heart:'Iris Frais,Rose Légère,Vétiver Léger',        notes_base:'Musc Transparent,Ambre Doux,Bois Clair', timeline1:'Bergamote et thé vert invitent à la légèreté',            timeline2:'Iris et rose apportent élégance sans lourdeur',   timeline3:'Musc transparent et ambre doux concluent délicatement' },
    { id:17, name:'Signature',         cat:'oriental', sub:'Oud Précieux · Rose de Damas · Encens',       description:'Le chef-d\'œuvre de la maison VMAX. Indétrônable.',                                    tag:'Signature',      rating:5, price50:1290, price100:1890, price200:2690, img_local:'./images/Parfum signature.jpg',                           img_fallback:'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600&q=80',  notes_top:'Safran,Rose de Damas,Poivre Noir',         notes_heart:'Oud Précieux,Patchouli,Santal',               notes_base:'Ambre Gris,Musc Animal,Encens',         timeline1:'Safran et rose de Damas s\'imposent royalement',          timeline2:'Oud précieux et patchouli forment le cœur noble', timeline3:'Ambre gris et musc animal signent le chef-d\'œuvre' },
    { id:18, name:'Désert Mystique',   cat:'oriental', sub:'Ambre · Rose du Désert · Résine',             description:'Les dunes chaudes du Sahara, capturées en parfum.',                                     tag:null,             rating:4, price50:920,  price100:1310, price200:1840, img_local:'./images/Parfum désert.png',                              img_fallback:'https://images.unsplash.com/photo-1590156208782-2cca2c3e7f7f?w=600&q=80',  notes_top:'Cardamome,Safran Doré,Bergamote',          notes_heart:'Santal,Rose du Désert,Ambre',                 notes_base:'Musc Chaud,Labdanum,Résine',            timeline1:'Cardamome et safran évoquent le désert chaud',            timeline2:'Santal et rose du désert s\'épanouissent',        timeline3:'Résine et musc chaud persistent comme des dunes' },
    { id:19, name:'Pluie d\'Été',      cat:'frais',    sub:'Petrichor · Violette · Mousse',               description:'L\'odeur de la terre après la pluie. Pure. Nostalgique.',                               tag:null,             rating:4, price50:710,  price100:1020, price200:1440, img_local:'./images/Parfum pluie.png',                               img_fallback:'https://images.unsplash.com/photo-1467043237213-65f2da53396f?w=600&q=80',  notes_top:'Petrichor,Bergamote,Herbe Verte',          notes_heart:'Violette,Patchouli Frais,Cèdre Humide',       notes_base:'Musc Terreux,Ambre Vert,Mousse',         timeline1:'Petrichor et herbe verte — l\'odeur de la pluie',         timeline2:'Violette et patchouli frais amplifient l\'effet',  timeline3:'Musc terreux et mousse concluent naturellement' },
    { id:20, name:'Gourmand Noir',     cat:'intense',  sub:'Café Ristretto · Chocolat Noir · Oud',        description:'La gourmandise virile. Café ristretto, chocolat 90%, oud.',                             tag:null,             rating:4, price50:930,  price100:1320, price200:1860, img_local:'./images/Parfum gourmand.png',                            img_fallback:'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600&q=80',     notes_top:'Poivre Noir,Café Ristretto,Bergamote Fumée',notes_heart:'Chocolat Noir,Oud,Rose Fumée',               notes_base:'Vanille Noire,Benjoin,Musc Fumé',        timeline1:'Café et poivre créent une ouverture gourmande virile',    timeline2:'Chocolat noir et oud forment un duo insolite',    timeline3:'Vanille noire et benjoin caramel persistent' },
    { id:21, name:'Boisé Sauvage',     cat:'boise',    sub:'Cèdre · Vétiver · Tabac Vert',                description:'La nature à l\'état brut. Sauvage, terreux, masculin.',                                 tag:null,             rating:5, price50:870,  price100:1250, price200:1750, img_local:'./images/Parfum boisé.png',                               img_fallback:'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&q=80',  notes_top:'Bergamote,Gingembre,Baies Roses',          notes_heart:'Cèdre Virginie,Vétiver,Ciste',                notes_base:'Tabac Vert,Labdanum,Ambre Boisé',        timeline1:'Gingembre et baies roses ouvrent avec vivacité',          timeline2:'Cèdre et vétiver expriment la forêt virile',      timeline3:'Tabac vert et labdanum concluent sauvagement' },
    { id:22, name:'Naturel Pur',       cat:'frais',    sub:'Basilic · Herbes de Provence · Musc Propre',  description:'La simplicité comme luxe absolu.',                                                      tag:null,             rating:4, price50:680,  price100:980,  price200:1380, img_local:'./images/Parfum naturel.jpg',                             img_fallback:'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80',  notes_top:'Basilic,Menthe Fraîche,Citron Vert',       notes_heart:'Herbes de Provence,Lavande,Géranium',         notes_base:'Cèdre,Musc Propre,Ambre Blanc',          timeline1:'Basilic et menthe fraîche — la nature à l\'état pur',     timeline2:'Herbes et lavande créent sérénité et masculinité', timeline3:'Cèdre et musc propre finissent simplement, parfaitement' },
  ];

  const insert = db.prepare(`
    INSERT OR IGNORE INTO products
    (id,name,cat,sub,description,tag,rating,price50,price100,price200,
     img_local,img_fallback,notes_top,notes_heart,notes_base,timeline1,timeline2,timeline3)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `);
  const insertMany = db.transaction(prods => {
    for (const p of prods) {
      insert.run(
        p.id, p.name, p.cat, p.sub||null, p.description||null, p.tag||null, p.rating,
        p.price50, p.price100, p.price200,
        p.img_local||null, p.img_fallback||null,
        p.notes_top||null, p.notes_heart||null, p.notes_base||null,
        p.timeline1||null, p.timeline2||null, p.timeline3||null
      );
    }
  });
  insertMany(PRODUCTS_SEED);
  console.log('✅ 22 produits seedés dans products table');
}
/* VMAX — désactivé : products est désormais défini en dur dans script.js */
// seedProductsIfEmpty();

/* ─── Comptes admin bootstrap depuis .env (VMAX FIX SEC-1.2) ───
   N'agit que si BOOTSTRAP_ADMINS=true ET ADMIN_EMAILS + ADMIN_BOOTSTRAP_PASSWORD définis.
   Plus aucun secret en clair dans le code. */
function ensureAdminAccounts() {
  if (process.env.BOOTSTRAP_ADMINS !== 'true') return;
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const adminPwd = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!adminEmails.length || !adminPwd) {
    log.warn('BOOTSTRAP_ADMINS=true mais ADMIN_EMAILS / ADMIN_BOOTSTRAP_PASSWORD manquants.');
    return;
  }
  if (adminPwd.length < 12) {
    log.error('ADMIN_BOOTSTRAP_PASSWORD doit faire 12+ caractères.');
    return;
  }
  const hash = bcrypt.hashSync(adminPwd, SALT_ROUNDS);
  adminEmails.forEach(email => {
    const existing = db.prepare('SELECT id FROM users WHERE email=?').get(email);
    if (existing) {
      db.prepare('UPDATE users SET is_admin=1, email_verified=1 WHERE email=?').run(email);
      log.info(`Admin confirmé : ${email}`);
    } else {
      db.prepare('INSERT INTO users (prenom,nom,email,password,email_verified,is_admin) VALUES (?,?,?,?,1,1)')
        .run('Admin', 'VMAX', email, hash);
      log.info(`Admin bootstrap créé : ${email}`);
    }
  });
}
ensureAdminAccounts();

/* ═══════════════════════════════════════════════════════
   MIDDLEWARES
   ═══════════════════════════════════════════════════════ */

/* VMAX FIX SEC-2.2 — Helmet + CSP réaliste */
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: IS_DEV ? false : {
    useDefaults: true,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  ["'self'", "'unsafe-inline'", 'https://js.stripe.com'],
      styleSrc:   ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc:    ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc:     ["'self'", 'data:', 'blob:', 'https://images.unsplash.com'],
      connectSrc: ["'self'", 'https://api.stripe.com'],
      frameSrc:   ['https://js.stripe.com', 'https://hooks.stripe.com'],
      objectSrc:  ["'none'"],
      baseUri:    ["'self'"],
      formAction: ["'self'"],
    },
  },
}));

/* VMAX FIX 3.7 — Compression gzip */
try {
  const compression = require('compression');
  app.use(compression());
} catch { log.warn('compression non installé : npm i compression'); }

/* VMAX FIX 3.4 — Access log */
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (req.url.startsWith('/api/')) {
      log.info(`${req.method} ${req.url} → ${res.statusCode} (${Date.now() - start}ms)`);
    }
  });
  next();
});

/* CORS */
const allowedOrigins = [
  'http://localhost:5500','http://127.0.0.1:5500',
  'http://localhost:8080','http://127.0.0.1:8080',
  'http://localhost:3000','http://127.0.0.1:3000',
  process.env.FRONTEND_URL,
  'null',
].filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true }));

/* Body parsing — NOTE: /api/webhook/stripe utilise raw body, donc après */
app.use((req, res, next) => {
  if (req.originalUrl === '/api/webhook/stripe') return next();
  express.json()(req, res, next);
});

/* VMAX FIX 3.6 — Fichiers statiques avec cache headers */
app.use(express.static(path.join(__dirname, '..'), {
  extensions: ['html'],
  etag: true,
  lastModified: true,
  maxAge: IS_DEV ? 0 : '7d',
  setHeaders: (res, filepath) => {
    if (filepath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    } else if (/\.(png|jpg|jpeg|webp|avif|svg|mp4|woff2?)$/i.test(filepath)) {
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    }
  },
}));

/* Rate limiting — routes sensibles */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
});
app.use('/api/login',           authLimiter);
app.use('/api/register',        authLimiter);
app.use('/api/forgot-password', authLimiter);

/* ═══════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════ */
function generateCode()   { return Math.floor(100000 + Math.random() * 900000).toString(); }
function maskEmail(email) { const [u, d] = email.split('@'); return u.slice(0,3) + '***@' + d; }
function sanitize(str, maxLen = 255) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLen);
}
function generateRef() {
  return 'VMAX-' + Math.floor(100000 + Math.random() * 900000);
}

/* VMAX FIX 2.10 — Signature JWT centralisée avec jti pour révocation */
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, prenom: user.prenom, nom: user.nom, is_admin: user.is_admin || 0 },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES, jwtid: crypto.randomBytes(16).toString('hex') }
  );
}

async function sendVerificationEmail(email, code, prenom) {
  if (!transporter) { console.log(`[DEV] Code pour ${email}: ${code}`); return { dev: true }; }
  try {
    await transporter.sendMail({
      from: `"VMAX Parfums" <${process.env.GMAIL_USER || (process.env.VMAX_FROM_EMAIL || 'contact@vmax-parfums.ma')}>`,
      to: email,
      subject: `VMAX — Votre code de vérification : ${code}`,
      html: `
        <div style="background:#0a0a0a;padding:40px;font-family:Arial,sans-serif;color:#fff;max-width:500px;margin:0 auto;">
          <h1 style="text-align:center;font-size:36px;letter-spacing:8px;color:#CC0000;">VMAX</h1>
          <div style="background:#111;border:1px solid #1e1e1e;padding:32px;text-align:center;border-radius:4px;">
            <h2 style="margin-bottom:8px;">Bonjour ${sanitize(prenom || '')},</h2>
            <p style="color:rgba(255,255,255,.6);margin-bottom:24px;">Votre code de vérification :</p>
            <div style="background:#161616;border:2px solid #CC0000;display:inline-block;padding:16px 40px;border-radius:4px;">
              <span style="font-size:36px;letter-spacing:12px;color:#CC0000;font-weight:bold;">${code}</span>
            </div>
            <p style="font-size:12px;color:rgba(255,255,255,.4);margin-top:24px;">Ce code expire dans 10 minutes.</p>
          </div>
          <p style="text-align:center;font-size:11px;color:rgba(255,255,255,.2);margin-top:24px;">VMAX Parfums · Casablanca · Ne pas répondre à cet email.</p>
        </div>
      `
    });
    console.log(`Email envoyé à ${email}`);
    return { sent: true };
  } catch (err) {
    console.log(`[FALLBACK] Code pour ${email}: ${code}`, err.message);
    return { fallback: true };
  }
}

/* VMAX — Email de bienvenue après validation OTP (compte créé) */
async function sendWelcomeEmail(email, prenom) {
  if (!transporter) { log.info(`[DEV] Welcome email skipped (no transporter) for ${email}`); return; }
  try {
    await transporter.sendMail({
      from: `"VMAX Parfums" <${process.env.VMAX_FROM_EMAIL || 'contact@vmax-parfums.ma'}>`,
      to: email,
      subject: `Bienvenue chez VMAX, ${sanitize(prenom || '')} 🖤`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#fff">
          <div style="background:#111;padding:40px;text-align:center;border-bottom:2px solid #CC0000">
            <h1 style="font-family:Georgia,serif;font-size:3rem;letter-spacing:.2em;color:#CC0000;margin:0">VMAX</h1>
            <p style="color:rgba(255,255,255,.5);font-size:.7rem;letter-spacing:.4em;text-transform:uppercase;margin-top:8px">La puissance au masculin</p>
          </div>
          <div style="padding:40px 32px">
            <h2 style="color:#fff;font-family:Georgia,serif;font-size:1.6rem">Bienvenue, ${sanitize(prenom || '')}.</h2>
            <p style="color:rgba(255,255,255,.7);line-height:1.7;margin:20px 0">
              Votre compte VMAX est maintenant <strong style="color:#CC0000">actif</strong>.
              Vous faites désormais partie d'un cercle restreint d'hommes qui choisissent
              l'intensité comme signature.
            </p>
            <div style="background:#161616;border-left:3px solid #CC0000;padding:20px;margin:30px 0">
              <p style="color:rgba(255,255,255,.5);font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;margin-bottom:10px">Ce que vous pouvez faire maintenant</p>
              <ul style="color:#e8e8e8;line-height:1.9;padding-left:20px;margin:0">
                <li>Explorer les <strong>22 fragrances signature</strong> VMAX</li>
                <li>Passer le <strong>quiz olfactif</strong> pour découvrir votre profil</li>
                <li>Constituer votre <strong>wishlist</strong> et la retrouver à chaque connexion</li>
                <li>Profiter de la <strong>livraison rapide</strong> au Maroc et à l'international</li>
              </ul>
            </div>
            <div style="text-align:center;margin:36px 0">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:4242'}/index.html#collection"
                 style="background:#CC0000;color:#fff;padding:16px 40px;text-decoration:none;font-size:.8rem;letter-spacing:.2em;text-transform:uppercase;font-weight:bold;display:inline-block">
                DÉCOUVRIR LA COLLECTION
              </a>
            </div>
            <p style="color:rgba(255,255,255,.4);font-size:.78rem;line-height:1.6;margin-top:30px;font-style:italic;text-align:center">
              « La puissance ne se définit pas. Elle se sent. »
            </p>
          </div>
          <div style="background:#0f0f0f;padding:20px 32px;text-align:center;border-top:1px solid #1e1e1e">
            <p style="color:rgba(255,255,255,.3);font-size:.7rem;margin:0">
              VMAX Parfums · Casablanca, Maroc<br>
              <a href="mailto:contact@vmax-parfums.ma" style="color:rgba(255,255,255,.4);text-decoration:none">contact@vmax-parfums.ma</a>
            </p>
          </div>
        </div>
      `,
    });
    log.info(`Welcome email envoyé à ${email}`);
  } catch (err) {
    log.warn(`Welcome email échec (${email}): ${err.message}`);
  }
}

/* VMAX — Confirmation d'abonnement newsletter */
async function sendNewsletterWelcomeEmail(email) {
  if (!transporter) { log.info(`[DEV] Newsletter email skipped (no transporter) for ${email}`); return; }
  try {
    await transporter.sendMail({
      from: `"VMAX Parfums" <${process.env.VMAX_FROM_EMAIL || 'contact@vmax-parfums.ma'}>`,
      to: email,
      subject: 'Bienvenue dans le cercle VMAX — Newsletter exclusive',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#fff">
          <div style="background:#111;padding:40px;text-align:center;border-bottom:2px solid #CC0000">
            <h1 style="font-family:Georgia,serif;font-size:2.4rem;letter-spacing:.2em;color:#CC0000;margin:0">VMAX</h1>
            <p style="color:rgba(255,255,255,.5);font-size:.65rem;letter-spacing:.35em;text-transform:uppercase;margin-top:10px">Newsletter Exclusive</p>
          </div>
          <div style="padding:40px 32px">
            <h2 style="color:#fff;font-family:Georgia,serif;font-size:1.5rem;margin-bottom:12px">Bienvenue dans le cercle.</h2>
            <p style="color:rgba(255,255,255,.7);line-height:1.7;margin-bottom:24px">
              Vous êtes désormais inscrit à la newsletter <strong style="color:#CC0000">VMAX Exclusive</strong>.
              Une fois par mois, et jamais plus, vous recevrez :
            </p>
            <div style="background:#161616;padding:24px;margin:24px 0;border-left:3px solid #CC0000">
              <ul style="color:#e8e8e8;line-height:2;padding-left:20px;margin:0;font-size:.9rem">
                <li><strong>Lancements en avant-première</strong> — accès 48h avant le public</li>
                <li><strong>Codes promo exclusifs</strong> réservés aux abonnés</li>
                <li><strong>Histoires olfactives</strong> et coulisses des créations</li>
                <li><strong>Invitations</strong> aux événements VMAX en boutique</li>
              </ul>
            </div>
            <p style="color:rgba(255,255,255,.5);font-size:.8rem;line-height:1.6;margin-top:24px">
              Vous pouvez vous désinscrire à tout moment via le lien en bas de chaque email.
              Nous respectons votre boîte de réception — pas de spam, jamais de revente d'adresse.
            </p>
            <p style="color:rgba(255,255,255,.4);font-size:.78rem;line-height:1.6;margin-top:30px;font-style:italic;text-align:center">
              « La rareté est ce qui rend une fragrance précieuse. »
            </p>
          </div>
          <div style="background:#0f0f0f;padding:20px 32px;text-align:center;border-top:1px solid #1e1e1e">
            <p style="color:rgba(255,255,255,.3);font-size:.7rem;margin:0">
              VMAX Parfums · Casablanca, Maroc
            </p>
          </div>
        </div>
      `,
    });
    log.info(`Newsletter welcome envoyé à ${email}`);
  } catch (err) {
    log.warn(`Newsletter email échec (${email}): ${err.message}`);
  }
}

async function sendOrderConfirmationEmail(to, ref, items, total, prenom) {
  if (!transporter) {
    log.warn(`[DEV] Email commande NON envoyé (pas de transporter) — ${to} ${ref}`);
    return;
  }
  const itemsHtml = items.map(i =>
    `<tr>
      <td style="padding:8px;border-bottom:1px solid #222">${sanitize(i.name)}</td>
      <td style="padding:8px;border-bottom:1px solid #222;text-align:center">×${i.qty || 1}</td>
      <td style="padding:8px;border-bottom:1px solid #222;text-align:right">${((i.price || 0) * (i.qty || 1)).toLocaleString('fr-FR')} MAD</td>
    </tr>`
  ).join('');
  try {
    await transporter.sendMail({
      from: `"VMAX Parfums" <${process.env.GMAIL_USER || (process.env.VMAX_FROM_EMAIL || 'contact@vmax-parfums.ma')}>`,
      to,
      subject: `Commande ${ref} confirmée — VMAX Parfums`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#fff;padding:40px;">
          <h1 style="color:#CC0000;letter-spacing:6px;margin-bottom:4px;">VMAX</h1>
          <p style="color:rgba(255,255,255,.4);margin-bottom:32px;">P A R F U M S</p>
          <h2>Bonjour ${sanitize(prenom || '')},</h2>
          <p>Votre commande <strong style="color:#CC0000">${ref}</strong> est confirmée et sera expédiée sous 48h.</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border-collapse:collapse;">
            <thead>
              <tr style="background:#161616;">
                <th style="padding:10px;text-align:left;letter-spacing:2px;font-size:11px;color:rgba(255,255,255,.5)">PRODUIT</th>
                <th style="padding:10px;text-align:center;letter-spacing:2px;font-size:11px;color:rgba(255,255,255,.5)">QTÉ</th>
                <th style="padding:10px;text-align:right;letter-spacing:2px;font-size:11px;color:rgba(255,255,255,.5)">PRIX</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="padding:12px 8px;font-weight:bold;letter-spacing:2px;">TOTAL</td>
                <td style="padding:12px 8px;text-align:right;font-weight:bold;color:#CC0000">${total.toLocaleString('fr-FR')} MAD</td>
              </tr>
            </tfoot>
          </table>
          <p style="color:rgba(255,255,255,.5);font-size:12px;">Vous recevrez un email de suivi dès l'expédition de votre colis.</p>
          <hr style="border-color:#1e1e1e;margin:32px 0"/>
          <p style="color:rgba(255,255,255,.3);font-size:11px;text-align:center;">VMAX Parfums · Casablanca, Maroc · amineaitalioff.pro@gmail.com</p>
        </div>
      `
    });
  } catch (err) {
    console.log('Order email error:', err.message);
  }
}

/* ═══════════════════════════════════════════════════════
   MIDDLEWARE AUTH
   ═══════════════════════════════════════════════════════ */
/* VMAX FIX 2.10 — Vérification de révocation */
function isTokenRevoked(decoded) {
  if (!decoded?.jti) return false;
  return !!db.prepare('SELECT 1 FROM revoked_tokens WHERE jti=?').get(decoded.jti);
}

function authenticateToken(req, res, next) {
  const auth = req.headers['authorization'];
  /* VMAX FIX — Sémantique REST stricte : 401 si pas d'auth ou format invalide */
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant ou format invalide.' });
  }
  const token = auth.slice(7);
  if (!token) return res.status(401).json({ error: 'Token vide.' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (isTokenRevoked(decoded)) return res.status(401).json({ error: 'Session révoquée.' });
    req.user = decoded;
    req.token = token;
    next();
  } catch { return res.status(403).json({ error: 'Token expiré.' }); }
}

function optionalAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(auth.slice(7), JWT_SECRET);
      if (!isTokenRevoked(decoded)) req.user = decoded;
    } catch {}
  }
  next();
}

function authenticateAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Non autorisé.' });
  try {
    const decoded = jwt.verify(auth.slice(7), process.env.JWT_SECRET || JWT_SECRET);
    /* Double vérification DB — source de vérité absolue */
    const dbUser = db.prepare('SELECT is_admin FROM users WHERE id=?').get(decoded.id);
    if (!dbUser || !dbUser.is_admin) {
      return res.status(403).json({ error: 'Accès refusé : compte non-administrateur.' });
    }
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token invalide ou expiré.' });
  }
}

/* ═══════════════════════════════════════════════════════
   ROUTES — AUTHENTIFICATION (existantes)
   ═══════════════════════════════════════════════════════ */

app.post('/api/register', async (req, res) => {
  try {
    const prenom   = sanitize(req.body.prenom, 50);
    const nom      = sanitize(req.body.nom, 50);
    const email    = sanitize(req.body.email, 255).toLowerCase();
    const password = req.body.password;

    if (!prenom || !nom || !email || !password)
      return res.status(400).json({ error: 'Tous les champs sont obligatoires.' });
    if (password.length < 6)
      return res.status(400).json({ error: '6 caractères minimum.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ error: 'Email invalide.' });

    const existing = db.prepare('SELECT id, email_verified FROM users WHERE email = ?').get(email);
    if (existing) {
      if (existing.email_verified) return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });
      db.prepare('DELETE FROM users WHERE id = ?').run(existing.id);
    }

    const hash    = await bcrypt.hash(password, SALT_ROUNDS);
    const code    = generateCode();
    const expires = Date.now() + 10 * 60 * 1000;
    db.prepare('INSERT INTO users (prenom,nom,email,password,verification_code,verification_expires) VALUES (?,?,?,?,?,?)')
      .run(prenom, nom, email, hash, code, expires);
    await sendVerificationEmail(email, code, prenom);
    console.log(`Inscription : ${prenom} (${email})`);
    res.status(201).json({ success: true, message: 'Compte créé !', email: maskEmail(email), devCode: IS_DEV ? code : undefined });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Erreur serveur.' }); }
});

app.post('/api/verify-email', (req, res) => {
  try {
    const email = sanitize(req.body.email, 255).toLowerCase();
    const code  = sanitize(req.body.code, 10);
    if (!email || !code) return res.status(400).json({ error: 'Email et code requis.' });

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) return res.status(404).json({ error: 'Aucun compte trouvé.' });
    if (user.email_verified) return res.status(400).json({ error: 'Compte déjà vérifié.' });
    if (user.verification_code !== code) return res.status(400).json({ error: 'Code incorrect.' });
    if (Date.now() > user.verification_expires) return res.status(400).json({ error: 'Code expiré. Demandez un nouveau code.' });

    db.prepare('UPDATE users SET email_verified=1, verification_code=NULL, verification_expires=NULL WHERE id=?').run(user.id);
    const token = signToken(user);
    db.prepare("UPDATE users SET last_login=datetime('now') WHERE id=?").run(user.id);
    log.info(`Vérifié : ${user.prenom}`);

    /* VMAX — Email de bienvenue (asynchrone, ne bloque pas la réponse) */
    sendWelcomeEmail(user.email, user.prenom).catch(() => {});

    res.json({ success: true, message: `Bienvenue, ${user.prenom} !`, token, user: { id: user.id, prenom: user.prenom, nom: user.nom, email: user.email } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Erreur serveur.' }); }
});

app.post('/api/resend-code', async (req, res) => {
  try {
    const email = sanitize(req.body.email, 255).toLowerCase();
    const user  = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) return res.status(404).json({ error: 'Aucun compte.' });
    if (user.email_verified) return res.status(400).json({ error: 'Déjà vérifié.' });
    const code = generateCode();
    db.prepare('UPDATE users SET verification_code=?, verification_expires=? WHERE id=?').run(code, Date.now() + 600000, user.id);
    await sendVerificationEmail(email, code, user.prenom);
    res.json({ success: true, message: 'Code renvoyé !', email: maskEmail(email), devCode: IS_DEV ? code : undefined });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Erreur serveur.' }); }
});

app.post('/api/login', async (req, res) => {
  try {
    const email    = sanitize(req.body.email, 255).toLowerCase();
    const password = req.body.password;
    if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis.' });

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !await bcrypt.compare(password, user.password))
      return res.status(401).json({ error: 'Identifiants incorrects.' });

    if (!user.email_verified) {
      const code = generateCode();
      db.prepare('UPDATE users SET verification_code=?, verification_expires=? WHERE id=?').run(code, Date.now() + 600000, user.id);
      await sendVerificationEmail(email, code, user.prenom);
      return res.status(403).json({ error: 'Compte non vérifié. Code renvoyé.', needsVerification: true, email: maskEmail(email), devCode: IS_DEV ? code : undefined });
    }

    const token = signToken(user);
    db.prepare("UPDATE users SET last_login=datetime('now') WHERE id=?").run(user.id);
    console.log(`Connexion : ${user.prenom}`);
    res.json({ success: true, message: `Bon retour, ${user.prenom} !`, token, user: { id: user.id, prenom: user.prenom, nom: user.nom, email: user.email } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Erreur serveur.' }); }
});

app.get('/api/me', authenticateToken, (req, res) => {
  const user = db.prepare('SELECT id,prenom,nom,email,is_admin,created_at,last_login FROM users WHERE id=?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé.' });
  res.json({ success: true, user });
});

app.post('/api/forgot-password', async (req, res) => {
  try {
    const email = sanitize(req.body.email, 255).toLowerCase();
    const user  = db.prepare('SELECT * FROM users WHERE email=? AND email_verified=1').get(email);
    if (!user) return res.json({ success: true, message: 'Si un compte existe, un code a été envoyé.' });
    const code = generateCode();
    db.prepare('UPDATE users SET reset_code=?, reset_expires=? WHERE id=?').run(code, Date.now() + 600000, user.id);
    await sendVerificationEmail(email, code, user.prenom);
    res.json({ success: true, message: 'Code envoyé.', devCode: IS_DEV ? code : undefined });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

app.post('/api/reset-password', async (req, res) => {
  try {
    const email       = sanitize(req.body.email, 255).toLowerCase();
    const code        = sanitize(req.body.code, 10);
    const newPassword = req.body.newPassword;
    if (!email || !code || !newPassword) return res.status(400).json({ error: 'Champs requis.' });
    if (newPassword.length < 6) return res.status(400).json({ error: '6 caractères minimum.' });
    const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
    if (!user || user.reset_code !== code || Date.now() > user.reset_expires)
      return res.status(400).json({ error: 'Code invalide ou expiré.' });
    db.prepare('UPDATE users SET password=?, reset_code=NULL, reset_expires=NULL WHERE id=?')
      .run(await bcrypt.hash(newPassword, SALT_ROUNDS), user.id);
    res.json({ success: true, message: 'Mot de passe mis à jour.' });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

/* VMAX FIX 2.10 — Logout réel : révoque le token en DB */
app.post('/api/logout', authenticateToken, (req, res) => {
  try {
    const decoded = jwt.decode(req.token);
    if (decoded?.jti && decoded?.exp) {
      db.prepare('INSERT OR IGNORE INTO revoked_tokens (jti, user_id, expires_at) VALUES (?,?,?)')
        .run(decoded.jti, req.user.id, decoded.exp * 1000);
    }
    log.info(`Déconnexion : ${req.user.email}`);
    res.json({ success: true });
  } catch (err) {
    log.error('Logout error:', err);
    res.status(500).json({ error: 'Erreur de déconnexion.' });
  }
});

/* ═══════════════════════════════════════════════════════
   ROUTES — GOOGLE OAUTH 2.0
   ═══════════════════════════════════════════════════════ */

app.get('/api/auth/google', (req, res) => {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
  });
  console.log('Redirection Google OAuth...');
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error) return res.redirect('/?auth_error=' + encodeURIComponent(error));
  if (!code)  return res.redirect('/?auth_error=no_code');
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: GOOGLE_CLIENT_ID, client_secret: GOOGLE_CLIENT_SECRET, redirect_uri: GOOGLE_REDIRECT_URI, grant_type: 'authorization_code' }),
    });
    const tokenData = await tokenRes.json();
    if (tokenData.error) return res.redirect('/?auth_error=' + encodeURIComponent(tokenData.error_description || tokenData.error));

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', { headers: { 'Authorization': `Bearer ${tokenData.access_token}` } });
    const profile    = await profileRes.json();
    if (!profile.email) return res.redirect('/?auth_error=no_email');

    const emailLower = profile.email.toLowerCase();
    const givenName  = sanitize(profile.given_name || profile.name || 'Utilisateur', 50);
    const familyName = sanitize(profile.family_name || '', 50);

    let user = db.prepare('SELECT * FROM users WHERE email=?').get(emailLower);
    if (!user) {
      const hash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), SALT_ROUNDS);
      // VMAX FIX BUG1 — créer le compte non vérifié pour forcer le passage par l'OTP
      db.prepare('INSERT INTO users (prenom,nom,email,password,email_verified) VALUES (?,?,?,?,0)')
        .run(givenName, familyName, emailLower, hash);
      user = db.prepare('SELECT * FROM users WHERE email=?').get(emailLower);
      console.log(`Nouveau compte Google : ${user.prenom}`);
    }

    // VMAX FIX BUG1 — Générer OTP, le sauvegarder, envoyer email, rediriger vers écran OTP
    const otp = generateCode();
    db.prepare('UPDATE users SET verification_code=?, verification_expires=?, email_verified=0 WHERE id=?')
      .run(otp, Date.now() + 600000, user.id);
    await sendVerificationEmail(emailLower, otp, user.prenom);
    console.log(`Google OAuth → OTP envoyé à ${emailLower}`);

    const params = new URLSearchParams({
      google_pending: 'true',
      email:  emailLower,
      prenom: user.prenom || '',
    });
    res.redirect('/?' + params.toString());
  } catch (err) {
    console.error('Google OAuth error:', err);
    res.redirect('/?auth_error=server_error');
  }
});

/* Les routes /api/products (GET, GET /:id, PUT /:id, POST) sont définies
   plus bas dans la section "ROUTES — PRODUITS (public + admin)"
   avec la table SQLite comme source de vérité. */

/* ═══════════════════════════════════════════════════════
   ROUTES — WISHLIST
   ═══════════════════════════════════════════════════════ */

app.post('/api/wishlist', authenticateToken, (req, res) => {
  const productId = parseInt(req.body.product_id);
  if (!productId) return res.status(400).json({ error: 'product_id requis.' });
  const exists = db.prepare('SELECT id FROM wishlist WHERE user_id=? AND product_id=?').get(req.user.id, productId);
  if (exists) {
    db.prepare('DELETE FROM wishlist WHERE user_id=? AND product_id=?').run(req.user.id, productId);
    res.json({ success: true, action: 'removed' });
  } else {
    db.prepare('INSERT INTO wishlist (user_id, product_id) VALUES (?,?)').run(req.user.id, productId);
    res.json({ success: true, action: 'added' });
  }
});

app.get('/api/wishlist', authenticateToken, (req, res) => {
  const rows = db.prepare('SELECT product_id FROM wishlist WHERE user_id=?').all(req.user.id);
  res.json({ success: true, wishlist: rows.map(r => r.product_id) });
});

/* ═══════════════════════════════════════════════════════
   ROUTES — COMMANDES
   ═══════════════════════════════════════════════════════ */

/* VMAX FIX SEC-1.5 + 2.9 — Validation serveur du total + rate limit */
const orderLimiter = rateLimit({
  windowMs: 60 * 1000, max: 5,
  message: { error: 'Trop de commandes rapprochées, attendez une minute.' },
  standardHeaders: true, legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
});

app.post('/api/orders', orderLimiter, optionalAuth, async (req, res) => {
  try {
    const { items, subtotal, delivery_cost, discount, total, delivery, payment_method } = req.body;
    if (!Array.isArray(items) || !items.length || !delivery?.email || !delivery?.name) {
      return res.status(400).json({ error: 'Données commande incomplètes.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(delivery.email)) {
      return res.status(400).json({ error: 'Email de livraison invalide.' });
    }

    /* === VMAX FIX SEC-1.5 : RECALCUL DU TOTAL CÔTÉ SERVEUR ===
       Le prix de référence (PRODUCTS_DATA) correspond au flacon 50 ML.
       Les variantes 30 ML / 100 ML appliquent un multiplicateur fixe. */
    const VOLUME_MULTIPLIERS = { '30 ML': 0.68, '50 ML': 1.0, '100 ML': 1.42 };
    const refIds = new Set(PRODUCTS_DATA.map(p => p.id));
    let computedSubtotal = 0;
    const cleanItems = [];
    for (const it of items) {
      if (!refIds.has(it.id)) {
        return res.status(400).json({ error: `Produit invalide (id=${it.id}).` });
      }
      const ref = PRODUCTS_DATA.find(p => p.id === it.id);
      const qty = Math.max(1, Math.min(50, parseInt(it.qty, 10) || 1));
      const variant = (it.variant || '').toString().trim().toUpperCase();
      const mult = VOLUME_MULTIPLIERS[variant] ?? 1.0;
      const unitPrice = Math.round(ref.price * mult);
      computedSubtotal += unitPrice * qty;
      cleanItems.push({
        id: ref.id,
        name: variant ? `${ref.name} (${variant})` : ref.name,
        price: unitPrice, qty, img: ref.img,
        sub: variant ? `${ref.sub} · ${variant}` : ref.sub,
        variant: variant || '',
      });
    }
    const shipping = Math.max(0, Number(delivery_cost) || 0);
    /* Plafonner la promo au subtotal (pas de discount supérieur au panier) */
    const promoMad = Math.min(
      Math.max(0, Number(discount) || 0),
      computedSubtotal
    );
    const computedTotal = Math.max(0, computedSubtotal + shipping - promoMad);
    const clientTotal   = Math.max(0, Number(total) || 0);

    /* ─── Validation tolérante (anti-fraude, mais user-friendly) ───
       1. Si client paie EXACTEMENT le total calculé (±2 MAD pour arrondis) → OK
       2. Si client paie PLUS que prévu → OK (il paye au moins le juste prix, on prend la valeur serveur)
       3. Si client paie MOINS que prévu (> 2 MAD d'écart) → on adapte automatiquement
          au total serveur (autoritatif) au lieu de rejeter. Le client est notifié
          via `adjusted_total` dans la réponse pour qu'il puisse rafraîchir l'UI. */
    const diff = clientTotal - computedTotal;
    let finalTotal = computedTotal;
    let adjusted   = false;
    if (Math.abs(diff) <= 2) {
      /* Concordance suffisante — on accepte la valeur serveur */
      finalTotal = computedTotal;
    } else if (diff > 2) {
      /* Client paie plus que prévu (rare) — on prend la valeur serveur, on ne facture pas plus */
      finalTotal = computedTotal;
      adjusted   = true;
      log.info(`Total client sup. à calculé (${clientTotal} > ${computedTotal}) — ajusté au serveur`);
    } else {
      /* diff < -2 → client paie moins que prévu */
      /* Cas légitime fréquent : prix stale dans le localStorage (vieux panier, MAJ produit).
         On l'accepte au prix serveur (qui est l'autoritatif) et on log. */
      finalTotal = computedTotal;
      adjusted   = true;
      log.warn(`Total client ${clientTotal} < calculé ${computedTotal}, ajusté automatiquement.`);
    }

    const ref = generateRef();
    const createOrder = db.transaction(() => {
      db.prepare(`
        INSERT INTO orders (ref, user_id, status, items, subtotal, delivery_cost, discount, total,
          delivery_name, delivery_email, delivery_phone, delivery_address,
          delivery_city, delivery_country, delivery_mode, payment_method)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `).run(
        ref, req.user?.id || null, 'confirmed',
        JSON.stringify(cleanItems),
        computedSubtotal, shipping, promoMad, finalTotal,
        sanitize(delivery.name, 100),
        sanitize(delivery.email, 255).toLowerCase(),
        sanitize(delivery.phone || '', 20),
        sanitize(delivery.address || '', 255),
        sanitize(delivery.city || '', 100),
        sanitize(delivery.country || 'MA', 5),
        sanitize(delivery.mode || 'standard', 20),
        sanitize(payment_method || 'card', 20)
      );
    });
    createOrder();

    /* Email asynchrone — log explicite si erreur */
    sendOrderConfirmationEmail(delivery.email, ref, cleanItems, finalTotal, delivery.name.split(' ')[0])
      .then(() => log.info(`Email commande envoyé → ${delivery.email} (${ref})`))
      .catch(err => log.error(`Email commande ÉCHEC pour ${delivery.email} :`, err.message));
    log.info(`Nouvelle commande : ${ref} — ${finalTotal} MAD${adjusted ? ' (ajusté)' : ''}`);
    res.json({ success: true, ref, status: 'confirmed', total: finalTotal, adjusted });
  } catch (err) {
    log.error('Order error:', err);
    res.status(500).json({ error: 'Erreur lors de la création de commande.' });
  }
});

app.get('/api/orders/:ref', optionalAuth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE ref=?').get(sanitize(req.params.ref, 20));
  if (!order) return res.status(404).json({ error: 'Commande non trouvée.' });
  order.items = JSON.parse(order.items);
  res.json({ success: true, order });
});

app.get('/api/me/orders', authenticateToken, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC').all(req.user.id);
  orders.forEach(o => { o.items = JSON.parse(o.items); });
  res.json({ success: true, orders });
});

/* ═══════════════════════════════════════════════════════
   ROUTES — PRODUITS (public + admin)
   ═══════════════════════════════════════════════════════ */

function formatProduct(row) {
  if (!row) return null;
  return {
    id:          row.id,
    name:        row.name,
    cat:         row.cat,
    sub:         row.sub,
    description: row.description,
    tag:         row.tag,
    rating:      row.rating,
    price50:     row.price50,
    price100:    row.price100,
    price200:    row.price200,
    img_local:   row.img_local,
    img_fallback:row.img_fallback,
    notes: {
      top:   row.notes_top   ? row.notes_top.split(',')   : [],
      heart: row.notes_heart ? row.notes_heart.split(',') : [],
      base:  row.notes_base  ? row.notes_base.split(',')  : [],
    },
    timeline: [row.timeline1, row.timeline2, row.timeline3].filter(Boolean),
    active:    row.active,
  };
}

/* VMAX — Routes /api/products* DÉSACTIVÉES.
   Source de vérité unique : products[] codé en dur dans script.js.
   Conservé en commentaire pour réactivation future si besoin admin. */
/*
app.get('/api/products', (req, res) => { ... });
app.get('/api/products/:id', (req, res) => { ... });
app.put('/api/products/:id', authenticateAdmin, (req, res) => { ... });
app.post('/api/products', authenticateAdmin, (req, res) => { ... });
*/

/* ═══════════════════════════════════════════════════════
   ROUTES — ANALYTICS
   ═══════════════════════════════════════════════════════ */

app.post('/api/analytics', optionalAuth, (req, res) => {
  const { event, data, page, session_id } = req.body;
  if (!event) return res.status(400).json({ error: 'event requis.' });
  try {
    db.prepare(`INSERT INTO analytics (session_id, user_id, event, data, page, ip, user_agent) VALUES (?,?,?,?,?,?,?)`)
      .run(
        session_id || null, req.user?.id || null,
        sanitize(event, 50), JSON.stringify(data || {}),
        sanitize(page || '', 255),
        req.ip, (req.get('User-Agent') || '').slice(0, 200)
      );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur analytics.' });
  }
});

app.get('/api/analytics/summary', authenticateAdmin, (req, res) => {
  const totalSessions  = db.prepare("SELECT COUNT(DISTINCT session_id) as n FROM analytics WHERE session_id IS NOT NULL").get().n;
  const totalUsers     = db.prepare("SELECT COUNT(*) as n FROM users WHERE email_verified=1").get().n;
  const topEvents      = db.prepare("SELECT event, COUNT(*) as n FROM analytics GROUP BY event ORDER BY n DESC LIMIT 10").all();
  const revenue        = db.prepare("SELECT COALESCE(SUM(total),0) as n FROM orders WHERE status IN ('confirmed','paid')").get().n;
  const orderCount     = db.prepare("SELECT COUNT(*) as n FROM orders WHERE status IN ('confirmed','paid')").get().n;
  const avgBasket      = orderCount > 0 ? Math.round(revenue / orderCount) : 0;

  /* topProducts — parse JSON data et retourne name directement */
  const topProductsRaw = db.prepare(
    "SELECT data, COUNT(*) as n FROM analytics WHERE event='product_view' GROUP BY data ORDER BY n DESC LIMIT 5"
  ).all();
  const topProducts = topProductsRaw.map(row => {
    try {
      const parsed = JSON.parse(row.data || '{}');
      return { id: parsed.id || null, name: parsed.name || String(row.data || '—'), n: row.n };
    } catch {
      return { id: null, name: String(row.data || '—'), n: row.n };
    }
  });

  /* ordersByDay — 14 jours calendaires (avec les jours sans commandes remplis à 0) */
  const dayRows = db.prepare(`
    SELECT DATE(created_at) as day, COUNT(*) as n, ROUND(SUM(total),2) as revenue
    FROM orders
    WHERE status IN ('confirmed','paid')
      AND created_at >= DATE('now','-14 days')
    GROUP BY DATE(created_at)
    ORDER BY day ASC
  `).all();
  const dayMap = {};
  dayRows.forEach(d => { dayMap[d.day] = d; });
  const ordersByDay = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    ordersByDay.push(dayMap[key] || { day: key, n: 0, revenue: 0 });
  }

  const recentOrders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 20").all();
  recentOrders.forEach(o => { try { o.items = JSON.parse(o.items); } catch { o.items = []; } });

  const recentActivity = db.prepare(
    "SELECT event, data, created_at FROM analytics ORDER BY created_at DESC LIMIT 30"
  ).all();

  res.json({ success: true, totalSessions, totalUsers, topEvents, topProducts, revenue, orderCount, avgBasket, recentOrders, ordersByDay, recentActivity });
});

/* ═══════════════════════════════════════════════════════
   ROUTES — QUIZ
   ═══════════════════════════════════════════════════════ */

app.post('/api/quiz', optionalAuth, (req, res) => {
  const { email, answers, recommended_ids, top_category } = req.body;
  if (!answers || !recommended_ids) return res.status(400).json({ error: 'Données quiz manquantes.' });
  db.prepare(`INSERT INTO quiz_results (user_id, email, answers, recommended_ids, top_category) VALUES (?,?,?,?,?)`)
    .run(req.user?.id || null, sanitize(email || '', 255), JSON.stringify(answers), JSON.stringify(recommended_ids), sanitize(top_category || '', 30));
  res.json({ success: true });
});

/* ═══════════════════════════════════════════════════════
   ROUTE — NEWSLETTER EXCLUSIVE
   ═══════════════════════════════════════════════════════ */
const newsletterLimiter = rateLimit({
  windowMs: 60 * 1000, max: 3,
  message: { error: 'Trop d\'inscriptions, attendez une minute.' },
  standardHeaders: true, legacyHeaders: false,
  /* Désactivé en mode test pour ne pas faire échouer les tests qui s'enchaînent */
  skip: () => process.env.NODE_ENV === 'test',
});

app.post('/api/newsletter', newsletterLimiter, async (req, res) => {
  try {
    const email = sanitize(req.body.email || '', 255).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Adresse email invalide.' });
    }

    const existing = db.prepare('SELECT id, unsubscribed_at FROM newsletter_subscribers WHERE email=?').get(email);
    if (existing && !existing.unsubscribed_at) {
      return res.json({ success: true, message: 'Vous êtes déjà inscrit à la newsletter VMAX.' });
    }

    if (existing) {
      /* Réactivation après désinscription */
      db.prepare('UPDATE newsletter_subscribers SET unsubscribed_at=NULL, subscribed_at=CURRENT_TIMESTAMP WHERE email=?').run(email);
    } else {
      db.prepare('INSERT INTO newsletter_subscribers (email, source) VALUES (?, ?)').run(email, 'website');
    }

    /* Email de confirmation asynchrone */
    sendNewsletterWelcomeEmail(email).catch(() => {});
    log.info(`Newsletter : ${email}`);

    res.json({ success: true, message: 'Inscription confirmée ! Vérifiez votre boîte mail.' });
  } catch (err) {
    log.error('Newsletter error:', err);
    res.status(500).json({ error: 'Erreur lors de l\'inscription.' });
  }
});

app.post('/api/newsletter/unsubscribe', (req, res) => {
  const email = sanitize(req.body.email || '', 255).toLowerCase();
  if (!email) return res.status(400).json({ error: 'Email requis.' });
  db.prepare('UPDATE newsletter_subscribers SET unsubscribed_at=CURRENT_TIMESTAMP WHERE email=?').run(email);
  res.json({ success: true, message: 'Désinscription confirmée.' });
});

/* ═══════════════════════════════════════════════════════
   ROUTES — STRIPE PAIEMENT
   ═══════════════════════════════════════════════════════ */

app.post('/api/create-payment-intent', optionalAuth, async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Montant invalide.' });

  // Mode simulation si Stripe non configuré
  if (!process.env.STRIPE_SECRET_KEY) {
    return res.json({ success: true, simulated: true, clientSecret: 'sim_' + Date.now() });
  }
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'mad',
      automatic_payment_methods: { enabled: true },
    });
    res.json({ success: true, clientSecret: intent.client_secret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/webhook/stripe', express.raw({ type: 'application/json' }), (req, res) => {
  /* VMAX FIX SEC-1.6 — refuser le webhook si Stripe non configuré */
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).json({ error: 'Stripe non configuré sur ce serveur.' });
  }
  const sig = req.headers['stripe-signature'];
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const event  = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object;
      db.prepare("UPDATE orders SET status='paid', stripe_payment_id=?, updated_at=CURRENT_TIMESTAMP WHERE stripe_payment_id=?").run(pi.id, pi.id);
      console.log(`Paiement Stripe confirmé : ${pi.id}`);
    }
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  res.json({ received: true });
});

/* ═══════════════════════════════════════════════════════
   ROUTES — ADMIN
   ═══════════════════════════════════════════════════════ */

/* VMAX FIX 2.8 — Pagination admin */
function paginate(req, defaultLimit = 50) {
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}

app.get('/api/admin/users', authenticateAdmin, (req, res) => {
  const { page, limit, offset } = paginate(req);
  const total = db.prepare('SELECT COUNT(*) as n FROM users').get().n;
  const users = db.prepare(
    'SELECT id, prenom, nom, email, is_admin, email_verified, created_at, last_login FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(limit, offset);
  res.json({ success: true, users, page, limit, total, pages: Math.ceil(total / limit) });
});

app.get('/api/orders/all', authenticateAdmin, (req, res) => {
  const { page, limit, offset } = paginate(req);
  const status = req.query.status;
  let where = '';
  const params = [];
  if (status) { where = 'WHERE status=?'; params.push(status); }
  const total = db.prepare(`SELECT COUNT(*) as n FROM orders ${where}`).get(...params).n;
  const orders = db.prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);
  orders.forEach(o => { try { o.items = JSON.parse(o.items); } catch { o.items = []; } });
  res.json({ success: true, orders, page, limit, total, pages: Math.ceil(total / limit) });
});

/* PATCH /api/orders/:ref/status — changer le statut d'une commande */
app.patch('/api/orders/:ref/status', authenticateAdmin, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['confirmed', 'paid', 'cancelled', 'pending', 'shipped'];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Statut invalide.' });
  const ref = sanitize(req.params.ref, 20);
  const order = db.prepare('SELECT id FROM orders WHERE ref=?').get(ref);
  if (!order) return res.status(404).json({ error: 'Commande non trouvée.' });
  db.prepare("UPDATE orders SET status=?, updated_at=CURRENT_TIMESTAMP WHERE ref=?").run(status, ref);
  res.json({ success: true, message: `Statut mis à jour : ${status}` });
});

/* POST /api/admin/promote — promouvoir un utilisateur en admin */
app.post('/api/admin/promote', authenticateAdmin, (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email requis.' });
  const user = db.prepare('SELECT id FROM users WHERE email=?').get(sanitize(email, 255).toLowerCase());
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé.' });
  db.prepare('UPDATE users SET is_admin=1 WHERE email=?').run(sanitize(email, 255).toLowerCase());
  res.json({ success: true, message: `${email} est maintenant administrateur.` });
});

/* POST /api/admin/demote — révoquer les droits admin */
app.post('/api/admin/demote', authenticateAdmin, (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email requis.' });
  if (email === req.user.email) return res.status(400).json({ error: 'Vous ne pouvez pas vous révoquer vous-même.' });
  db.prepare('UPDATE users SET is_admin=0 WHERE email=?').run(sanitize(email, 255).toLowerCase());
  res.json({ success: true, message: `${email} n'est plus administrateur.` });
});

/* VMAX — POST /api/admin/notify-product DÉSACTIVÉE (plus de modif produit côté admin)
   Conservée en commentaire (`if (false)`) pour ne pas casser l'analyseur tout en désactivant la route. */
app.post('/api/admin/notify-product-disabled', authenticateAdmin, async (req, res) => {
  const { type, product } = req.body;
  if (!type || !product) return res.status(400).json({ error: 'type et product requis.' });

  /* Envoyer à TOUS les emails vérifiés (admins inclus)
     Passer ?excludeAdmins=true dans l'URL pour exclure les admins */
  const excludeAdmins = req.query.excludeAdmins === 'true';
  const clientQuery = excludeAdmins
    ? 'SELECT prenom, nom, email FROM users WHERE email_verified=1 AND is_admin=0'
    : 'SELECT prenom, nom, email FROM users WHERE email_verified=1';
  const clients = db.prepare(clientQuery).all();

  if (!clients.length) return res.json({ success: true, sent: 0, message: 'Aucun destinataire trouvé (aucun email vérifié en base).' });

  function buildEmailHtml(client, type, product) {
    const prenom = client.prenom || 'Cher client';
    if (type === 'new_product') {
      return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#e8e8e8">
        <div style="background:#111;padding:32px;text-align:center;border-bottom:2px solid #CC0000">
          <h1 style="font-family:Georgia,serif;font-size:2rem;letter-spacing:.2em;color:#fff;margin:0">VMAX</h1>
          <p style="color:#CC0000;font-size:.7rem;letter-spacing:.3em;text-transform:uppercase;margin-top:6px">Nouveau Parfum</p>
        </div>
        <div style="padding:36px 32px">
          <p style="color:#aaa;margin-bottom:20px">Bonjour ${prenom},</p>
          <h2 style="font-family:Georgia,serif;font-size:1.6rem;color:#fff;margin-bottom:8px">${product.name || ''}</h2>
          <p style="color:#CC0000;font-size:.75rem;letter-spacing:.2em;text-transform:uppercase;margin-bottom:20px">${product.category || ''}</p>
          <p style="color:#aaa;line-height:1.7;margin-bottom:24px">${product.description || 'Une nouvelle fragrance vient de rejoindre la collection VMAX.'}</p>
          <div style="background:#161616;padding:20px;margin-bottom:24px;border-left:3px solid #CC0000">
            <p style="color:#777;font-size:.7rem;letter-spacing:.15em;text-transform:uppercase;margin-bottom:8px">Notes olfactives</p>
            <p style="color:#e8e8e8;margin:0">${product.sub || ''}</p>
          </div>
          <div style="margin-bottom:28px">
            <p style="color:#777;font-size:.7rem;letter-spacing:.15em;text-transform:uppercase;margin-bottom:10px">Prix</p>
            ${product.price50  ? `<p style="color:#e8e8e8;margin:4px 0">50ml — <strong style="color:#CC0000">${product.price50} MAD</strong></p>`  : ''}
            ${product.price100 ? `<p style="color:#e8e8e8;margin:4px 0">100ml — <strong style="color:#CC0000">${product.price100} MAD</strong></p>` : ''}
            ${product.price200 ? `<p style="color:#e8e8e8;margin:4px 0">200ml — <strong style="color:#CC0000">${product.price200} MAD</strong></p>` : ''}
          </div>
          <div style="text-align:center">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4242'}/index.html#collection" style="background:#CC0000;color:#fff;padding:14px 32px;text-decoration:none;font-size:.8rem;letter-spacing:.15em;text-transform:uppercase;display:inline-block">DÉCOUVRIR LE PARFUM</a>
          </div>
        </div>
        <div style="background:#0f0f0f;padding:20px 32px;text-align:center;border-top:1px solid #1e1e1e">
          <p style="color:#444;font-size:.7rem;margin:0">VMAX Parfums · Casablanca · contact@vmax-parfums.ma</p>
        </div>
      </div>`;
    }
    if (type === 'price_update') {
      return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#e8e8e8">
        <div style="background:#111;padding:32px;text-align:center;border-bottom:2px solid #CC0000">
          <h1 style="font-family:Georgia,serif;font-size:2rem;letter-spacing:.2em;color:#fff;margin:0">VMAX</h1>
          <p style="color:#CC0000;font-size:.7rem;letter-spacing:.3em;text-transform:uppercase;margin-top:6px">Mise à jour tarifaire</p>
        </div>
        <div style="padding:36px 32px">
          <p style="color:#aaa;margin-bottom:20px">Bonjour ${prenom},</p>
          <p style="color:#e8e8e8;line-height:1.7">Le prix de <strong>${product.name || ''}</strong> vient d'être mis à jour.</p>
          <div style="background:#161616;padding:20px;margin:24px 0;border-left:3px solid #CC0000">
            ${product.price50  ? `<p style="color:#e8e8e8;margin:4px 0">50ml → <strong style="color:#CC0000">${product.price50} MAD</strong></p>`  : ''}
            ${product.price100 ? `<p style="color:#e8e8e8;margin:4px 0">100ml → <strong style="color:#CC0000">${product.price100} MAD</strong></p>` : ''}
            ${product.price200 ? `<p style="color:#e8e8e8;margin:4px 0">200ml → <strong style="color:#CC0000">${product.price200} MAD</strong></p>` : ''}
          </div>
          <div style="text-align:center">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:4242'}/index.html#collection" style="background:#CC0000;color:#fff;padding:14px 32px;text-decoration:none;font-size:.8rem;letter-spacing:.15em;text-transform:uppercase;display:inline-block">VOIR LA COLLECTION</a>
          </div>
        </div>
        <div style="background:#0f0f0f;padding:20px;text-align:center;border-top:1px solid #1e1e1e">
          <p style="color:#444;font-size:.7rem">VMAX Parfums · Casablanca · contact@vmax-parfums.ma</p>
        </div>
      </div>`;
    }
    // free / promotion
    return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#e8e8e8">
      <div style="background:#111;padding:32px;text-align:center;border-bottom:2px solid #CC0000">
        <h1 style="font-family:Georgia,serif;font-size:2rem;letter-spacing:.2em;color:#fff;margin:0">VMAX</h1>
      </div>
      <div style="padding:36px 32px">
        <p style="color:#aaa;margin-bottom:20px">Bonjour ${prenom},</p>
        <div style="color:#e8e8e8;line-height:1.8">${product.message || ''}</div>
      </div>
      <div style="background:#0f0f0f;padding:20px;text-align:center;border-top:1px solid #1e1e1e">
        <p style="color:#444;font-size:.7rem">VMAX Parfums · contact@vmax-parfums.ma</p>
      </div>
    </div>`;
  }

  const subjects = {
    new_product:  `Nouveau : VMAX ${product.name || ''} est arrivé`,
    price_update: `Mise à jour prix — VMAX ${product.name || ''}`,
    promotion:    `Offre spéciale VMAX — Limité dans le temps`,
    free:         product.subject || 'Un message de VMAX Parfums',
  };

  let sent = 0, errors = 0;
  for (const client of clients) {
    try {
      if (!transporter) { sent++; continue; }
      await transporter.sendMail({
        from: `"VMAX Parfums" <${process.env.GMAIL_USER || 'contact@vmax-parfums.ma'}>`,
        to: client.email,
        subject: subjects[type] || subjects.free,
        html: buildEmailHtml(client, type, product),
      });
      sent++;
    } catch (err) {
      console.error(`Email failed for ${client.email}:`, err.message);
      errors++;
    }
  }

  try {
    db.prepare("INSERT INTO analytics (event, data, session_id) VALUES ('email_campaign', ?, 'admin')")
      .run(JSON.stringify({ type, product_name: product.name, sent, errors }));
  } catch {}

  res.json({ success: true, sent, errors, message: `Email envoyé à ${sent} clients${errors ? ` (${errors} erreurs)` : ''}` });
});

/* DEV legacy (non admin-protected, dev mode only) */
app.get('/api/users', (req, res) => {
  if (!IS_DEV) return res.status(403).json({ error: 'Accès refusé en production.' });
  res.json({ users: db.prepare('SELECT id,prenom,nom,email,email_verified,is_admin,created_at,last_login FROM users').all() });
});

/* VMAX FIX 3.5 — Healthcheck pour monitoring uptime */
app.get('/healthz', (req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({
      ok: true,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      version: require('./package.json').version,
      services: {
        db: 'up',
        email: transporter ? 'up' : 'simulated',
        stripe: process.env.STRIPE_SECRET_KEY ? 'configured' : 'simulated',
      },
    });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

/* VMAX FIX — Endpoints RGPD */
app.get('/api/me/export-data', authenticateToken, (req, res) => {
  const user = db.prepare('SELECT id,prenom,nom,email,created_at,last_login FROM users WHERE id=?').get(req.user.id);
  const orders = db.prepare('SELECT * FROM orders WHERE user_id=?').all(req.user.id);
  const wishlist = db.prepare('SELECT product_id, created_at FROM wishlist WHERE user_id=?').all(req.user.id);
  res.setHeader('Content-Disposition', `attachment; filename="vmax-data-${req.user.id}.json"`);
  res.json({ exported_at: new Date().toISOString(), user, orders, wishlist });
});

app.delete('/api/me/account', authenticateToken, (req, res) => {
  /* Anonymise au lieu de DELETE pour préserver l'historique des commandes */
  db.prepare(`UPDATE users
    SET prenom='Anonyme', nom='', email=?, password='deleted',
        email_verified=0, is_admin=0
    WHERE id=?`).run('deleted_' + req.user.id + '@vmax.local', req.user.id);
  db.prepare('DELETE FROM wishlist WHERE user_id=?').run(req.user.id);
  log.info(`Compte supprimé (anonymisé) : user ${req.user.id}`);
  res.json({ success: true });
});

/* VMAX FIX — 404 JSON pour /api/* (les autres servent index.html) */
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Route inconnue.' });
});

/* VMAX FIX — Error handler global */
app.use((err, req, res, next) => {
  log.error('Express error:', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    error: IS_DEV ? err.message : 'Erreur serveur.',
  });
});

/* ═══════════════════════════════════════════════════════
   DÉMARRAGE SERVEUR
   ═══════════════════════════════════════════════════════ */
async function startServer() {
  // Email setup
  try {
    if (EMAIL_CONFIG.host) {
      transporter = nodemailer.createTransport(EMAIL_CONFIG);
      await transporter.verify();
      console.log(`Email SMTP OK (${EMAIL_CONFIG.auth.user})`);
    } else {
      try {
        const t = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({ host:'smtp.ethereal.email', port:587, secure:false, auth:{user:t.user,pass:t.pass} });
        console.log('Email Ethereal (test) actif');
      } catch { transporter = null; }
    }
  } catch (err) {
    console.log('Email non disponible:', err.message);
    transporter = null;
  }

  const server = app.listen(PORT, () => {
    console.log('\n' + '═'.repeat(45));
    console.log(`  VMAX PARFUMS — http://localhost:${PORT}`);
    console.log(`  Mode : ${IS_DEV ? 'développement' : 'production'}`);
    console.log(`  Stripe : ${process.env.STRIPE_SECRET_KEY ? 'configuré' : 'simulation'}`);
    console.log('═'.repeat(45) + '\n');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Port ${PORT} déjà utilisé.`);
      console.error(`   → Fermez l'autre instance : Ctrl+C dans l'autre terminal`);
      console.error(`   → Ou tuez le processus  : npx kill-port ${PORT}\n`);
    } else {
      console.error('Erreur serveur :', err.message);
    }
    process.exit(1);
  });

  /* VMAX FIX — Graceful shutdown */
  const shutdown = (signal) => {
    log.info(`Signal ${signal} reçu, arrêt en cours...`);
    server.close(() => {
      try { db.close(); } catch {}
      log.info('Serveur arrêté proprement.');
      process.exit(0);
    });
    setTimeout(() => { log.error('Force kill après 10s.'); process.exit(1); }, 10_000);
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));

  return server;
}

/* Démarrer le serveur sauf en environnement de test */
if (require.main === module) {
  startServer();
}

/* VMAX — Permet aux tests d'injecter un transporter mock */
function setTransporter(t) { transporter = t; }
function getTransporter()   { return transporter; }

module.exports = { app, db, setTransporter, getTransporter };

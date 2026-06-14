/**
 * VMAX — Tests STATIQUES de la section CLUB VMAX (v3)
 *
 * Vérifie :
 *   1) Design unique de la carte (front + back)
 *   2) Animations scroll-triggered via IntersectionObserver
 *   3) Effet titre split-letters + glow VMAX
 */
const fs   = require('fs');
const path = require('path');

const html  = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'),  'utf8');
const css   = fs.readFileSync(path.join(__dirname, '..', '..', 'styles.css'),  'utf8');
const js    = fs.readFileSync(path.join(__dirname, '..', '..', 'script.js'),   'utf8');

const has    = (txt, re) => expect(txt).toMatch(re);
const hasNot = (txt, re) => expect(txt).not.toMatch(re);

/* ════════════════════════════════════════════════════════════════
   1) DESIGN UNIQUE DE LA CARTE
   ════════════════════════════════════════════════════════════════ */
describe('🎴 1) Carte fidélité — Design unique (front + back)', () => {
  /* ─── HTML structure ─── */
  test('1.1 — RECTO : structure complète (head, center, bottom)', () => {
    has(html, /class="card-front-head"/);
    has(html, /class="card-front-center"/);
    has(html, /class="card-front-bottom"/);
  });

  test('1.2 — RECTO : chip avec 4 lignes (2 ::pseudo + 2 <i>) + emblème VMAX (chevron)', () => {
    has(html, /<div class="card-chip"[^>]*>[\s\S]*?<i><\/i>[\s\S]*?<i><\/i>/);
    has(html, /<div class="card-front-emblem"/);
    hasNot(html, /<div class="card-holo"/);    // ancien cercle coloré retiré
  });

  test('1.3 — RECTO : numéro en 4 groupes dont le dernier "VMAX" en rouge', () => {
    has(html, /<span class="card-number-group">7742<\/span>/);
    has(html, /<span class="card-number-group">8821<\/span>/);
    has(html, /<span class="card-number-group">9354<\/span>/);
    has(html, /<span class="card-number-group brand">VMAX<\/span>/);
  });

  test('1.4 — RECTO : titulaire + date de membre', () => {
    has(html, /class="card-name-label">Titulaire/);
    has(html, /class="card-date-label">Membre depuis/);
    has(html, /class="card-date">01 \/ 26/);
  });

  test('1.5 — RECTO : type avec sous-ligne "2026 · PLATINE"', () => {
    has(html, /class="card-type">MEMBRE PRIVILÈGE/);
    has(html, /class="card-type-year">2026 · PLATINE/);
  });

  test('1.6 — VERSO v3 : bande magnétique + tier privilège', () => {
    has(html, /<div class="card-back-magnetic"/);
    has(html, /<span class="card-back-tier-label">PROGRAMME PRIVILÈGE/);
    has(html, /<span class="card-back-tier-name">TIER PLATINE · ACTIF DEPUIS 2026/);
  });

  test('1.7 — VERSO v3 : stats Points / Validité / ID Membre', () => {
    has(html, /<span class="card-stat-label">Points<\/span>/);
    has(html, /<span class="card-stat-value">2 847<\/span>/);
    has(html, /<span class="card-stat-label">Validité<\/span>/);
    has(html, /<span class="card-stat-value">12 \/ 28<\/span>/);
    has(html, /<span class="card-stat-label">ID Membre<\/span>/);
    has(html, /<span class="card-stat-value mono">7742<\/span>/);
  });

  test('1.8 — VERSO v3 : citation + code-barres + brand footer', () => {
    has(html, /<blockquote class="card-back-quote">[\s\S]*?La rareté est ce qui rend une fragrance précieuse/);
    has(html, /<div class="card-back-barcode"/);
    has(html, /<div class="card-back-brand">VMAX <span>PARFUMS<\/span>/);
    has(html, /<div class="card-back-cities">Casablanca · Paris · Dubai<\/div>/);
  });

  test('1.8b — VERSO v3 : anciens éléments retirés (sig, sig-cvc, QR, perks, serial)', () => {
    hasNot(html, /class="card-back-sig"/);
    hasNot(html, /class="card-back-sig-cvc"/);
    hasNot(html, /class="card-back-qr"/);
    hasNot(html, /class="card-back-pill"/);
    hasNot(html, /class="card-back-serial"/);
  });

  /* ─── CSS unique ─── */
  test('1.9 — CSS : pattern de fond signature (lignes diagonales)', () => {
    has(css, /repeating-linear-gradient\(\s*135deg/);
  });

  test('1.10 — CSS : VMAX géant en filigrane via ::after', () => {
    has(css, /\.card-front::after[\s\S]*?content: 'VMAX'/);
  });

  test('1.11 — CSS : chip dorée avec gradient complexe + shadows multiples', () => {
    has(css, /linear-gradient\(135deg, #ead07a/);
    has(css, /\.card-chip[\s\S]*?inset 0 0 8px rgba\(0,0,0,/);
  });

  test('1.12 — CSS : emblème VMAX (chevron rouge) — pas de conic-gradient', () => {
    has(css, /\.card-front-emblem/);
    hasNot(css, /\.card-holo/);
    hasNot(css, /@keyframes holoShift/);
  });

  test('1.13 — CSS : code-barres CSS avec spans flex variables', () => {
    has(css, /\.card-back-barcode[\s\S]*?display: flex/);
    has(css, /\.card-back-barcode span:nth-child\(2n\)/);
  });

  test('1.14 — CSS : bloc statistiques avec border-left rouge', () => {
    has(css, /\.card-back-stats[\s\S]*?border-left: 2px solid var\(--red\)/);
  });

  test('1.15 — Aspect ratio cohérent carte bancaire (1.586)', () => {
    has(css, /aspect-ratio: 1\.586/);
  });
});

/* ════════════════════════════════════════════════════════════════
   2) ANIMATIONS SCROLL-TRIGGERED
   ════════════════════════════════════════════════════════════════ */
describe('🎬 2) Animations scroll (IntersectionObserver)', () => {
  test('2.1 — initClubAnimations() définie dans script.js', () => {
    has(js, /function initClubAnimations/);
  });

  test('2.2 — IntersectionObserver utilisé', () => {
    has(js, /new IntersectionObserver/);
    has(js, /threshold: 0\.25/);
  });

  test('2.3 — initClubAnimations() appelée dans DOMContentLoaded', () => {
    has(js, /initClubAnimations\(\);/);
  });

  test('2.4 — Fallback si IntersectionObserver absent', () => {
    has(js, /if \(!\(\s*['"]IntersectionObserver['"] in window/);
  });

  test('2.5 — La classe .go déclenche les animations CSS', () => {
    has(css, /\.club-title-split\.go/);
    has(css, /\.club-title-vmax\.go/);
    has(css, /\.club-intro\.go/);
    has(css, /\.perk\.go/);
    has(css, /\.loyalty-card\.go/);
  });

  test('2.6 — Carte 3D : entrée scale + translateY au reveal', () => {
    has(css, /\.loyalty-card[\s\S]*?transform: translateY\(40px\) scale\(\.92\)/);
    has(css, /\.loyalty-card\.go[\s\S]*?transform: translateY\(0\) scale\(1\)/);
  });

  test('2.7 — Perks : animation cascade avec délais staggered', () => {
    has(css, /\.perk\.go:nth-child\(1\) \{ animation-delay:/);
    has(css, /\.perk\.go:nth-child\(2\) \{ animation-delay:/);
    has(css, /\.perk\.go:nth-child\(3\) \{ animation-delay:/);
    has(css, /\.perk\.go:nth-child\(4\) \{ animation-delay:/);
  });

  test('2.8 — Flip 360° démarre après reveal (delay 1.8s)', () => {
    has(css, /\.loyalty-card\.go \.card-flip[\s\S]*?animation: cardSpin/);
    has(css, /animation: cardSpin 14s linear 1\.8s infinite/);
  });

  test('2.9 — Respect prefers-reduced-motion', () => {
    has(css, /@media \(prefers-reduced-motion: reduce\)/);
  });
});

/* ════════════════════════════════════════════════════════════════
   3) EFFET SUR LE TITRE
   ════════════════════════════════════════════════════════════════ */
describe('✨ 3) Effet titre (split lettres + glow VMAX)', () => {
  test('3.1 — HTML : "CLUB" en 4 lettres séparées dans .club-title-split', () => {
    has(html, /<span class="club-title-split"[\s\S]*?<span aria-hidden="true">C<\/span><span aria-hidden="true">L<\/span><span aria-hidden="true">U<\/span><span aria-hidden="true">B<\/span>/);
  });

  test('3.2 — HTML : "VMAX" dans <em class="club-title-vmax">', () => {
    has(html, /<em class="club-title-vmax">VMAX<\/em>/);
  });

  test('3.3 — HTML : aria-label="CLUB" sur le conteneur (a11y)', () => {
    has(html, /<span class="club-title-split" aria-label="CLUB"/);
  });

  test('3.4 — CSS : animation clubLetterDrop avec rotateX (tombée 3D)', () => {
    has(css, /@keyframes clubLetterDrop/);
    has(css, /rotateX\(-90deg\)/);
  });

  test('3.5 — CSS : staggered animation-delay sur les 4 lettres', () => {
    has(css, /\.club-title-split\.go > span:nth-child\(1\) \{ animation-delay:\s+0ms/);
    has(css, /\.club-title-split\.go > span:nth-child\(2\) \{ animation-delay:\s+70ms/);
    has(css, /\.club-title-split\.go > span:nth-child\(3\) \{ animation-delay:\s+140ms/);
    has(css, /\.club-title-split\.go > span:nth-child\(4\) \{ animation-delay:\s+210ms/);
  });

  test('3.6 — CSS : VMAX glisse de droite (translateX)', () => {
    has(css, /\.club-title-vmax[\s\S]*?translateX\(40px\)/);
    has(css, /@keyframes clubVmaxSlide/);
  });

  test('3.7 — CSS : glow rouge pulsant sur VMAX (infinite)', () => {
    has(css, /@keyframes clubVmaxGlow/);
    has(css, /\.club-title-vmax\.go[\s\S]*?clubVmaxGlow/);
    has(css, /text-shadow: 0 0 24px rgba\(204,0,0,/);
  });

  test('3.8 — CSS : underline rouge animée sous le titre', () => {
    has(css, /@keyframes clubUnderline/);
    has(css, /\.club-left \.section-title\.go::after/);
  });
});

/* ════════════════════════════════════════════════════════════════
   4) RÉGRESSIONS — Anciennes structures retirées
   ════════════════════════════════════════════════════════════════ */
describe('🧹 4) Nettoyage des anciennes versions', () => {
  test('4.1 — Ancien design carte (.card-back-content) retiré', () => {
    hasNot(html, /class="card-back-content"/);
  });

  test('4.2 — Ancien titre "<h2>CLUB<br><em>VMAX</em></h2>" remplacé', () => {
    hasNot(html, /class="section-title">CLUB<br><em>VMAX<\/em>/);
  });

  test('4.3 — Ancien numéro de carte "•••• •••• •••• 7742" retiré', () => {
    hasNot(html, /•••• •••• •••• 7742/);
  });
});

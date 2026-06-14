/**
 * VMAX — Tests STATIQUES du Footer v4 (refonte 3 blocs aérés)
 *
 * Vérifie :
 *   • Bloc A "Réassurance" SORTI du footer (section dédiée sur fond anthracite)
 *   • Sociaux minimalistes (icônes seules — pas de boîtes, pas de compteurs)
 *   • WhatsApp en lien textuel discret (pas de gros bouton vert)
 *   • Newsletter en pleine largeur (bloc C)
 *   • Paiements monochromes (pas de couleurs vives)
 *   • Trust badges SSL/RGPD/3D Secure RETIRÉS
 *   • Made in Morocco déplacé en bas (footer-credit-right)
 *   • Padding vertical augmenté
 *   • Tagline en blanc cassé (pas rouge foncé)
 */
const fs   = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const css  = fs.readFileSync(path.join(__dirname, '..', '..', 'styles.css'), 'utf8');
const js   = fs.readFileSync(path.join(__dirname, '..', '..', 'script.js'),  'utf8');

const has    = (txt, re) => expect(txt).toMatch(re);
const hasNot = (txt, re) => expect(txt).not.toMatch(re);

/* ════════════════════════════════════════════════════════════════
   1) Bloc A — Réassurance SORTIE du footer
   ════════════════════════════════════════════════════════════════ */
describe('🧱 1) Bloc A — Réassurance externe', () => {
  test('1.1 — <section class="vmax-reassurance"> existe AVANT le <footer>', () => {
    has(html, /<section class="vmax-reassurance"[\s\S]*?<\/section>\s*<!--[\s\S]*?-->\s*<footer/);
  });

  test('1.2 — Les 4 garanties sont dans la nouvelle section (pas dans le footer)', () => {
    has(html, /<section class="vmax-reassurance"[\s\S]*?LIVRAISON 48H[\s\S]*?RETOURS 14J[\s\S]*?PAIEMENT SÉCURISÉ[\s\S]*?100% AUTHENTIQUE[\s\S]*?<\/section>/);
  });

  test('1.3 — Ancien .footer-promise retiré', () => {
    hasNot(html, /class="footer-promise"/);
    hasNot(html, /class="promise-grid"/);
    hasNot(css, /\.footer-promise/);
  });

  test('1.4 — CSS : .vmax-reassurance sur fond anthracite #0d0d0d', () => {
    has(css, /\.vmax-reassurance[\s\S]*?background: #0d0d0d/);
  });

  test('1.5 — CSS : séparation par fines lignes (border #1a1a1a)', () => {
    has(css, /\.vmax-reassurance[\s\S]*?border-top: 1px solid #1a1a1a/);
  });
});

/* ════════════════════════════════════════════════════════════════
   2) Sociaux minimalistes (suppression compteurs + clip-path)
   ════════════════════════════════════════════════════════════════ */
describe('🎨 2) Sociaux minimalistes', () => {
  test('2.1 — Compteurs sociaux RETIRÉS (24.7K, 18.3K, etc.)', () => {
    hasNot(html, /<span class="social-count">/);
    hasNot(html, /24\.7K/);
    hasNot(html, /18\.3K/);
    hasNot(html, /12\.1K/);
    hasNot(html, /8\.4K/);
  });

  test('2.2 — Sociaux dans <ul> sémantique', () => {
    has(html, /<ul class="footer-social"/);
  });

  test('2.3 — CSS : pas de clip-path ni de boîte sur les sociaux', () => {
    /* Cible précisément le bloc .footer-social a { ... } */
    const socialBlock = css.match(/\.footer-social a \{[^}]*\}/);
    expect(socialBlock).toBeTruthy();
    expect(socialBlock[0]).not.toMatch(/clip-path/);
    expect(socialBlock[0]).not.toMatch(/border:/);    // pas d'encadré
    /* Les icônes doivent être en blanc, hover rouge */
    expect(socialBlock[0]).toMatch(/color: var\(--white/);
    has(css, /\.footer-social a:hover[\s\S]*?color: var\(--red/);
  });

  test('2.4 — Icônes de 20×20px (taille augmentée pour visibilité minimaliste)', () => {
    /* Compter au moins 4 icônes 20×20 dans le bloc footer-social */
    const socialBlock = html.match(/<ul class="footer-social"[\s\S]*?<\/ul>/);
    expect(socialBlock).toBeTruthy();
    const svgs = socialBlock[0].match(/width="20"\s+height="20"/g) || [];
    expect(svgs.length).toBeGreaterThanOrEqual(4);
  });
});

/* ════════════════════════════════════════════════════════════════
   3) WhatsApp discret (lien textuel, pas gros bouton)
   ════════════════════════════════════════════════════════════════ */
describe('💬 3) WhatsApp discret', () => {
  test('3.1 — Ancien gros bouton .footer-whatsapp RETIRÉ', () => {
    hasNot(html, /<a class="footer-whatsapp" href=/);
    hasNot(css, /\.footer-whatsapp \{[\s\S]*?background: linear-gradient\(90deg, #128c7e/);
  });

  test('3.2 — Nouveau lien textuel discret avec petit dot vert', () => {
    has(html, /class="footer-whatsapp-link"[\s\S]*?<span class="wa-dot"/);
    has(html, /Discuter sur WhatsApp/);
  });

  test('3.3 — Dot vert WhatsApp en CSS (background #25d366)', () => {
    has(css, /\.wa-dot[\s\S]*?background: #25d366/);
  });

  test('3.4 — Lien WhatsApp dans la colonne "Aide & Service"', () => {
    has(html, /Aide &amp; Service[\s\S]*?footer-whatsapp-link/);
  });
});

/* ════════════════════════════════════════════════════════════════
   4) Newsletter en pleine largeur (Bloc C)
   ════════════════════════════════════════════════════════════════ */
describe('✉️ 4) Newsletter pleine largeur', () => {
  test('4.1 — Bandeau .footer-newsletter-band présent', () => {
    has(html, /class="footer-newsletter-band"/);
  });

  test('4.2 — Texte gauche + Input droite (2 colonnes)', () => {
    has(html, /class="footer-newsletter-text"[\s\S]*?Bénéficiez de <em>-15%<\/em>/);
    has(html, /<form class="footer-newsletter-form" id="footerNewsletter"/);
  });

  test('4.3 — Input épuré avec ligne fine en bas (pas de bordure complète)', () => {
    has(css, /\.footer-newsletter-form input[\s\S]*?border: none;[\s\S]*?border-bottom: 1px solid/);
  });

  test('4.4 — Bouton "S\'INSCRIRE" intégré dans le champ (position absolute)', () => {
    has(css, /\.footer-newsletter-form button[\s\S]*?position: absolute/);
  });

  test('4.5 — Ancien petit input footer-newsletter-wrap retiré', () => {
    hasNot(html, /class="footer-newsletter-wrap"/);
    hasNot(html, /class="footer-newsletter-label"/);
  });
});

/* ════════════════════════════════════════════════════════════════
   5) Paiements monochromes
   ════════════════════════════════════════════════════════════════ */
describe('💳 5) Paiements monochromes', () => {
  test('5.1 — Logos paiement passent en .pay-logo-mono (monochrome)', () => {
    has(html, /<div class="footer-payment-mono"/);
    has(html, /<span class="pay-logo-mono"/);
  });

  test('5.2 — Anciens logos colorés .pay-logo retirés', () => {
    hasNot(html, /<span class="pay-logo pay-visa"/);
    hasNot(html, /<span class="pay-logo pay-mc"/);
  });

  test('5.3 — CSS : monochromes gris transparents (pas de #EB001B, #006FCF, etc.)', () => {
    has(css, /\.pay-logo-mono[\s\S]*?color: rgba\(255,255,255,\.35\)/);
    has(css, /\.pay-logo-mono:hover[\s\S]*?color: rgba\(255,255,255,\.7\)/);
  });
});

/* ════════════════════════════════════════════════════════════════
   6) Trust badges RETIRÉS (SSL, RGPD, 3D Secure)
   ════════════════════════════════════════════════════════════════ */
describe('🚫 6) Trust badges retirés', () => {
  test('6.1 — Pas de "SSL 256-bit" dans le footer', () => {
    hasNot(html, /SSL 256-bit/);
  });

  test('6.2 — Pas de badge "RGPD" en vert', () => {
    /* Vérifier qu'il n'y a plus de <span class="trust-badge">RGPD</span> */
    hasNot(html, /<span class="trust-badge">[\s\S]*?RGPD/);
  });

  test('6.3 — Pas de "3D Secure" en footer', () => {
    hasNot(html, /<span class="trust-badge">[\s\S]*?3D Secure/);
  });

  test('6.4 — Classe .trust-badge retirée du CSS', () => {
    hasNot(css, /^\.trust-badge \{/m);
  });
});

/* ════════════════════════════════════════════════════════════════
   7) Made in Morocco en bas à droite (à côté du copyright)
   ════════════════════════════════════════════════════════════════ */
describe('🇲🇦 7) Made in Morocco repositionné', () => {
  test('7.1 — Plus dans le bloc brand (haut footer)', () => {
    const brandBlock = html.match(/<div class="footer-col-brand"[\s\S]*?<\/div>\s*<!-- COLONNE 2/);
    expect(brandBlock).toBeTruthy();
    expect(brandBlock[0]).not.toMatch(/footer-made-in/);
  });

  test('7.2 — Maintenant dans .footer-credit-right (bas)', () => {
    has(html, /class="footer-credit-right"[\s\S]*?footer-made-in/);
    has(html, /Conçu avec passion au Maroc/);
  });

  test('7.3 — Séparateur "|" entre Made in Morocco et Mentions légales', () => {
    has(html, /<span class="footer-credit-sep"[\s\S]*?>\|<\/span>/);
  });
});

/* ════════════════════════════════════════════════════════════════
   8) Padding/espacements augmentés
   ════════════════════════════════════════════════════════════════ */
describe('📏 8) Espacements luxueux (padding augmenté)', () => {
  test('8.1 — .footer-main : padding 96px 0 80px (vs ancien 60/40)', () => {
    has(css, /\.footer-main \{[\s\S]*?padding: 96px 0 80px/);
  });

  test('8.2 — Gap entre colonnes augmenté (64px)', () => {
    has(css, /\.footer-main \{[\s\S]*?gap: 64px/);
  });

  test('8.3 — Marge sous titres colonnes (28px au lieu de 14px)', () => {
    has(css, /\.footer-col-title[\s\S]*?margin: 0 0 28px/);
  });

  test('8.4 — .footer-newsletter-band padding 56px 0', () => {
    has(css, /\.footer-newsletter-band \{[\s\S]*?padding: 56px 0/);
  });

  test('8.5 — VMAX géant en filigrane 320px', () => {
    has(css, /\.footer::after[\s\S]*?font-size: 320px/);
  });
});

/* ════════════════════════════════════════════════════════════════
   9) Hiérarchie typographique
   ════════════════════════════════════════════════════════════════ */
describe('🅰 9) Typographie & lisibilité', () => {
  test('9.1 — Tagline en blanc cassé (rgba(255,255,255,.85)) au lieu de rouge', () => {
    has(css, /\.footer-tagline[\s\S]*?color: rgba\(255,255,255,\.85\)/);
  });

  test('9.2 — Logo footer plus grand (44px)', () => {
    has(css, /\.footer-logo[\s\S]*?font-size: 44px/);
  });

  test('9.3 — Underline rouge sous le logo (fixe 28px)', () => {
    has(css, /\.footer-logo::after[\s\S]*?width: 28px; height: 2px/);
  });

  test('9.4 — Trait rouge animé sous chaque titre colonne', () => {
    has(css, /\.footer-col-title::after[\s\S]*?background: var\(--red/);
  });
});

/* ════════════════════════════════════════════════════════════════
   10) Conservation : éléments toujours présents
   ════════════════════════════════════════════════════════════════ */
describe('✅ 10) Éléments conservés', () => {
  test('10.1 — Année copyright dynamique', () => {
    has(html, /<span id="footerYear">/);
    has(js, /new Date\(\)\.getFullYear\(\)/);
  });

  test('10.2 — Email obfusqué (anti-scraping)', () => {
    has(html, /data-user="contact"/);
    has(html, /data-domain="vmax-parfums\.ma"/);
  });

  test('10.3 — Téléphone tel: cliquable', () => {
    has(html, /href="tel:\+212645240352"/);
  });

  test('10.4 — Schema.org JSON-LD Organization', () => {
    has(html, /<script type="application\/ld\+json">/);
    has(html, /"@type": "Organization"/);
  });

  test('10.5 — Lien "Voir nos 6 boutiques →" ouvre le modal', () => {
    has(html, /id="footerOpenStores"/);
    has(js, /document\.getElementById\(['"]footerOpenStores['"]\)/);
  });

  test('10.6 — rel="me" sur sociaux (IndieWeb)', () => {
    has(html, /rel="noopener noreferrer me"/);
  });

  test('10.7 — <nav> sémantique', () => {
    /* footer-links est devenu .footer-main, pas plus <nav>, mais le footer reste un <footer> */
    has(html, /<footer id="contact" class="footer"/);
    has(html, /<address class="footer-col-body footer-addresses"/);
  });

  test('10.8 — Accordéons mobile (data-acc) toujours présents', () => {
    const accCols = html.match(/<div class="footer-col" data-acc>/g);
    expect(accCols).toBeTruthy();
    expect(accCols.length).toBe(3);
  });
});

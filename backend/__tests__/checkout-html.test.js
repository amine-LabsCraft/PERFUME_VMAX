/**
 * VMAX — Tests STATIQUES de checkout.html
 *
 * Vérifie la présence des fix appliqués lors de l'audit complet :
 *   - 1.1 Pas de fausse confirmation (showConfirmation appelé UNIQUEMENT après succès)
 *   - 1.2 Algorithme de Luhn
 *   - 1.3 Cohérence 14 jours de retour
 *   - 1.4 Seuil livraison gratuite cohérent
 *   - 1.5 Phone validation >= 9 chiffres
 *   - 1.7 Code promo révocable
 *   - 1.9 Pré-remplissage depuis vmaxUser
 *   - 2.1 Bannière urgence livraison
 *   - 2.2 Trust signals (logos cartes)
 *   - 2.3 beforeunload + warn navbar back
 *   - 2.4 Édition quantité depuis le récap
 *   - 2.5 sessionStorage du formulaire
 *   - 2.6 Auto-tab champs carte
 *   - 2.7 Date estimation livraison
 *   - 3.1 Form wrapper
 *   - 3.2 role tablist
 *   - 3.3 aria-required
 *   - 3.4 aria-live totaux
 *   - 3.5 aria-current step
 *   - 4.1 Variables CSS (--red, etc.)
 *   - 4.3 Link styles.css
 *   - 5.1 Pas de onclick inline
 *   - 5.3 Anti double-submit
 *   - 6.1 Tracking analytics
 */
const fs   = require('fs');
const path = require('path');

const html = fs.readFileSync(
  path.join(__dirname, '..', '..', 'checkout.html'),
  'utf8'
);

/* Helpers */
const has  = (re) => expect(html).toMatch(re);
const hasNot = (re) => expect(html).not.toMatch(re);

describe('🔴 N1 — Bugs critiques corrigés', () => {
  test('1.1 — Pas de fausse confirmation si l\'API échoue', () => {
    /* La confirmation n'est appelée que dans le bloc de succès (après !res.ok else) */
    has(/order_failed/);                           // event tracké en cas d'échec
    has(/n['']a PAS été enregistrée|non enregistrée/i); // message à l'utilisateur
    /* Le panier est vidé UNIQUEMENT dans showConfirmation (donc après succès) */
    const showConfMatch = html.match(/function showConfirmation[\s\S]*?(?=function |\(function|$)/);
    expect(showConfMatch).toBeTruthy();
    expect(showConfMatch[0]).toMatch(/localStorage\.removeItem\(['"]vmaxCart['"]\)/);
  });

  test('1.2 — Algorithme de Luhn présent', () => {
    has(/function luhnCheck/);
    has(/sum % 10 === 0/);
  });

  test('1.3 — Retour 14 jours (cohérent CGV)', () => {
    has(/Retours acceptés 14 jours/);
    hasNot(/Retours acceptés 30 jours/);
  });

  test('1.4 — Seuil livraison cohérent (800 MAD)', () => {
    has(/FREE_SHIPPING_THRESHOLD = 800/);
    has(/dès 800 MAD/);
  });

  test('1.5 — Phone validation >= 9 chiffres', () => {
    has(/length < 9/);
  });

  test('1.7 — Code promo révocable (bouton remove)', () => {
    has(/btnRemovePromo/);
    has(/function removePromo/);
    has(/aria-label="Retirer le code promo"/);
  });

  test('1.8 — PayPal et Virement skip card validation', () => {
    has(/selectedPayTab !== ['"]card['"]/);
  });

  test('1.9 — Pré-remplissage depuis vmaxUser', () => {
    has(/function tryPrefillFromUser/);
    has(/localStorage\.getItem\(['"]vmaxUser['"]\)/);
    has(/prefillNotice/);
  });
});

describe('🟠 N2 — UX & conversion', () => {
  test('2.1 — Bannière urgence "X MAD avant livraison gratuite"', () => {
    has(/recap-urgency/);
    has(/urgencyAmount/);
    has(/livraison express offerte/i);
  });

  test('2.2 — Trust signals : logos cartes acceptées', () => {
    has(/card-brand visa/);
    has(/card-brand mc/);
    has(/card-brand amex/);
    has(/card-brand cmi/);
  });

  test('2.3 — beforeunload warning + navbar back confirm', () => {
    has(/beforeunload/);
    has(/quitter|confirm/i);
  });

  test('2.4 — Édition quantité depuis le récap', () => {
    has(/qty-btn/);
    has(/data-action="inc"/);
    has(/data-action="dec"/);
    has(/data-action="remove"/);
    has(/handleQtyAction/);
  });

  test('2.5 — sessionStorage sauvegarde du formulaire', () => {
    has(/STORAGE_FORM_KEY/);
    has(/sessionStorage\.setItem\(STORAGE_FORM_KEY/);
    has(/function restoreForm/);
    has(/function saveForm/);
  });

  test('2.6 — Auto-tab entre champs carte', () => {
    /* cardNum rempli → focus expDate ; expDate rempli → focus CVV ; CVV rempli → focus name */
    has(/cardExp\.focus/);
    has(/getElementById\(['"]cardCvv['"]\)\?\.focus/);
    has(/cardName['"]\)\.focus/);
  });

  test('2.7 — Date estimation livraison', () => {
    has(/function estimateDelivery/);
    has(/co-confirm-eta/);
    has(/data-eta="standard"/);
    has(/data-eta="express"/);
  });

  test('2.9 — Indicateur "Étape validée" + step done', () => {
    has(/classList\.add\(['"]done['"]\)/);
    has(/aria-current="step"/);
  });
});

describe('🟡 N3 — Accessibilité', () => {
  test('3.1 — Wrapper <form> + submit on Enter', () => {
    has(/<form id="checkoutForm"/);
    has(/addEventListener\(['"]submit['"]/);
  });

  test('3.2 — role="tablist" sur les onglets paiement', () => {
    has(/role="tablist"/);
    has(/role="tab"/);
    has(/aria-controls="panel-card"/);
    has(/aria-selected="true"/);
  });

  test('3.3 — aria-required sur inputs obligatoires', () => {
    const count = (html.match(/aria-required="true"/g) || []).length;
    expect(count).toBeGreaterThanOrEqual(8);   // au moins 8 champs requis
  });

  test('3.4 — aria-live sur les totaux', () => {
    has(/aria-live="polite"[^>]*aria-atomic="true"/);
  });

  test('3.5 — aria-current="step" sur l\'étape active', () => {
    has(/aria-current="step"/);
  });

  test('3.6 — Respect prefers-reduced-motion', () => {
    has(/prefers-reduced-motion/);
  });

  test('3.7 — focus-visible custom', () => {
    has(/focus-visible/);
  });

  test('3.8 — skip-link a11y', () => {
    has(/skip-link/);
    has(/Aller au contenu/i);
  });
});

describe('🎨 N4 — Cohérence design', () => {
  test('4.1 — Polices VMAX (var --font-display, Impact, Georgia)', () => {
    has(/var\(--font-display, Impact/);
    has(/font-family: var\(--font-body/);
    hasNot(/font-family: 'Segoe UI'/);     // ancienne valeur retirée
  });

  test('4.2 — Variables CSS de styles.css réutilisées', () => {
    has(/var\(--red,/);
    has(/var\(--bg,/);
    has(/var\(--sur,/);
    has(/var\(--brd,/);
    has(/var\(--white-60,/);
  });

  test('4.3 — Link vers styles.css', () => {
    has(/<link rel="stylesheet" href="styles\.css">/);
  });
});

describe('🔒 N5 — Sécurité & qualité', () => {
  test('5.1 — Aucun onclick inline (CSP-friendly)', () => {
    /* Tolère onclick uniquement dans les commentaires HTML, sinon zéro */
    const noCommentHtml = html.replace(/<!--[\s\S]*?-->/g, '');
    expect(noCommentHtml).not.toMatch(/\sonclick\s*=/);
  });

  test('5.2 — Téléphone normalisé avant envoi', () => {
    has(/function normalizePhone/);
    has(/phoneNorm/);
  });

  test('5.3 — Anti double-submit (state.submitting + btn.disabled)', () => {
    has(/state\.submitting = true/);
    has(/state\.submitting = false/);
    has(/if \(state\.submitting\) return/);
  });

  test('5.6 — beforeunload warning', () => {
    has(/beforeunload/);
    has(/state\.isDirty/);
  });
});

describe('📊 N6 — Analytics tracking', () => {
  test('6.1 — Events tracking sur étapes clés', () => {
    has(/track\(['"]checkout_view['"]/);
    has(/track\(['"]checkout_step_1_completed['"]/);
    has(/track\(['"]payment_method_selected['"]/);
    has(/track\(['"]order_success['"]/);
    has(/track\(['"]order_failed['"]/);
    has(/track\(['"]promo_applied['"]/);
  });
});

describe('⚡ N7 — Performance', () => {
  test('7.1 — Images du récap en lazy loading', () => {
    has(/loading="lazy"/);
  });
});

describe('✅ Bonus — Structure & a11y supplémentaires', () => {
  test('Confirmation enrichie (ETA + RGPD + tracking)', () => {
    has(/co-confirm-eta/);
    has(/RGPD/);
    has(/timeline-step/);
  });

  test('Anti-abuse : panier limité à 50 unités/produit', () => {
    has(/Math\.min\(50,/);
  });

  test('AbortSignal.timeout pour fetch', () => {
    has(/AbortSignal\.timeout/);
  });

  test('Promo code conservé en sessionStorage', () => {
    has(/STORAGE_PROMO_KEY/);
  });
});

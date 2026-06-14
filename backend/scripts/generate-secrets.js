#!/usr/bin/env node
/**
 * VMAX — Générateur de secrets pour .env
 * Usage : node scripts/generate-secrets.js
 */
const crypto = require('crypto');

console.log('\n═════════════════════════════════════════════════════════════');
console.log('  VMAX — Secrets générés (copier dans backend/.env)');
console.log('═════════════════════════════════════════════════════════════\n');

console.log('JWT_SECRET=' + crypto.randomBytes(64).toString('hex'));
console.log('ADMIN_BOOTSTRAP_PASSWORD=' + crypto.randomBytes(18).toString('base64url'));
console.log('STRIPE_WEBHOOK_SECRET=' + 'whsec_' + crypto.randomBytes(32).toString('hex'));

console.log('\n⚠️  Ces secrets ne s\'affichent qu\'une fois. Sauvegardez-les.\n');

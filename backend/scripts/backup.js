#!/usr/bin/env node
/**
 * VMAX — Backup de la base de données SQLite
 * Usage : node scripts/backup.js
 * Conserve 30 jours, supprime les plus vieux.
 *
 * À planifier dans cron / Windows Task Scheduler :
 *   0 3 * * *   cd /path/to/backend && node scripts/backup.js
 */
const fs   = require('fs');
const path = require('path');

const SRC      = path.join(__dirname, '..', 'vmax_users.db');
const BACKUP_D = path.join(__dirname, '..', 'backups');
const KEEP_DAYS = 30;

if (!fs.existsSync(SRC)) {
  console.error('❌ Base de données introuvable :', SRC);
  process.exit(1);
}

fs.mkdirSync(BACKUP_D, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const dest  = path.join(BACKUP_D, `vmax_${stamp}.db`);
fs.copyFileSync(SRC, dest);

const size = (fs.statSync(dest).size / 1024).toFixed(1);
console.log(`✅ Backup créé : ${path.basename(dest)} (${size} KB)`);

/* Purge des backups > KEEP_DAYS jours */
const cutoff = Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000;
let purged = 0;
fs.readdirSync(BACKUP_D)
  .filter(f => f.startsWith('vmax_') && f.endsWith('.db'))
  .forEach(f => {
    const full = path.join(BACKUP_D, f);
    if (fs.statSync(full).mtimeMs < cutoff) {
      fs.unlinkSync(full);
      purged++;
    }
  });
if (purged > 0) console.log(`🧹 ${purged} backups > ${KEEP_DAYS}j supprimés`);

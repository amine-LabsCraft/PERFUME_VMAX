# 🔴 VMAX — Guide d'installation du système d'authentification

## Architecture

```
Vmax_ri7a_2/
├── index.html          ← Frontend (déjà existant)
├── styles.css          ← Styles (déjà existant)  
├── script.js           ← Frontend JS (MIS À JOUR — connecté au backend)
├── checkout.html       ← Page paiement
├── images/             ← Images des parfums
│
└── backend/            ← 🆕 NOUVEAU — Serveur d'authentification
    ├── server.js       ← Serveur Express.js
    ├── package.json    ← Dépendances Node.js
    ├── vmax_users.db   ← BDD SQLite (créée automatiquement)
    └── SETUP.md        ← Ce fichier
```

## Prérequis

- **Node.js** v18+ → [nodejs.org](https://nodejs.org)
- Un terminal (cmd, PowerShell, ou Git Bash)

## Installation rapide (3 étapes)

### 1. Installer les dépendances

```bash
cd C:\Users\amine\OneDrive\Documents\Vmax_ri7a_2\backend
npm install
```

### 2. Lancer le serveur

```bash
node server.js
```

Vous verrez :
```
═══════════════════════════════════════
  🔴 VMAX AUTH SERVER
  🌐 http://localhost:3000
  📡 API : http://localhost:3000/api
═══════════════════════════════════════
```

### 3. Ouvrir le site

Option A (recommandée) : Ouvrir `http://localhost:3000` dans votre navigateur
→ Le serveur sert directement les fichiers HTML.

Option B : Utiliser Live Server (VS Code)
→ Le CORS est configuré pour accepter localhost:5500 et 8080.

---

## Comment ça marche

### Flux d'inscription
```
1. L'utilisateur clique "Créer mon compte"
2. Frontend envoie POST /api/register {prenom, nom, email, password}
3. Backend :
   - Vérifie que l'email n'existe pas déjà
   - Hashe le mot de passe avec bcrypt (12 rounds)
   - Génère un code OTP à 6 chiffres
   - Envoie l'email de vérification (ou affiche en console en mode dev)
   - Retourne le code masqué de l'email
4. Frontend affiche l'écran OTP
5. L'utilisateur entre le code
6. POST /api/verify-email {email, code}
7. Backend valide → génère un JWT → retourne le token
8. Frontend stocke le JWT dans localStorage
9. L'utilisateur est connecté ✅
```

### Flux de connexion
```
1. POST /api/login {email, password}
2. Backend vérifie le mot de passe (bcrypt.compare)
3. Si email non vérifié → renvoie un code OTP automatiquement
4. Si OK → retourne un JWT
5. Frontend stocke le token → connexion réussie
```

### Flux mot de passe oublié
```
1. POST /api/forgot-password {email}
2. Backend envoie un code de réinitialisation
3. POST /api/reset-password {email, code, newPassword}
4. Backend hashe le nouveau mot de passe → met à jour la BDD
```

---

## Configuration Email (3 options)

### Option 1 : Mode développement (par défaut)
Sans aucune configuration, le serveur utilise **Ethereal Email** :
- Les emails sont envoyés à un service de test gratuit
- Les codes sont affichés dans la console du serveur ET dans le toast du navigateur
- Parfait pour tester

### Option 2 : Gmail
Dans `server.js`, modifiez `EMAIL_CONFIG` :
```javascript
const EMAIL_CONFIG = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'votre.email@gmail.com',
    pass: 'xxxx xxxx xxxx xxxx'  // Mot de passe d'application
  }
};
```

Pour obtenir le mot de passe d'application Gmail :
1. Allez sur https://myaccount.google.com/security
2. Activez la vérification en 2 étapes
3. Allez dans "Mots de passe d'application"
4. Créez un mot de passe pour "Mail" / "Autre (VMAX)"

### Option 3 : Mailtrap (recommandé pour les tests)
1. Créez un compte gratuit sur https://mailtrap.io
2. Allez dans Inboxes → SMTP Settings
3. Copiez les identifiants dans `EMAIL_CONFIG`

---

## Sécurité

| Fonctionnalité | Implémentation |
|---|---|
| Hashage mot de passe | bcrypt avec 12 rounds de salt |
| Tokens de session | JWT avec expiration 7 jours |
| Codes OTP | 6 chiffres, expiration 10 minutes |
| Validation email | Regex côté serveur |
| Protection routes | Middleware authenticateToken |
| CORS | Domaines whitelist uniquement |

---

## API Endpoints

| Méthode | Route | Description | Auth requise |
|---|---|---|---|
| POST | `/api/register` | Créer un compte | Non |
| POST | `/api/verify-email` | Vérifier le code OTP | Non |
| POST | `/api/resend-code` | Renvoyer le code | Non |
| POST | `/api/login` | Se connecter | Non |
| GET | `/api/me` | Profil utilisateur | ✅ JWT |
| POST | `/api/forgot-password` | Demander un reset | Non |
| POST | `/api/reset-password` | Nouveau mot de passe | Non |
| POST | `/api/logout` | Se déconnecter | ✅ JWT |
| GET | `/api/users` | Debug (dev only) | Non |

---

## Dépannage

**"Impossible de joindre le serveur"**
→ Le backend n'est pas lancé. Faites `cd backend && node server.js`

**"npm install échoue sur bcrypt"**
→ Essayez : `npm install --build-from-source`
→ Ou installez `bcryptjs` à la place : remplacez `require('bcrypt')` par `require('bcryptjs')`

**"Les emails n'arrivent pas"**
→ Vérifiez la console du serveur — le code est affiché en fallback
→ Vérifiez vos spams
→ Utilisez Mailtrap pour les tests

**"Le token expire"**
→ Par défaut, le JWT dure 7 jours. Modifiez `JWT_EXPIRES` dans server.js

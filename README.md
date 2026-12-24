<a name="haut"></a>
<img src="./docs/readme/hero.svg" alt="VMAX Parfums. Quatre flacons se succèdent : dominez, éclatez, libérez, sublimez." width="100%">

<h1 align="center">VMAX Parfums</h1>

<p align="center">
<b>Une boutique en ligne de parfums pour homme, complète, sans aucun framework côté navigateur.</b><br>
22 parfums, un quiz olfactif, un compte client, un panier et un paiement Stripe. Projet de démonstration.
</p>

<p align="center">
<a href="#installer"><img src="./docs/readme/btn-installer.svg" alt="Installer le projet" width="32%"></a>
<a href="#quiz"><img src="./docs/readme/btn-essayer.svg" alt="Trouver son parfum" width="32%"></a>
<a href="./docs/Rapport.pdf"><img src="./docs/readme/btn-rapport.svg" alt="Lire le rapport technique en PDF" width="32%"></a>
</p>

<img src="./docs/readme/bandeau.svg" alt="Pouvoir, intensité, domination, caractère, audace, force" width="100%">

<p align="center">Un parfum se découvre en trois temps, ce README aussi. <b>Cliquez sur un étage de la pyramide.</b></p>

<p align="center">
<a href="#tete"><img src="./docs/readme/nav-tete.svg" alt="Note de tête : le site, la collection, le quiz" width="100%"></a>
<a href="#coeur"><img src="./docs/readme/nav-coeur.svg" alt="Note de cœur : installer, parcourir, appeler l'API" width="100%"></a>
<a href="#fond"><img src="./docs/readme/nav-fond.svg" alt="Note de fond : architecture, données, sécurité, dépannage" width="100%"></a>
</p>

<br>

<a name="tete"></a>
<img src="./docs/readme/acte-tete.svg" alt="Note de tête. Trente secondes pour comprendre VMAX." width="100%">

## Le site

<img src="./docs/readme/vitrine.svg" alt="La page d'accueil défile dans un navigateur et sur un téléphone : accroche, best-seller, collection" width="100%">

La page change de décor toutes les 6 secondes, la pyramide olfactive réagit au clic et les 6 boutiques affichent si elles sont ouvertes en ce moment. Tout est écrit en HTML, CSS et JavaScript natifs.

## La collection

<img src="./docs/readme/collection.svg" alt="Les 22 parfums défilent sur deux rangées, avec leur accord et leur prix" width="100%">

<details>
<summary><b>Voir les 22 parfums en liste</b></summary>

| Famille | Parfum | Accord | Prix (50 ml) |
|---|---|---|---:|
| Intense | [Noir Absolu](./images/Parfum%20signature.jpg) | Signature, intense | 950 MAD |
| Intense | [Épicé](./images/Parfum%20%C3%A9pic%C3%A9.png) | Intense, addictif | 890 MAD |
| Intense | [Nocturne](./images/Parfum%20nocturne.png) | Séduction, nuit | 920 MAD |
| Intense | [Intense](./images/Parfum%20intense.jpg) | Puissance, brute | 1 200 MAD |
| Intense | [Black Edition](./images/special1.png) | Intense, dominant | 1 500 MAD |
| Boisé | [Boisé](./images/Parfum%20bois%C3%A9.png) | Boisé, profond | 850 MAD |
| Boisé | [Élégant](./images/Parfum%20%C3%A9l%C3%A9gant%20.png) | Raffiné, prestige | 1 050 MAD |
| Boisé | [Floral Masculin](./images/Parfum%20floral%20masculin.png) | Floral, viril | 820 MAD |
| Boisé | [Naturel](./images/Parfum%20naturel.jpg) | Terre, authentique | 700 MAD |
| Oriental | [Oriental](./images/Parfum%20oriental%20%28chaud%20%26%20myst%C3%A9rieux%29.png) | Chaud, mystérieux | 1 100 MAD |
| Oriental | [Désert](./images/Parfum%20d%C3%A9sert.png) | Oriental, mystique | 980 MAD |
| Oriental | [Gourmand](./images/Parfum%20gourmand.png) | Chocolat, vanille | 870 MAD |
| Frais | [Aquatique](./images/Parfum%20aquatique.png) | Frais, marin | 750 MAD |
| Frais | [Citrus](./images/Parfum%20citrus.png) | Frais, explosif | 680 MAD |
| Frais | [Frais](./images/Parfum%20frais.png) | Clean, moderne | 650 MAD |
| Frais | [Glacé](./images/Parfum%20glac%C3%A9.png) | Froid, cristallin | 780 MAD |
| Frais | [Futurist](./images/Parfum%20futurist.png) | Avant-garde, techno | 990 MAD |
| Frais | [Sportif](./images/Parfum%20sportif.png) | Énergie, adrénaline | 620 MAD |
| Frais | [Pluie](./images/Parfum%20pluie.png) | Pétrichor, renouveau | 760 MAD |
| Frais | [Estival](./images/Parfum%20estival.png) | Solaire, libre | 710 MAD |
| Frais | [Léger](./images/Parfum%20l%C3%A9ger.jpg) | Subtil, brise | 580 MAD |
| Frais | [White Edition](./images/special2.png) | Frais, élégant | 1 500 MAD |

</details>

<a name="quiz"></a>

## Quel VMAX êtes-vous ?

Une seule question, tirée du vrai quiz du site : **quelle matière vous attire le plus ?** Cliquez sur votre réponse.

<details>
<summary><picture><img src="./docs/readme/quiz-cuir.svg" alt="Cuir et épices" width="94%"></picture></summary>
<br>
<img src="./docs/readme/famille-cuir.svg" alt="Famille Intense : Noir Absolu à 950 MAD, Épicé à 890 MAD, Nocturne à 920 MAD" width="100%">

**Vous êtes de la famille Intense.** Vous entrez, la pièce se tait.
</details>

<details>
<summary><picture><img src="./docs/readme/quiz-oud.svg" alt="Oud et ambre" width="94%"></picture></summary>
<br>
<img src="./docs/readme/famille-oud.svg" alt="Famille Oriental : Oriental à 1 100 MAD, Désert à 980 MAD, Gourmand à 870 MAD" width="100%">

**Vous êtes de la famille Oriental.** On se souvient de vous longtemps après votre départ.
</details>

<details>
<summary><picture><img src="./docs/readme/quiz-citrus.svg" alt="Citrus et menthe" width="94%"></picture></summary>
<br>
<img src="./docs/readme/famille-citrus.svg" alt="Famille Frais : Aquatique à 750 MAD, Citrus à 680 MAD, Frais à 650 MAD" width="100%">

**Vous êtes de la famille Frais.** Vous êtes déjà parti courir pendant que les autres dorment.
</details>

<details>
<summary><picture><img src="./docs/readme/quiz-bois.svg" alt="Bois et cèdre" width="94%"></picture></summary>
<br>
<img src="./docs/readme/famille-bois.svg" alt="Famille Boisé : Boisé à 850 MAD, Élégant à 1 050 MAD, Floral Masculin à 820 MAD" width="100%">

**Vous êtes de la famille Boisé.** Vous parlez peu, et on vous écoute.
</details>

Le quiz complet pose 5 questions, additionne les familles et propose les 3 premiers parfums de la famille gagnante.

<br>

<a name="coeur"></a>
<img src="./docs/readme/acte-coeur.svg" alt="Note de cœur. L'essayer, l'installer, le parcourir." width="100%">

## L'essayer sans rien installer

Téléchargez le projet et ouvrez `index.html`. Le catalogue, la recherche, le panier, les favoris et le quiz fonctionnent sans serveur. Le bouton Google ouvre un compte de démonstration et le paiement est simulé ; l'inscription par e-mail demande le serveur.

<a name="installer"></a>

## L'installer

Il faut Node.js 20 ou plus récent.

```bash
git clone https://github.com/amine-LabsCraft/PERFUME_VMAX.git
cd PERFUME_VMAX/backend
npm install
cp .env.example .env
npm start
```

Ouvrez **http://localhost:3000**. Express sert le site et l'API sur le même port, et la base SQLite se crée toute seule.

> [!TIP]
> Tous les services externes sont facultatifs en développement. Sans clé Stripe, le paiement est simulé. Sans Gmail, le code de vérification s'affiche directement à l'écran.

<details>
<summary><b>Configurer le fichier <code>.env</code></b></summary>

<br>

Générez des secrets solides, puis copiez-les dans `backend/.env` :

```bash
node scripts/generate-secrets.js
```

| Variable | Rôle | Si elle est vide |
|---|---|---|
| `JWT_SECRET` | Signe les sessions | Secret temporaire en développement, refus de démarrer en production |
| `JWT_EXPIRES` | Durée d'une session | 7 jours |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Envoi des codes et des confirmations | Messages envoyés à une boîte de test Ethereal |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Connexion avec Google | Bouton Google inutilisable |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Paiement par carte | Paiement simulé |
| `FRONTEND_URL` | Adresse du site | `http://localhost:3000` |
| `BOOTSTRAP_ADMINS`, `ADMIN_EMAILS`, `ADMIN_BOOTSTRAP_PASSWORD` | Création des comptes administrateur (12 caractères minimum) | Aucun compte créé |

</details>

<details>
<summary><b>Lancer avec Docker</b></summary>

<br>

```bash
docker compose up -d
```

La pile contient l'application, un serveur nginx devant elle et une sauvegarde automatique de la base, conservée 30 jours.

</details>

<details>
<summary><b>Lancer les tests</b></summary>

<br>

```bash
cd backend
npm test
```

172 tests Jest couvrent les comptes, les commandes, les e-mails, la sécurité et les pages. La CI les exécute sur Node 20 et 22.

</details>

## Le parcourir

| Page | Ce qu'on y fait |
|---|---|
| [`index.html`](./index.html) | Découvrir la collection, filtrer par famille, explorer la pyramide, trouver une boutique |
| [`product.html?id=1`](./product.html) | Lire les notes d'un parfum, choisir 30, 50 ou 100 ml, l'ajouter au panier |
| [`quiz.html`](./quiz.html) | Répondre à 5 questions et recevoir 3 recommandations |
| [`checkout.html`](./checkout.html) | Payer par carte ou à la livraison |
| [`docs/presentation.html`](./docs/presentation.html) | Faire défiler les 14 diapositives du projet |

Essayez un code au moment de payer : `VMAX20`, `BIENVENUE`, `NOIR50` ou `VMAX10`.

## Appeler l'API

32 routes, toutes en JSON. Les routes protégées attendent l'en-tête `Authorization: Bearer <jwt>`. La description OpenAPI est dans [`docs/openapi.yaml`](./docs/openapi.yaml).

<details>
<summary><b>Compte client</b>, 12 routes</summary>

| Méthode | Route | Accès | Effet |
|---|---|---|---|
| POST | `/api/register` | Public | Crée un compte et envoie un code |
| POST | `/api/verify-email` | Public | Valide le code et ouvre la session |
| POST | `/api/resend-code` | Public | Renvoie un code |
| POST | `/api/login` | Public | Connecte par e-mail |
| GET | `/api/auth/google` | Public | Redirige vers Google |
| GET | `/api/auth/google/callback` | Public | Reçoit le retour de Google et envoie un code |
| POST | `/api/forgot-password` | Public | Envoie un code de réinitialisation |
| POST | `/api/reset-password` | Public | Change le mot de passe |
| POST | `/api/logout` | Connecté | Révoque la session |
| GET | `/api/me` | Connecté | Renvoie le profil |
| GET | `/api/me/export-data` | Connecté | Exporte les données personnelles |
| DELETE | `/api/me/account` | Connecté | Anonymise le compte |

</details>

<details>
<summary><b>Commandes, favoris et paiement</b>, 7 routes</summary>

| Méthode | Route | Accès | Effet |
|---|---|---|---|
| POST | `/api/orders` | Public | Crée une commande |
| GET | `/api/orders/:ref` | Public | Affiche une commande |
| GET | `/api/me/orders` | Connecté | Liste ses commandes |
| GET | `/api/wishlist` | Connecté | Liste ses favoris |
| POST | `/api/wishlist` | Connecté | Ajoute ou retire un favori |
| POST | `/api/create-payment-intent` | Public | Prépare un paiement Stripe |
| POST | `/api/webhook/stripe` | Stripe | Reçoit la confirmation signée |

</details>

<details>
<summary><b>Quiz, statistiques et newsletter</b>, 4 routes</summary>

| Méthode | Route | Accès | Effet |
|---|---|---|---|
| POST | `/api/quiz` | Public | Enregistre un résultat de quiz |
| POST | `/api/analytics` | Public | Enregistre un événement |
| POST | `/api/newsletter` | Public | Inscrit une adresse |
| POST | `/api/newsletter/unsubscribe` | Public | Désinscrit une adresse |

</details>

<details>
<summary><b>Administration et supervision</b>, 9 routes</summary>

| Méthode | Route | Accès | Effet |
|---|---|---|---|
| GET | `/api/admin/users` | Admin | Liste les comptes |
| POST | `/api/admin/promote` | Admin | Donne les droits d'administration |
| POST | `/api/admin/demote` | Admin | Retire les droits d'administration |
| POST | `/api/admin/notify-product-disabled` | Admin | Prévient les clients d'un retrait de produit |
| GET | `/api/orders/all` | Admin | Liste toutes les commandes. Actuellement masquée par `/api/orders/:ref`, déclarée avant elle |
| PATCH | `/api/orders/:ref/status` | Admin | Change le statut d'une commande |
| GET | `/api/analytics/summary` | Admin | Résume les statistiques |
| GET | `/api/users` | Développement | Liste rapide des comptes |
| GET | `/healthz` | Public | Indique si le serveur répond |

</details>

<br>

<a name="fond"></a>
<img src="./docs/readme/acte-fond.svg" alt="Note de fond. Ce qui reste : architecture, données, sécurité." width="100%">

## L'architecture

<img src="./docs/readme/anatomie.svg" alt="Un flacon éclaté représente l'architecture. Le bouchon est le navigateur, l'atomiseur l'API REST Express, le verre la protection, le jus la logique métier, le socle la base SQLite. La brume représente Google, Stripe et Gmail." width="100%">

Le point lumineux suit une requête : elle part du navigateur, passe par l'API, traverse la logique, lit la base et revient.

| Choix | Raison |
|---|---|
| Aucun framework côté navigateur | Trois fichiers à servir, rien à compiler |
| Catalogue écrit dans `script.js` | Le site reste utilisable sans serveur |
| Code par e-mail, même avec Google | La boîte mail confirme chaque nouvelle connexion Google |
| SQLite | Une base à copier pour sauvegarder, aucun service à administrer |

<details>
<summary><b>Voir l'arborescence</b></summary>

```text
PERFUME_VMAX/
├── index.html · product.html · quiz.html · checkout.html
├── cgv.html · mentions-legales.html · politique-confidentialite.html
├── styles.css · script.js
├── images/              22 parfums, sons et vidéo
├── backend/
│   ├── server.js        API Express et logique métier
│   ├── __tests__/       172 tests Jest
│   ├── scripts/         sauvegarde et génération de secrets
│   └── .env.example     modèle de configuration
├── docs/
│   ├── Rapport.pdf      rapport technique (source : rapport.tex)
│   ├── presentation.html
│   ├── openapi.yaml
│   └── readme/          visuels de cette page
├── nginx/ · docker-compose.yml
└── .github/workflows/   tests et scan de secrets
```

</details>

## Le parcours d'inscription

```mermaid
sequenceDiagram
    actor C as Client
    participant S as Site
    participant A as API
    participant G as Google
    participant M as Boîte mail
    alt Par e-mail
        C->>S: Remplit le formulaire
        S->>A: POST /api/register
    else Avec Google
        C->>S: Clique sur Continuer avec Google
        S->>A: GET /api/auth/google
        A->>G: Demande le profil
        G-->>A: Profil
    end
    A->>M: Code à 6 chiffres, valable 10 minutes
    M-->>C: Lit le code
    C->>S: Saisit le code
    S->>A: POST /api/verify-email
    A-->>S: Session ouverte, 7 jours
```

## Les données

```mermaid
erDiagram
    users ||--o{ orders : passe
    users ||--o{ wishlist : aime
    users ||--o{ quiz_results : obtient
    users ||--o{ analytics : "génère"
    users ||--o{ revoked_tokens : "révoque"
    users {
        int id PK
        text email UK
        text password "haché avec bcrypt"
        int email_verified
        int is_admin
    }
    orders {
        int id PK
        text ref UK
        int user_id FK
        text items "JSON"
        real total
        text status
    }
    wishlist {
        int user_id FK
        int product_id
    }
    quiz_results {
        int user_id FK
        text answers
        text top_category
    }
    analytics {
        int user_id
        text event
        text page
    }
    revoked_tokens {
        text jti PK
        int user_id
        int expires_at
    }
    products {
        int id PK
        text name
        real price50
    }
    newsletter_subscribers {
        int id PK
        text email UK
    }
```

La table `products` est remplie au premier démarrage, mais le site lit encore le catalogue de `script.js`.

## La sécurité

| Protection | Détail |
|---|---|
| Mots de passe | Hachés avec bcrypt, 12 tours |
| Sessions | JWT de 7 jours, révoqués à la déconnexion |
| Requêtes SQL | Préparées avec better-sqlite3 |
| En-têtes HTTP | Helmet, avec une politique CSP en production |
| Limites de débit | 15 essais par 15 minutes sur l'authentification, 5 commandes et 3 inscriptions newsletter par minute |
| Prix des parfums | Relus dans le catalogue du serveur à chaque commande |
| Dépôt | Scan de secrets à chaque push |

## Le dépannage

<details>
<summary><b>Le port 3000 est déjà utilisé</b></summary>

<br>

```bash
npx kill-port 3000
npm start
```

</details>

<details>
<summary><b>Le code de vérification n'arrive pas</b></summary>

<br>

`GMAIL_APP_PASSWORD` doit être un mot de passe d'application Google, pas celui du compte. En développement, le code s'affiche aussi à l'écran après une inscription par e-mail. Il n'est jamais renvoyé au navigateur quand `NODE_ENV=production`.

</details>

<details>
<summary><b>Google affiche une erreur de redirection</b></summary>

<br>

Ajoutez `http://localhost:3000/api/auth/google/callback` aux adresses autorisées dans Google Cloud Console. L'identifiant et le secret doivent venir du même projet.

</details>

<details>
<summary><b>L'installation échoue sur bcrypt</b></summary>

<br>

```bash
npm install --build-from-source
```

</details>

<br>

<img src="./docs/readme/etiquette.svg" alt="L'étiquette du flacon. Ingrédients : Node.js, Express 4, better-sqlite3, bcrypt, jsonwebtoken, helmet, express-rate-limit, nodemailer, Stripe. Composé par Amine Ait Ali, licence MIT." width="100%">

<p align="center">
<a href="https://github.com/amine-LabsCraft"><img src="./docs/readme/btn-github.svg" alt="GitHub d'Amine Ait Ali" width="32%"></a>
<a href="https://amine-aitali-5752.netlify.app/"><img src="./docs/readme/btn-portfolio.svg" alt="Portfolio d'Amine Ait Ali" width="32%"></a>
<a href="./LICENSE"><img src="./docs/readme/btn-licence.svg" alt="Licence MIT" width="32%"></a>
</p>

<p align="center"><i>À porter, à partager, à recomposer librement, en gardant l'étiquette sur le flacon.</i></p>

<p align="center"><a href="#haut">Remonter au bouchon</a></p>

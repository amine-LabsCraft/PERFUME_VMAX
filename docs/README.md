<div align="center">

# 📚 VMAX — Documentation

### Rapport technique LaTeX · Présentation interactive HTML

</div>

---

## 📁 Contenu du dossier

| Fichier | Type | Taille | Description |
|---|---|---|---|
| **`rapport.tex`** | LaTeX | ~900 l. | Source du rapport technique complet (12 chapitres) |
| **`rapport.pdf`** | PDF | — | Sortie de la compilation (générer localement) |
| **`presentation.html`** | HTML autonome | ~1 900 l. | Slideshow interactif 14 slides (tout inline) |
| **`README.md`** | Markdown | — | Ce fichier |

---

## 🎥 Présentation HTML

Un slideshow style « Keynote » directement ouvrable dans le navigateur. **Un seul fichier**, tout est inline (CSS + JS), zéro dépendance hors fonts Google.

### Lancement

```bash
# Via le serveur Express (recommandé)
http://localhost:3000/docs/presentation.html

# Ou directement (file://)
docs/presentation.html  →  double-clic
```

### Navigation

| Touche / Geste | Action |
|---|---|
| `→` ou `Space` ou `PageDown` | Slide suivante |
| `←` ou `PageUp` | Slide précédente |
| `Escape` | Retour à la slide 1 |
| `Home` / `End` | Première / Dernière slide |
| Swipe tactile | Gauche/droite |
| Molette souris | Avance / recule (lock 700 ms) |
| Clic sur dot latéral | Saut direct à la slide |

### Les 14 slides

```
01. Cover                    08. Authentification (double flow)
02. Présentation projet       09. Base de données (6 tables)
03. Chiffres clés (count-up)  10. API REST (28 routes)
04. Architecture (diagramme)  11. Sécurité (5 couches OWASP)
05. Stack Frontend            12. Design & UX
06. Stack Backend (9 briques) 13. ADR — Décisions clé
07. Fonctionnalités (6 cards) 14. Conclusion + citation
```

### Caractéristiques techniques

- **Format** : `100vw × 100vh` par slide, `overflow: hidden`
- **Transitions** : fade + translateX, cascade d'éléments en 6 délais (50→550 ms)
- **Count-up animé** : slide 3, ease-out cubic, 1 200 ms, formatage français
- **Barre de progression** : 2 px en haut, gradient rouge, transition smooth
- **Compteur** : flottant en bas centre (`01 / 14`)
- **Dots de navigation** : sidebar droite (masqués sur mobile)
- **Responsive** : breakpoints 1100 px et 768 px
- **Couleurs VMAX** : `#CC0000` · `#0A0A0A` · `#111111` partout

---

## 📄 Rapport LaTeX

Document technique professionnel de ~30 pages couvrant le projet en profondeur.

### Structure (12 chapitres)

| # | Chapitre | Contenu |
|---|---|---|
| 1 | **Résumé exécutif** | Présentation, chiffres clés, objectifs atteints |
| 2 | **Architecture générale** | Vision haute niveau, schéma client-serveur, principes |
| 3 | **Stack technique** | Frontend (zéro dépendance), backend, variables d'env |
| 4 | **Structure du projet** | Arborescence, métriques de code par fichier |
| 5 | **Fonctionnalités** | Auth · catalogue · panier · quiz · boutiques · checkout |
| 6 | **Base de données** | Schémas SQL des 6 tables, particularités better-sqlite3 |
| 7 | **API REST** | Tableau des 28 endpoints catégorisés, conventions |
| 8 | **Sécurité** | 5 couches OWASP, validations, gestion des secrets |
| 9 | **Design & UX** | Palette VMAX, patterns UI, a11y WCAG AA, responsive |
| 10 | **Déploiement** | Procédure, comptes admin, gestion EADDRINUSE |
| 11 | **Décisions d'architecture** | 4 ADR documentés et justifiés |
| 12 | **Conclusion** | Bilan, 6 perspectives, citation signature |

### Compilation

#### Sur Windows (MiKTeX)

```cmd
cd C:\Users\amine\OneDrive\Documents\Vmax_ri7a_2\docs
pdflatex -shell-escape rapport.tex
pdflatex -shell-escape rapport.tex
```

> ⚠️ **Deux passes** sont nécessaires pour générer correctement la table des matières et les références.

#### Sur Linux / macOS (TeX Live)

```bash
cd docs/
pdflatex -shell-escape rapport.tex && pdflatex -shell-escape rapport.tex
```

#### Sur Overleaf (sans installation)

1. Aller sur [overleaf.com](https://overleaf.com)
2. **New Project** → **Upload Project**
3. Glisser `rapport.tex` dans la zone de drop
4. Cliquer **Recompile**

### Paquets LaTeX requis

Tous inclus dans une distribution standard (TeX Live, MiKTeX, Overleaf) :

<details>
<summary>Liste complète</summary>

```
Encodage    : inputenc, fontenc, babel (french), lmodern, microtype
Mise en page: geometry, setspace, parskip
Graphisme   : graphicx, xcolor
Typographie : titlesec, fancyhdr
Tableaux    : array, booktabs, tabularx, longtable, colortbl, multirow
Code        : listings (coloration JS/SQL/Bash)
Boîtes      : tcolorbox (most)
Liens       : hyperref
Divers      : enumitem, datetime2, lastpage
```

</details>

### Personnalisation

Les couleurs VMAX sont définies dans le préambule (lignes 25–33 de `rapport.tex`) :

```latex
\definecolor{vmaxred}{HTML}{CC0000}
\definecolor{vmaxdark}{HTML}{0A0A0A}
\definecolor{vmaxgray}{HTML}{1E1E1E}
\definecolor{vmaxlight}{HTML}{E8E8E8}
\definecolor{vmaxaccent}{HTML}{8B0000}
```

Modifier ces valeurs hexadécimales pour adapter la charte graphique.

---

## 🆚 Rapport vs Présentation — Lequel utiliser ?

|  | 📄 Rapport LaTeX | 🎥 Présentation HTML |
|---|:---:|:---:|
| **Public** | Lecture posée, archivage | Pitch oral, démo, soutenance |
| **Format** | PDF imprimable | Slides plein écran |
| **Durée** | 30 min de lecture | 8–12 min de présentation |
| **Détail** | Maximal (code, schémas SQL) | Synthétique, visuel |
| **Diffusion** | Email, dépôt académique | Écran de projection, web |
| **Compilation** | Requise (pdflatex) | Aucune — ouvrir et c'est tout |

> **Astuce :** présentez d'abord la slideshow, puis remettez le rapport PDF en complément.

---

## 🐛 Dépannage

<details>
<summary><strong>La compilation LaTeX échoue avec « Package not found »</strong></summary>

MiKTeX installe les paquets à la volée. Accepter les prompts d'installation. Sur TeX Live :

```bash
sudo tlmgr install tcolorbox titlesec fancyhdr listings datetime2
```
</details>

<details>
<summary><strong>La table des matières est vide ou incorrecte</strong></summary>

Toujours compiler **deux fois** : la première passe génère le `.toc`, la seconde l'intègre.
</details>

<details>
<summary><strong>La présentation HTML ne s'affiche pas correctement</strong></summary>

Ouvrir avec un navigateur moderne (Chrome ≥ 90, Firefox ≥ 88, Safari ≥ 14). Les Google Fonts nécessitent une connexion Internet pour Bebas Neue (un fallback `Impact, sans-serif` est défini).
</details>

<details>
<summary><strong>Modifier le contenu d'une slide</strong></summary>

Éditer directement `presentation.html` :

- HTML des slides : entre `<section class="slide slide-N">...</section>`
- Styles : dans `<style>` en début de fichier
- Logique : dans `<script>` en fin de fichier

Aucune compilation requise.
</details>

---

<div align="center">

**Auteur** · Amine Ait Ali  ·  **Version** · 1.0  ·  **Date** · Mai 2026

[← Retour au projet](../README.md)

</div>

/* ═══════════════════════════════════════════════════════
   VMAX — SCRIPT.JS — PROFESSIONAL EDITION
   Typed toasts · Offline-safe auth · Wishlist · Promo codes
   ═══════════════════════════════════════════════════════ */

/* ─── IMAGE MAP ─── */
const IMAGE_MAP = {
  'aquatique'   : './images/Parfum aquatique.png',
  'boise'       : './images/Parfum boisé.png',
  'citrus'      : './images/Parfum citrus.png',
  'desert'      : './images/Parfum désert.png',
  'elegant'     : './images/Parfum élégant .png',
  'epice'       : './images/Parfum épicé.png',
  'estival'     : './images/Parfum estival.png',
  'floral'      : './images/Parfum floral masculin.png',
  'frais'       : './images/Parfum frais.png',
  'futurist'    : './images/Parfum futurist.png',
  'glace'       : './images/Parfum glacé.png',
  'gourmand'    : './images/Parfum gourmand.png',
  'intense'     : './images/Parfum intense.jpg',
  'leger'       : './images/Parfum léger.jpg',
  'naturel'     : './images/Parfum naturel.jpg',
  'nocturne'    : './images/Parfum nocturne.png',
  'oriental'    : './images/Parfum oriental (chaud & mystérieux).png',
  'pluie'       : './images/Parfum pluie.png',
  'signature'   : './images/Parfum signature.jpg',
  'sportif'     : './images/Parfum sportif.png',
  'hero-dark'   : './images/special1.png',
  'hero-light'  : './images/special2.png',
  'video'       : './images/vedio.mp4',
};

/* ─── PRODUCTS DATA ───────────────────────────────────────
   Source de vérité : base SQLite via GET /api/products.
   Fallback local utilisé en mode file:// ou si API inaccessible.
   ──────────────────────────────────────────────────────── */

/* Fallback statique (offline / serveur coupé) */
const PRODUCTS_FALLBACK = [
  { id: 1,  name: 'Noir Absolu',      sub: 'Signature · Intense',       price: 950,  img: './images/Parfum signature.jpg',                     category: 'intense',  tag: 'Bestseller',      rating: 5, stock: 12 },
  { id: 2,  name: 'Aquatique',        sub: 'Frais · Marin',             price: 750,  img: './images/Parfum aquatique.png',                     category: 'frais',    tag: 'Nouveau',         rating: 4, stock: 8  },
  { id: 3,  name: 'Boisé',            sub: 'Boisé · Profond',           price: 850,  img: './images/Parfum boisé.png',                         category: 'boise',    tag: '',                rating: 5, stock: 15 },
  { id: 4,  name: 'Oriental',         sub: 'Chaud · Mystérieux',        price: 1100, img: './images/Parfum oriental (chaud & mystérieux).png', category: 'oriental', tag: 'Exclusif',        rating: 5, stock: 5  },
  { id: 5,  name: 'Épicé',            sub: 'Intense · Addictif',        price: 890,  img: './images/Parfum épicé.png',                         category: 'intense',  tag: '',                rating: 4, stock: 20 },
  { id: 6,  name: 'Citrus',           sub: 'Frais · Explosif',          price: 680,  img: './images/Parfum citrus.png',                        category: 'frais',    tag: 'Nouveau',         rating: 4, stock: 18 },
  { id: 7,  name: 'Désert',           sub: 'Oriental · Mystique',       price: 980,  img: './images/Parfum désert.png',                        category: 'oriental', tag: '',                rating: 5, stock: 7  },
  { id: 8,  name: 'Nocturne',         sub: 'Séduction · Nuit',          price: 920,  img: './images/Parfum nocturne.png',                      category: 'intense',  tag: 'Bestseller',      rating: 5, stock: 10 },
  { id: 9,  name: 'Élégant',          sub: 'Raffiné · Prestige',        price: 1050, img: './images/Parfum élégant .png',                      category: 'boise',    tag: 'Exclusif',        rating: 5, stock: 4  },
  { id: 10, name: 'Frais',            sub: 'Clean · Moderne',           price: 650,  img: './images/Parfum frais.png',                         category: 'frais',    tag: '',                rating: 4, stock: 25 },
  { id: 11, name: 'Glacé',            sub: 'Froid · Cristallin',        price: 780,  img: './images/Parfum glacé.png',                         category: 'frais',    tag: 'Nouveau',         rating: 4, stock: 14 },
  { id: 12, name: 'Intense',          sub: 'Puissance · Brute',         price: 1200, img: './images/Parfum intense.jpg',                       category: 'intense',  tag: 'Bestseller',      rating: 5, stock: 6  },
  { id: 13, name: 'Gourmand',         sub: 'Chocolat · Vanille',        price: 870,  img: './images/Parfum gourmand.png',                      category: 'oriental', tag: '',                rating: 4, stock: 11 },
  { id: 14, name: 'Futurist',         sub: 'Avant-garde · Techno',      price: 990,  img: './images/Parfum futurist.png',                      category: 'frais',    tag: 'Nouveau',         rating: 4, stock: 9  },
  { id: 15, name: 'Floral Masculin',  sub: 'Floral · Viril',            price: 820,  img: './images/Parfum floral masculin.png',               category: 'boise',    tag: '',                rating: 4, stock: 13 },
  { id: 16, name: 'Sportif',          sub: 'Énergie · Adrénaline',      price: 620,  img: './images/Parfum sportif.png',                       category: 'frais',    tag: '',                rating: 4, stock: 22 },
  { id: 17, name: 'Pluie',            sub: 'Pétrichor · Renouveau',     price: 760,  img: './images/Parfum pluie.png',                         category: 'frais',    tag: '',                rating: 4, stock: 16 },
  { id: 18, name: 'Estival',          sub: 'Solaire · Libre',           price: 710,  img: './images/Parfum estival.png',                       category: 'frais',    tag: '',                rating: 4, stock: 19 },
  { id: 19, name: 'Léger',            sub: 'Subtil · Brise',            price: 580,  img: './images/Parfum léger.jpg',                         category: 'frais',    tag: '',                rating: 3, stock: 30 },
  { id: 20, name: 'Naturel',          sub: 'Terre · Authentique',       price: 700,  img: './images/Parfum naturel.jpg',                       category: 'boise',    tag: '',                rating: 4, stock: 17 },
  { id: 21, name: 'Black Edition',    sub: 'Intense · Dominant',        price: 1500, img: './images/special1.png',                             category: 'intense',  tag: 'Édition Limitée', rating: 5, stock: 3  },
  { id: 22, name: 'White Edition',    sub: 'Frais · Élégant',           price: 1500, img: './images/special2.png',                             category: 'frais',    tag: 'Édition Limitée', rating: 5, stock: 3  },
];

/* VMAX — Source de vérité unique : products[] vient directement du fallback statique.
   Plus aucun chargement dynamique depuis l'API. Pas de doublons possibles. */
let products = PRODUCTS_FALLBACK.map(p => ({ ...p }));

/* ─── PROMO CODES ─── */
const PROMO_CODES = {
  'VMAX20':    { type: 'percent', value: 20, label: '-20%',     desc: 'Réduction de 20%' },
  'NOIR50':    { type: 'fixed',   value: 50, label: '-50 MAD',  desc: '50 MAD offerts' },
  'BIENVENUE': { type: 'percent', value: 15, label: '-15%',     desc: 'Offre de bienvenue' },
  'VMAX10':    { type: 'percent', value: 10, label: '-10%',     desc: '10% sur votre panier' },
};
window.PROMO_CODES = PROMO_CODES;

/* ─── CART & WISHLIST STATE ─── */
let cart     = JSON.parse(localStorage.getItem('vmaxCart')     || '[]');
let wishlist = JSON.parse(localStorage.getItem('vmaxWishlist') || '[]');

/* ─── TESTIMONIALS ─── */
const testimonials = [
  { text: 'Noir Absolu est une véritable déclaration de puissance. Je n\'ai jamais reçu autant de compliments.', name: 'Karim B.',  loc: 'Casablanca', initials: 'KB', rating: 5 },
  { text: 'L\'Intense est mon go-to pour les soirées. Le sillage dure toute la nuit, absolument magnifique.',    name: 'Youssef M.', loc: 'Rabat',       initials: 'YM', rating: 5 },
  { text: 'La collection VMAX est au niveau des grandes maisons françaises. Le packaging est impeccable.',       name: 'Ahmed R.',   loc: 'Marrakech',   initials: 'AR', rating: 5 },
  { text: 'J\'ai offert le coffret Rouge Inferno à mon frère. Il ne porte plus rien d\'autre depuis.',          name: 'Omar S.',    loc: 'Tanger',      initials: 'OS', rating: 4 },
  { text: 'Le Boisé est extraordinaire. Des notes de cèdre et vétiver qui évoquent une forêt ancienne.',        name: 'Rachid E.',  loc: 'Paris',       initials: 'RE', rating: 5 },
  { text: 'VMAX Aquatique est une claque de fraîcheur. Reste présent malgré la chaleur de Dubaï.',              name: 'Hamza K.',   loc: 'Dubaï',       initials: 'HK', rating: 5 },
  { text: 'Le service client est aussi premium que les flacons. Livraison rapide et présentation soignée.',     name: 'Mehdi L.',   loc: 'Agadir',      initials: 'ML', rating: 5 },
  { text: 'Désert est mystique. On sent vraiment le safran et l\'oud de haute qualité. Un voyage sensoriel.',   name: 'Anas T.',    loc: 'Fès',         initials: 'AT', rating: 5 },
  { text: 'Futurist a une odeur métallique et moderne que je n\'ai trouvée nulle part ailleurs.',                name: 'Sami J.',    loc: 'Lyon',        initials: 'SJ', rating: 4 },
  { text: 'Enfin une marque qui ose des mélanges floraux masculins. Le Floral Masculin est un chef-d\'œuvre.',  name: 'Idriss B.',  loc: 'Bruxelles',   initials: 'IB', rating: 5 },
  { text: 'Sportif est parfait pour le quotidien. Frais, dynamique, il donne une énergie incroyable.',         name: 'Walid A.',   loc: 'Oujda',       initials: 'WA', rating: 5 },
  { text: 'Nocturne est envoûtant. Ma femme l\'adore, c\'est devenu ma signature pour nos sorties.',           name: 'Amine H.',   loc: 'Montréal',    initials: 'AH', rating: 5 },
  { text: 'Gourmand porte bien son nom. Notes de cacao addictives sans être trop sucrées.',                     name: 'Nabil F.',   loc: 'Bordeaux',    initials: 'NF', rating: 5 },
];

/* ─── PYRAMIDE DATA ─── */
const PYRAMIDE = {
  'Noir Absolu': {
    img: './images/Parfum signature.jpg',
    desc: 'Le parfum signature. Intense, magnétique, inoubliable.',
    top: ['Poivre Noir','Bergamote','Cardamome'],
    heart: ['Cuir Fumé','Oud Noir','Rose Noire','Encens'],
    base: ['Ambre Gris','Vétiver','Musc Noir','Vanille Fumée','Patchouli'],
    time: { '0–30 MIN': 'Impact immédiat : poivre et bergamote s\'imposent avec force', '30–180 MIN': 'Le cœur se révèle : oud et cuir fumé dominent l\'espace', '+3 HEURES': 'Sillage profond : ambre et musc persistent sur la peau' }
  },
  'Aquatique': {
    img: './images/Parfum aquatique.png',
    desc: 'L\'océan en bouteille. Frais, salin, infini.',
    top: ['Bergamote Marine','Citron Vert','Gingembre'],
    heart: ['Jasmin Aquatique','Vague de Sel','Algues Marines'],
    base: ['Musc Blanc','Cèdre','Ambre Bleu'],
    time: { '0–30 MIN': 'Explosion marine : fraîcheur saline immédiate', '30–180 MIN': 'Le jasmin aquatique enveloppe la peau', '+3 HEURES': 'Musc blanc et cèdre persistent en sillage doux' }
  },
  'Boisé': {
    img: './images/Parfum boisé.png',
    desc: 'La forêt primaire. Sombre, puissant, enraciné.',
    top: ['Genévrier','Poivre Rose','Cardamome'],
    heart: ['Cèdre de l\'Atlas','Santal','Vétiver'],
    base: ['Mousse de Chêne','Ambre','Musc Boisé','Labdanum'],
    time: { '0–30 MIN': 'Les épices ouvrent la voie avec vivacité', '30–180 MIN': 'Le bois de cèdre et le santal s\'imposent', '+3 HEURES': 'Mousse et ambre créent un sillage terreux et chaud' }
  },
  'Citrus': {
    img: './images/Parfum citrus.png',
    desc: 'Énergie pure. Vitamine, pétillant, explosif.',
    top: ['Citron de Sicile','Orange Sanguine','Pamplemousse'],
    heart: ['Néroli','Petitgrain','Basilic'],
    base: ['Vétiver','Musc Blanc','Cèdre Léger'],
    time: { '0–30 MIN': 'Explosion d\'agrumes : citron et orange en fanfare', '30–180 MIN': 'Le néroli apporte une touche florale délicate', '+3 HEURES': 'Base boisée légère, fraîcheur persistante' }
  },
  'Désert': {
    img: './images/Parfum désert.png',
    desc: 'Les dunes dorées. Chaud, sec, mystique.',
    top: ['Safran','Cumin','Cardamome Dorée'],
    heart: ['Rose de Damas','Oud Doré','Miel d\'Acacia'],
    base: ['Santal Blanc','Ambre Oriental','Musc Chaud','Encens'],
    time: { '0–30 MIN': 'Safran et épices orientales s\'embrasent', '30–180 MIN': 'La rose et l\'oud créent une richesse veloutée', '+3 HEURES': 'Fond ambré, chaud et enveloppant toute la journée' }
  },
  'Élégant': {
    img: './images/Parfum élégant .png',
    desc: 'Le costume trois pièces. Raffinement, pouvoir, prestige.',
    top: ['Bergamote d\'Élite','Poivre Blanc','Citrus Noble'],
    heart: ['Iris de Florence','Vétiver Élégant','Rose Turque'],
    base: ['Santal Blanc','Ambre Précieux','Musc Poudré','Cèdre Noble'],
    time: { '0–30 MIN': 'Bergamote et poivre blanc : ouverture classique et raffinée', '30–180 MIN': 'Iris de Florence : la signature de l\'élégance absolue', '+3 HEURES': 'Santal blanc et musc poudré : présence discrète et luxueuse' }
  },
  'Épicé': {
    img: './images/Parfum épicé.png',
    desc: 'Le feu intérieur. Chaud, intense, addictif.',
    top: ['Poivre de Jamaïque','Girofle','Cannelle Dorée'],
    heart: ['Rose Épicée','Oud Rouge','Encens Chaud'],
    base: ['Ambre Chaud','Musc Épicé','Santal Fumé','Vanille Épicée'],
    time: { '0–30 MIN': 'Épices chaudes : girofle et cannelle brûlent avec éclat', '30–180 MIN': 'L\'oud rouge et la rose épicée créent un cœur enflammé', '+3 HEURES': 'Ambre chaud et vanille épicée : sillage ardent persistant' }
  },
  'Estival': {
    img: './images/Parfum estival.png',
    desc: 'L\'été éternel. Lumineux, solaire, libre.',
    top: ['Ananas','Mangue','Citron Givré'],
    heart: ['Fleur de Tiaré','Jasmin','Coco'],
    base: ['Bois de Santal','Musc Solaire','Ambre Doux'],
    time: { '0–30 MIN': 'Fruits tropicaux : explosion de fraîcheur estivale', '30–180 MIN': 'Les fleurs blanches réchauffent et séduisent', '+3 HEURES': 'Sillage solaire, cocotier et musc doux' }
  },
  'Floral Masculin': {
    img: './images/Parfum floral masculin.png',
    desc: 'La dualité. Floral mais viril, doux mais affirmé.',
    top: ['Géranium','Bergamote Rose','Poivre Blanc'],
    heart: ['Rose Noire','Iris Poudré','Pivoine Sombre'],
    base: ['Patchouli','Vétiver Fumé','Musc Ambré'],
    time: { '0–30 MIN': 'Ouverture florale épicée, élégante et affirmée', '30–180 MIN': 'La rose noire s\'impose, sophistiquée et contrastée', '+3 HEURES': 'Patchouli et vétiver ancrent le sillage dans la peau' }
  },
  'Frais': {
    img: './images/Parfum frais.png',
    desc: 'La pureté absolue. Clean, minimaliste, moderne.',
    top: ['Menthe Arctique','Eucalyptus','Citron'],
    heart: ['Iris','Thé Blanc','Violette'],
    base: ['Musc Propre','Cèdre Pâle','Ambre Blanc'],
    time: { '0–30 MIN': 'Fraîcheur mentholée immédiate, revitalisante', '30–180 MIN': 'Thé blanc et iris : élégance épurée', '+3 HEURES': 'Musc propre, second peau, discret et raffiné' }
  },
  'Futurist': {
    img: './images/Parfum futurist.png',
    desc: 'L\'avant-garde. Inédit, technologique, visionnaire.',
    top: ['Chrome Synthétique','Ozone','Aldéhydes'],
    heart: ['Violette Métallique','Iris Poudré','Encens Liquide'],
    base: ['Musc Ambré Techno','Bois de Cachemire','Résine Noire'],
    time: { '0–30 MIN': 'Effet métal froid : ouverture ozonic saisissante', '30–180 MIN': 'L\'iris métallique crée une signature unique', '+3 HEURES': 'Musc techno, profond et résolument futur' }
  },
  'Glacé': {
    img: './images/Parfum glacé.png',
    desc: 'La toundra. Froid, cristallin, implacable.',
    top: ['Menthe Givrée','Gingembre Blanc','Citron Arctique'],
    heart: ['Iris Cristal','Jasmin de Glace','Rose Gelée'],
    base: ['Musc Blanc Froid','Bouleau','Ambre Glacé'],
    time: { '0–30 MIN': 'Explosion glacée : menthe et gingembre cryogènes', '30–180 MIN': 'L\'iris cristal dépose une fraîcheur florale pure', '+3 HEURES': 'Musc blanc froid, comme une peau d\'hiver' }
  },
  'Gourmand': {
    img: './images/Parfum gourmand.png',
    desc: 'La tentation. Chocolat noir, vanille dorée, désir.',
    top: ['Cacao Amer','Mandarine','Café Torréfié'],
    heart: ['Vanille Bourbon','Praline','Rose Sucrée'],
    base: ['Fève Tonka','Santal Doux','Musc Chaud','Ambre Caramel'],
    time: { '0–30 MIN': 'Cacao et café : gourmandise intense dès l\'ouverture', '30–180 MIN': 'La vanille bourbon prend le relais, crémeuse et chaude', '+3 HEURES': 'Fève tonka et ambre caramel : sillage addiction' }
  },
  'Intense': {
    img: './images/Parfum intense.jpg',
    desc: 'La puissance brute. Pour ceux qui n\'ont pas peur.',
    top: ['Poivre Noir Intense','Gingembre Fort','Safran Brûlant'],
    heart: ['Oud Sauvage','Cuir Noir','Tabac Blond'],
    base: ['Encens Sombre','Ambre Fort','Musc Animal','Patchouli Noir'],
    time: { '0–30 MIN': 'Les épices brûlantes dominent sans concession', '30–180 MIN': 'Oud et cuir noir : présence animale et magnétique', '+3 HEURES': 'Encens et musc animal, un sillage qui marque l\'espace' }
  },
  'Léger': {
    img: './images/Parfum léger.jpg',
    desc: 'La légèreté. Comme une brise, insaisissable.',
    top: ['Yuzu','Bergamote Légère','Thé Vert'],
    heart: ['Pivoine','Muguet','Lily'],
    base: ['Musc Aérien','Cèdre Délicat','Ambre Blanc Léger'],
    time: { '0–30 MIN': 'Fraîcheur citronnée et thé vert : légèreté absolue', '30–180 MIN': 'Fleurs blanches, délicates et transparentes', '+3 HEURES': 'Musc aérien, à peine perceptible, second peau' }
  },
  'Naturel': {
    img: './images/Parfum naturel.jpg',
    desc: 'La terre. Organique, authentique, vivant.',
    top: ['Feuille de Figuier','Herbe Fraîche','Basilic Vert'],
    heart: ['Géranium','Vétiver Vert','Cyprès'],
    base: ['Mousse de Terre','Cèdre Naturel','Ambre Vert','Musc Propre'],
    time: { '0–30 MIN': 'Figuier et herbe fraîche : nature à l\'état pur', '30–180 MIN': 'Le géranium et le cyprès renforcent l\'aspect vert', '+3 HEURES': 'Mousse de terre et musc propre, naturel et persistant' }
  },
  'Nocturne': {
    img: './images/Parfum nocturne.png',
    desc: 'La nuit. Mystère, séduction, minuit éternel.',
    top: ['Bergamote Noire','Poivre de Sichuan','Ylang-Ylang'],
    heart: ['Rose Noire','Jasmin Nocturne','Oud Sombre'],
    base: ['Musc Noir','Ambre Foncé','Vanille Fumée','Patchouli Sombre'],
    time: { '0–30 MIN': 'Bergamote et poivre : ouverture épicée et mystérieuse', '30–180 MIN': 'Rose noire et jasmin de nuit : séduction absolue', '+3 HEURES': 'Musc noir et vanille fumée : sillage de minuit' }
  },
  'Oriental': {
    img: './images/Parfum oriental (chaud & mystérieux).png',
    desc: 'Mille et une nuits. Luxueux, envoûtant, ancestral.',
    top: ['Safran Royal','Cardamome','Rose de Turquie'],
    heart: ['Oud Précieux','Encens d\'Arabie','Musc Rose'],
    base: ['Ambre Oriental','Santal Royal','Benjoin','Musc Chaleureux'],
    time: { '0–30 MIN': 'Safran et cardamome : l\'Orient s\'ouvre avec majesté', '30–180 MIN': 'Oud précieux et encens d\'Arabie : luxe absolu', '+3 HEURES': 'Ambre oriental et santal : sillage royal indéfectible' }
  },
  'Pluie': {
    img: './images/Parfum pluie.png',
    desc: 'Après l\'orage. Pétrichor, terre mouillée, renouveau.',
    top: ['Pétrichor','Violet Mouillé','Menthe d\'Orage'],
    heart: ['Rose Mouillée','Iris de Pluie','Muguet Frais'],
    base: ['Terre Humide','Musc Frais','Cèdre Pluie','Ambre Gris'],
    time: { '0–30 MIN': 'Pétrichor : l\'odeur de la pluie sur la terre chaude', '30–180 MIN': 'Rose mouillée et iris : romantisme aqueux', '+3 HEURES': 'Terre humide et musc frais : une peau après la pluie' }
  },
  'Signature': {
    img: './images/Parfum signature.jpg',
    desc: 'L\'œuvre maîtresse. Pour ceux qui laissent leur empreinte.',
    top: ['Safran','Rose de Damas','Poivre Noir'],
    heart: ['Oud Précieux','Patchouli','Santal'],
    base: ['Ambre Gris','Musc Animal','Encens'],
    time: { '0–30 MIN': 'Safran et rose de Damas s\'imposent royalement', '30–180 MIN': 'Oud précieux et patchouli forment le cœur noble', '+3 HEURES': 'Ambre gris et musc animal signent le chef-d\'œuvre' }
  },
  'Sportif': {
    img: './images/Parfum sportif.png',
    desc: 'L\'adrénaline. Vitesse, performance, victoire.',
    top: ['Citron Électrique','Menthe Sport','Poivre Rouge'],
    heart: ['Bois de Gaïac','Lavande Sportive','Noix de Muscade'],
    base: ['Musc Sportif','Cèdre Sec','Ambre Viril','Vétiver'],
    time: { '0–30 MIN': 'Citron électrique et menthe : démarrage explosif', '30–180 MIN': 'Lavande et gaïac : signature masculine et dynamique', '+3 HEURES': 'Musc sportif et ambre viril, énergie jusqu\'au bout' }
  },
  'Black Edition': {
    img: './images/special1.png',
    desc: 'L\'édition noire. Le pouvoir absolu dans un flacon.',
    top: ['Poivre Noir Absolu','Bergamote Fumée','Safran Impérial'],
    heart: ['Oud Royal','Cuir de Russie','Rose de Minuit','Tabac Noir'],
    base: ['Ambre Noir','Musc Sauvage','Bois de Gaïac','Encens Sacré','Vanille Noire'],
    time: { '0–30 MIN': 'Explosion sombre : poivre et safran frappent sans pitié', '30–180 MIN': 'L\'oud royal et le cuir imposent une présence magnétique', '+3 HEURES': 'Ambre noir et musc sauvage : un sillage qui hante l\'espace' }
  },
  'White Edition': {
    img: './images/special2.png',
    desc: 'L\'édition blanche. La pureté du luxe, redéfinie.',
    top: ['Bergamote Glacée','Yuzu Cristallin','Aldéhydes Blancs'],
    heart: ['Iris Absolu','Jasmin Blanc','Musc de Soie','Fleur d\'Oranger'],
    base: ['Santal Blanc','Ambre Blanc','Cachemire','Peau Propre','Cèdre Immaculé'],
    time: { '0–30 MIN': 'Fraîcheur cristalline : bergamote et yuzu éclatent comme de la glace', '30–180 MIN': 'L\'iris absolu et le jasmin créent une élégance immaculée', '+3 HEURES': 'Santal blanc et cachemire : un sillage de pureté absolue' }
  },
};

/* ─── DETECT FILE:// MODE ─── */
const IS_FILE_PROTOCOL = window.location.protocol === 'file:';
/* VMAX FIX 2.5 — chemins same-origin pour fonctionner dev + prod derrière reverse proxy */
const API_URL = IS_FILE_PROTOCOL ? null : '/api';

/* ═══════════════════════════════════════════════════════
   VMAX — Objet global : API helper + Analytics + State
   ═══════════════════════════════════════════════════════ */
const VMAX = {
  IS_OFFLINE: IS_FILE_PROTOCOL,
  API_BASE:   IS_FILE_PROTOCOL ? null : '',

  /* ─── Appel API centralisé ─── */
  async api(endpoint, options = {}) {
    if (VMAX.IS_OFFLINE) return null;
    const token = localStorage.getItem('vmaxToken');
    try {
      const res = await fetch(VMAX.API_BASE + endpoint, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
          ...(options.headers || {}),
        },
        signal: options.signal || AbortSignal.timeout(10000),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      return res.json();
    } catch (err) {
      if (err.name === 'AbortError' || err.name === 'TimeoutError') throw err;
      console.warn(`[VMAX.api] ${endpoint}:`, err.message);
      throw err;
    }
  },
};

/* ═══════════════════════════════════════════════════════
   ANALYTICS — Tracking comportemental
   ═══════════════════════════════════════════════════════ */
const Analytics = (() => {
  /* Session ID persistant pour la durée de la visite */
  const session = (() => {
    let s = sessionStorage.getItem('vmaxSession');
    if (!s) { s = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); sessionStorage.setItem('vmaxSession', s); }
    return s;
  })();

  async function track(event, data = {}) {
    /* Stockage local (toujours disponible) */
    try {
      const local = JSON.parse(localStorage.getItem('vmaxAnalytics') || '[]');
      local.push({ event, data, ts: Date.now() });
      if (local.length > 300) local.splice(0, local.length - 300);
      localStorage.setItem('vmaxAnalytics', JSON.stringify(local));
    } catch {}

    /* Envoi backend si online — fire-and-forget */
    if (!IS_FILE_PROTOCOL) {
      fetch(API_URL + '/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, data, page: window.location.pathname, session_id: session }),
      }).catch(() => {});
    }
  }

  return { track, session };
})();

/* ══════════════════════════════════════════════
   INITIALIZATION
   ══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', async () => {
  window.scrollTo(0, 0);

  if (!IS_FILE_PROTOCOL) handleGoogleCallback();

  initLoader();
  initCursor();
  initNavbar();
  initHamburger();
  renderProducts('all');
  renderTestimonials();
  initPyramide();
  initSearch();
  initReveal();
  initCounters();
  initVideo();
  initCookieBanner();
  initAuth();
  initWishlistDrawer();
  initStoresModal();
  initClubAnimations();
  initFooter();
  /* VMAX FIX BUG1 — vérifier le token & ouvrir le modal si nécessaire */
  checkExistingLogin();
  updateCartCount();
  updateWishlistCount();

  document.getElementById('btnCheckout')?.addEventListener('click', () => {
    if (!cart.length) { showToast('Votre panier est vide.', 'warning'); return; }
    localStorage.setItem('vmaxCart', JSON.stringify(cart));
    Analytics.track('checkout_start', { items: cart.length, total: cart.reduce((s,c)=>s+(c.price||0)*(c.qty||1),0) });
    window.location.href = 'checkout.html';
  });

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      e.preventDefault();
      document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeCart();
      closeMobile();
      closeAuth();
      closeWishlist();
    }
  });
});

/* ─── LOADER ─── */
function initLoader() {
  setTimeout(() => document.getElementById('loader')?.classList.add('hidden'), 2500);
}

/* ─── CURSOR ─── */
function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring || window.innerWidth <= 768) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  });
  (function followRing() {
    rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(followRing);
  })();

  const hoverSel = 'a, button, input, select, .product-card, .coffret-card, .insta-item';
  const bindHover = el => {
    if (el.dataset.cursorBound) return;
    el.dataset.cursorBound = '1';
    el.addEventListener('mouseenter', () => { dot.classList.add('hover'); ring.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('hover'); ring.classList.remove('hover'); });
  };
  document.querySelectorAll(hoverSel).forEach(bindHover);
  new MutationObserver(() => document.querySelectorAll(hoverSel).forEach(bindHover))
    .observe(document.body, { childList: true, subtree: true });
}

/* ─── NAVBAR ─── */
function initNavbar() {
  const nav = document.getElementById('navbar');
  const btt = document.getElementById('backToTop');
  const bar = document.getElementById('vmaxScrollBar');
  const sticky = document.getElementById('vmaxStickyCart');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav?.classList.toggle('scrolled', y > 60);
    btt?.classList.toggle('visible', y > 500);

    if (bar) {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      bar.style.width = (isFinite(pct) ? pct : 0) + '%';
    }
    if (sticky) {
      const c = JSON.parse(localStorage.getItem('vmaxCart') || '[]');
      const isMobile = window.innerWidth <= 768;
      sticky.style.display = (isMobile && y > 600 && c.length) ? 'flex' : 'none';
      if (c.length) {
        const count = c.reduce((s, i) => s + (i.qty || 1), 0);
        const total = c.reduce((s, i) => s + (i.price * (i.qty || 1)), 0);
        const cEl = document.getElementById('stickyCartCount');
        const tEl = document.getElementById('stickyCartTotal');
        if (cEl) cEl.textContent = count;
        if (tEl) tEl.textContent = total.toLocaleString('fr-FR');
      }
    }
  }, { passive: true });
}

/* ─── HAMBURGER ─── */
function initHamburger() {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  btn?.addEventListener('click', () => {
    const open = btn.classList.toggle('active');
    menu?.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    menu?.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
}
function closeMobile() {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  btn?.classList.remove('active');
  menu?.classList.remove('open');
  btn?.setAttribute('aria-expanded', 'false');
  menu?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* ─── PRODUCTS ─── */
function catLabel(cat) {
  return { intense: 'Intense', boise: 'Boisé', oriental: 'Oriental', frais: 'Frais' }[cat] || cat;
}

function renderProducts(cat) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  /* VMAX FIX BUG3 — Déduplication systématique avant affichage */
  const seen = new Set();
  const dedupProducts = products.filter(p => {
    if (seen.has(p.id)) {
      console.warn(`VMAX: produit en doublon ignoré — id ${p.id} (${p.name})`);
      return false;
    }
    seen.add(p.id);
    return true;
  });

  const filtered = cat === 'all' ? dedupProducts : dedupProducts.filter(p => p.category === cat);

  if (!filtered.length) {
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--txt-s);padding:40px">Aucun parfum dans cette catégorie.</p>';
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const lowStock = p.stock <= 5;
    const outStock = p.stock === 0;
    return `
    <div class="product-card reveal visible" data-id="${p.id}"
         onclick="if(!event.target.closest('button'))location.href='product.html?id=${p.id}'" style="cursor:pointer">
      <div class="card-img">
        <img src="${p.img}" alt="VMAX ${p.name}" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=400&q=60'" />
        <div class="card-overlay">
          ${outStock
            ? `<span style="font-family:var(--font-display);letter-spacing:2px;color:#fff;font-size:13px;">ÉPUISÉ</span>`
            : `<button class="btn-primary" onclick="event.stopPropagation();addToCart({id:${p.id},name:'${p.name.replace(/'/g,"\\'")} (50 ML)',price:${p.price},img:'${p.img}',sub:'${p.sub.replace(/'/g,"\\'")} · 50 ML',variant:'50 ML'})">AJOUTER</button>`
          }
        </div>
        ${p.tag  ? `<span class="card-tag">${p.tag}</span>` : ''}
        ${lowStock && !outStock ? `<span class="card-tag" style="top:auto;bottom:12px;left:12px;background:rgba(154,123,79,0.9);">⚡ ${p.stock} restants</span>` : ''}
        <button class="card-wishlist ${wishlist.includes(p.id) ? 'liked' : ''}"
                onclick="event.stopPropagation();toggleWishlist(${p.id}, this)" aria-label="Favoris">
          <svg width="18" height="18" viewBox="0 0 24 24"
               fill="${wishlist.includes(p.id) ? 'currentColor' : 'none'}"
               stroke="currentColor" stroke-width="1.5">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>
      <div class="card-info">
        <div class="card-name">VMAX ${p.name}</div>
        <div class="card-sub">${p.sub}</div>
        <div class="card-bottom">
          <div class="card-price">${p.price.toLocaleString('fr-FR')} MAD</div>
          <div class="card-stars">${'★'.repeat(p.rating)}${'☆'.repeat(5 - p.rating)}</div>
        </div>
      </div>
    </div>`;
  }).join('');
}

function filterProducts(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn?.classList.add('active');
  document.querySelectorAll('.product-card').forEach(c => c.classList.add('fade-out'));
  setTimeout(() => renderProducts(cat), 280);
}

/* ─── BESTSELLER ─── */
function selectSize(btn) {
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const priceEl = document.getElementById('bestPrice');
  if (priceEl) {
    priceEl.style.opacity = '0';
    priceEl.style.transform = 'translateY(6px)';
    setTimeout(() => {
      priceEl.textContent = btn.dataset.price;
      priceEl.style.opacity = '1';
      priceEl.style.transform = 'translateY(0)';
      priceEl.style.transition = 'opacity .25s,transform .25s';
    }, 180);
  }
}

/* ─── WISHLIST ─── */
function toggleWishlist(id, btn) {
  const idx = wishlist.indexOf(id);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    btn?.classList.remove('liked');
    btn?.querySelector('svg')?.setAttribute('fill', 'none');
    showToast('Retiré des favoris', 'info');
  } else {
    wishlist.push(id);
    btn?.classList.add('liked');
    btn?.querySelector('svg')?.setAttribute('fill', 'currentColor');
    showToast('Ajouté aux favoris', 'success');
  }
  localStorage.setItem('vmaxWishlist', JSON.stringify(wishlist));
  updateWishlistCount();
  renderWishlist();
}

function updateWishlistCount() {
  const el = document.getElementById('wishlistCount');
  if (!el) return;
  el.textContent = wishlist.length;
  el.classList.toggle('visible', wishlist.length > 0);
}

/* ─── WISHLIST DRAWER ─── */
function initWishlistDrawer() {
  document.getElementById('btnWishlistNav')?.addEventListener('click', openWishlist);
}

function openWishlist() {
  const d = document.getElementById('wishlistDrawer');
  d?.classList.add('open');
  d?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  renderWishlist();
}

function closeWishlist() {
  const d = document.getElementById('wishlistDrawer');
  d?.classList.remove('open');
  d?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderWishlist() {
  const body = document.getElementById('wishlistBody');
  if (!body) return;
  if (!wishlist.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🤍</div>
        <div class="cart-empty-text">Aucun favori</div>
        <button class="btn-primary" onclick="closeWishlist();document.getElementById('collection')?.scrollIntoView({behavior:'smooth'})">DÉCOUVRIR</button>
      </div>`;
    return;
  }
  const items = products.filter(p => wishlist.includes(p.id));
  body.innerHTML = items.map(p => `
    <div class="cart-item">
      <img src="${p.img}" alt="${p.name}" class="cart-item-img"
           onerror="this.src='https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=80&q=60'" />
      <div class="cart-item-info">
        <div class="cart-item-name">VMAX ${p.name}</div>
        <div class="cart-item-sub">${p.sub}</div>
        <div class="cart-item-price">${p.price.toLocaleString('fr-FR')} MAD</div>
        <div class="cart-item-qty" style="margin-top:10px;gap:8px">
          <button class="btn-primary" style="padding:8px 16px;font-size:12px;clip-path:none"
                  onclick="addToCart({id:${p.id},name:'${p.name.replace(/'/g,"\\'")} (50 ML)',price:${p.price},img:'${p.img}',sub:'${p.sub.replace(/'/g,"\\'")} · 50 ML',variant:'50 ML'});closeWishlist()">
            AJOUTER AU PANIER
          </button>
          <button class="cart-item-remove" onclick="toggleWishlist(${p.id}, null)">Retirer</button>
        </div>
      </div>
    </div>`).join('');
}

/* ─── CART ─── */
/* Clé unique panier : id + variant (volume). Deux variantes du même
   parfum (ex. 30 ML vs 50 ML) sont des lignes distinctes. */
function cartKey(c) { return `${c.id}|${(c.variant || '').trim()}`; }
function sameCartItem(a, b) {
  return a.id === b.id && (a.variant || '').trim() === (b.variant || '').trim();
}

function addToCart(item) {
  const prod = products.find(p => p.id === item.id);
  if (prod && prod.stock === 0) {
    showToast(`${item.name} est épuisé.`, 'error'); return;
  }
  const existing = cart.find(c => sameCartItem(c, item));
  const maxQty = prod?.stock || 99;
  if (existing) {
    if (existing.qty >= maxQty) {
      showToast(`Stock maximum atteint pour ${item.name}.`, 'warning'); return;
    }
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  saveCart();
  renderCart();
  openCart();
  showToast(`${item.name} ajouté au panier`, 'cart');
  Analytics.track('add_to_cart', { id: item.id, name: item.name, price: item.price, variant: item.variant || '' });
}

function removeFromCart(key) {
  /* Rétro-compat : si on reçoit un number (ancien appel par id seul), on retire toutes les variantes de cet id. */
  if (typeof key === 'number') { cart = cart.filter(c => c.id !== key); }
  else { cart = cart.filter(c => cartKey(c) !== key); }
  saveCart();
  renderCart();
  showToast('Article retiré', 'info');
}

function changeQty(key, delta) {
  let item;
  if (typeof key === 'number') item = cart.find(c => c.id === key);
  else item = cart.find(c => cartKey(c) === key);
  if (!item) return;
  const prod = products.find(p => p.id === item.id);
  const maxQty = prod?.stock || 99;
  const newQty = Math.max(1, (item.qty || 1) + delta);
  if (delta > 0 && newQty > maxQty) {
    showToast('Stock maximum atteint.', 'warning'); return;
  }
  item.qty = newQty;
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem('vmaxCart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (!el) return;
  const total = cart.reduce((s, c) => s + (c.qty || 1), 0);
  el.textContent = total;
  el.classList.toggle('visible', total > 0);

  /* Badge pulse animation */
  if (total > 0) {
    el.classList.remove('pulse-badge');
    void el.offsetWidth;
    el.classList.add('pulse-badge');
  }
}

function renderCart() {
  const body   = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');
  if (!body) return;

  if (!cart.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛍️</div>
        <div class="cart-empty-text">Votre panier est vide</div>
        <button class="btn-primary"
                onclick="closeCart();document.getElementById('collection')?.scrollIntoView({behavior:'smooth'})">
          DÉCOUVRIR
        </button>
      </div>`;
    if (footer) footer.hidden = true;
    return;
  }

  body.innerHTML = cart.map(c => {
    const k = cartKey(c).replace(/'/g, "\\'");
    return `
    <div class="cart-item">
      <img src="${c.img}" alt="${c.name}" class="cart-item-img"
           onerror="this.src='https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=80&q=60'" />
      <div class="cart-item-info">
        <div class="cart-item-name">VMAX ${c.name}</div>
        <div class="cart-item-sub">${c.sub || ''}</div>
        <div class="cart-item-price">${((c.price || 0) * (c.qty || 1)).toLocaleString('fr-FR')} MAD</div>
        <div class="cart-item-qty">
          <button class="cart-qty-btn" onclick="changeQty('${k}',-1)">−</button>
          <span>${c.qty || 1}</span>
          <button class="cart-qty-btn" onclick="changeQty('${k}',1)">+</button>
          <button class="cart-item-remove" onclick="removeFromCart('${k}')">Supprimer</button>
        </div>
      </div>
    </div>`;
  }).join('');

  const total = cart.reduce((s, c) => s + c.price * (c.qty || 1), 0);
  const cartTotalEl = document.getElementById('cartTotal');
  if (cartTotalEl) cartTotalEl.textContent = total.toLocaleString('fr-FR') + ' MAD';
  if (footer) footer.hidden = false;
}

function openCart() {
  const d = document.getElementById('cartDrawer');
  d?.classList.add('open');
  d?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  renderCart();
}

function closeCart() {
  const d = document.getElementById('cartDrawer');
  d?.classList.remove('open');
  d?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.getElementById('navCart')?.addEventListener('click', openCart);

/* ─── TESTIMONIALS ─── */
let testiIdx = 0;
let testiTimer;

function renderTestimonials() {
  const slider = document.getElementById('testiSlider');
  const dots   = document.getElementById('testiDots');
  if (!slider) return;

  slider.innerHTML = testimonials.map(t => `
    <div class="testi-card">
      <span class="testi-quote">"</span>
      <p class="testi-text">${t.text}</p>
      <div class="testi-author">
        <div class="testi-avatar">${t.initials}</div>
        <div>
          <div class="testi-name">${t.name}</div>
          <div class="testi-loc">${t.loc}</div>
          <div class="testi-stars">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
        </div>
      </div>
    </div>`).join('');

  if (dots) {
    dots.innerHTML = testimonials.map((_, i) =>
      `<button class="testi-dot ${i === 0 ? 'active' : ''}"
               onclick="goToTestiIdx(${i})" aria-label="Témoignage ${i + 1}"></button>`
    ).join('');
  }
  startTestiAuto();
}

function goToTesti(dir) {
  testiIdx = (testiIdx + dir + testimonials.length) % testimonials.length;
  scrollTesti(); resetTestiAuto();
}
function goToTestiIdx(idx) {
  testiIdx = idx; scrollTesti(); resetTestiAuto();
}
function scrollTesti() {
  const slider = document.getElementById('testiSlider');
  const card   = slider?.querySelector('.testi-card');
  if (!slider || !card) return;
  slider.scrollTo({ left: testiIdx * (card.offsetWidth + 24), behavior: 'smooth' });
  document.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === testiIdx));
}
function startTestiAuto() { testiTimer = setInterval(() => goToTesti(1), 5000); }
function resetTestiAuto()  { clearInterval(testiTimer); startTestiAuto(); }

/* ─── PYRAMIDE OLFACTIVE ─── */
function initPyramide() {
  const select = document.getElementById('pyramideSelect');
  if (!select) return;
  Object.keys(PYRAMIDE).forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = `VMAX ${name}`;
    select.appendChild(opt);
  });
  select.addEventListener('change', () => updatePyramide(select.value));
  updatePyramide(Object.keys(PYRAMIDE)[0]);
}

function updatePyramide(key) {
  const p = PYRAMIDE[key];
  if (!p) return;
  const section = document.getElementById('pyramideContent');
  if (!section) return;
  section.style.opacity = '0';
  section.style.transform = 'translateY(10px)';

  setTimeout(() => {
    const img  = document.getElementById('pyramideImg');
    const desc = document.getElementById('pyramideDesc');
    if (img)  { img.src  = p.img;  img.alt = `VMAX ${key}`; }
    if (desc)   desc.textContent = p.desc;

    document.getElementById('notesTete').innerHTML  = p.top.map(n   => `<span class="note-badge top">${n}</span>`).join('');
    document.getElementById('notesCoeur').innerHTML = p.heart.map(n => `<span class="note-badge heart">${n}</span>`).join('');
    document.getElementById('notesFond').innerHTML  = p.base.map(n  => `<span class="note-badge base">${n}</span>`).join('');

    const tl = document.getElementById('pyramideTimeline');
    if (tl) {
      tl.innerHTML = Object.entries(p.time).map(([time, txt]) =>
        `<div class="timeline-item"><div class="timeline-time">${time}</div><div class="timeline-text">${txt}</div></div>`
      ).join('');
    }
    section.style.transition = 'opacity .4s,transform .4s';
    section.style.opacity    = '1';
    section.style.transform  = 'translateY(0)';
  }, 240);
}

/* ─── SEARCH ─── */
function initSearch() {
  const input = document.getElementById('navSearchInput');
  const box   = document.getElementById('searchSuggestions');
  const clear = document.getElementById('searchClear');
  if (!input || !box) return;

  /* VMAX — Bloquer auto-complétion Chrome (technique définitive : readonly + remove au focus) */
  input.value = '';
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('autocomplete', 'one-time-code');  // type non-courant → ignoré par Chrome
  input.setAttribute('readonly', 'readonly');           // Chrome ne propose JAMAIS sur readonly
  /* Au premier focus / click : retirer readonly pour que l'utilisateur puisse saisir */
  const unlock = () => {
    input.removeAttribute('readonly');
    input.value = '';
  };
  input.addEventListener('focus', unlock, { once: true });
  input.addEventListener('mousedown', unlock, { once: true });
  input.addEventListener('touchstart', unlock, { once: true, passive: true });
  /* Re-vider plusieurs fois pour intercepter l'autofill différé */
  setTimeout(() => { input.value = ''; }, 100);
  setTimeout(() => { input.value = ''; }, 500);
  setTimeout(() => { input.value = ''; }, 1500);
  setTimeout(() => { input.value = ''; }, 3000);

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (clear) clear.hidden = !q;
    if (!q) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }

    const res = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.sub.toLowerCase().includes(q)  ||
      p.category.toLowerCase().includes(q)
    ).slice(0, 6);

    if (!res.length) { box.hidden = true; return; }

    box.innerHTML = res.map(p => `
      <div class="search-suggestion" role="option" tabindex="0"
           onclick="scrollToProduct(${p.id});clearSearch();"
           onkeydown="if(event.key==='Enter'){scrollToProduct(${p.id});clearSearch();}">
        <img src="${p.img}" alt="${p.name}" width="40" height="40" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=40&q=60'" />
        <div>
          <div class="sugg-name">VMAX ${p.name}</div>
          <div class="sugg-cat">${catLabel(p.category)} · ${p.price.toLocaleString('fr-FR')} MAD</div>
        </div>
      </div>`).join('');
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  });

  clear?.addEventListener('click', clearSearch);
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-search-wrap')) {
      box.hidden = true; input.setAttribute('aria-expanded', 'false');
    }
  });
}
function clearSearch() {
  const input = document.getElementById('navSearchInput');
  const box   = document.getElementById('searchSuggestions');
  const clear = document.getElementById('searchClear');
  if (input) input.value = '';
  if (box)   box.hidden  = true;
  if (clear) clear.hidden = true;
}
function scrollToProduct(id) {
  /* VMAX FIX — Ouvrir directement la page produit dédiée */
  if (id) {
    window.location.href = 'product.html?id=' + id;
  } else {
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ─── STORE BUTTON → ouvrir le modal boutiques ─── */
document.getElementById('btnStore')?.addEventListener('click', () => {
  if (typeof window.openStoresModal === 'function') window.openStoresModal();
});

/* ─── REVEAL ─── */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

/* ─── COUNTERS ─── */
function initCounters() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.counted) {
        e.target.dataset.counted = '1';
        animateCounter(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-num').forEach(el => obs.observe(el));
}
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const dur    = 2000;
  const start  = performance.now();
  (function tick(now) {
    const t    = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.floor(ease * target);
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  })(performance.now());
}

/* ─── VIDEO + bande audio VMAX ─── */
function initVideo() {
  const video = document.getElementById('videoFinale');
  const btnPP = document.getElementById('videoPlayPause');
  const btnMt = document.getElementById('videoMuteToggle');
  if (!video) return;

  /* ── Bande audio VMAX : audio1 → audio2 → pause 1s → loop ── */
  const audio1 = new Audio('./images/audio1.mp3');
  const audio2 = new Audio('./images/audio2.mp3');
  audio1.preload = 'auto';
  audio2.preload = 'auto';
  audio1.volume  = 0.85;
  audio2.volume  = 0.85;

  let audioActive   = false;     // L'utilisateur a-t-il activé le son ?
  let loopTimeout   = null;
  let currentTrack  = null;      // 'a1' | 'a2' | null

  function stopAudioChain() {
    audio1.pause(); audio2.pause();
    audio1.currentTime = 0;
    audio2.currentTime = 0;
    if (loopTimeout) { clearTimeout(loopTimeout); loopTimeout = null; }
    currentTrack = null;
  }

  function playA1() {
    if (!audioActive) return;
    currentTrack = 'a1';
    audio1.currentTime = 0;
    audio1.play().catch(() => {/* user gesture peut être requis */});
  }

  audio1.addEventListener('ended', () => {
    if (!audioActive) return;
    currentTrack = 'a2';
    audio2.currentTime = 0;
    audio2.play().catch(() => {});
  });

  audio2.addEventListener('ended', () => {
    if (!audioActive) return;
    /* Pause d'1 seconde puis relance audio1 */
    if (loopTimeout) clearTimeout(loopTimeout);
    loopTimeout = setTimeout(() => {
      loopTimeout = null;
      if (audioActive) playA1();
    }, 1000);
  });

  /* Play / Pause vidéo (inchangé) */
  btnPP?.addEventListener('click', () => {
    if (video.paused) {
      video.play().catch(() => {});
      document.getElementById('iconPlay').style.display = 'none';
      document.getElementById('iconPause').style.display = '';
      btnPP.setAttribute('aria-label', 'Mettre en pause');
    } else {
      video.pause();
      document.getElementById('iconPlay').style.display = '';
      document.getElementById('iconPause').style.display = 'none';
      btnPP.setAttribute('aria-label', 'Lire la vidéo');
    }
  });

  /* Toggle son : on garde la vidéo muette et on contrôle audio1+audio2 */
  btnMt?.addEventListener('click', () => {
    audioActive = !audioActive;

    /* La vidéo elle-même reste toujours muette (on remplace par notre bande) */
    video.muted = true;

    document.getElementById('iconMuted').style.display = audioActive ? 'none' : '';
    document.getElementById('iconSound').style.display = audioActive ? '' : 'none';
    btnMt.setAttribute('aria-label', audioActive ? 'Couper le son' : 'Activer le son');

    if (audioActive) {
      playA1();
    } else {
      stopAudioChain();
    }
  });

  /* IntersectionObserver : pause la vidéo ET la bande audio quand hors écran */
  const videoSection = document.querySelector('.vmax-video-finale');
  if (videoSection) {
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          video.play().catch(() => {});
          /* Reprend l'audio si l'utilisateur l'avait activé */
          if (audioActive && currentTrack === null) playA1();
        } else {
          video.pause();
          /* Suspend (sans reset) — on garde audioActive=true mais on stop les audios */
          if (audioActive) {
            audio1.pause(); audio2.pause();
            if (loopTimeout) { clearTimeout(loopTimeout); loopTimeout = null; }
            currentTrack = null;
          }
        }
      });
    }, { threshold: 0.25 }).observe(videoSection);
  }
}

/* ─── COOKIE ─── */
function initCookieBanner() {
  if (localStorage.getItem('vmaxCookies')) return;
  setTimeout(() => {
    const banner = document.getElementById('cookieBanner');
    if (banner) banner.hidden = false;
  }, 3500);
}
function acceptCookies() {
  localStorage.setItem('vmaxCookies', '1');
  const banner = document.getElementById('cookieBanner');
  if (!banner) return;
  banner.style.transition = 'transform .4s,opacity .4s';
  banner.style.transform  = 'translateY(100%)';
  banner.style.opacity    = '0';
  setTimeout(() => { banner.hidden = true; }, 400);
}

/* ─── NEWSLETTER ─── */
async function submitNewsletter() {
  const emailEl = document.getElementById('newsEmail');
  if (!emailEl) return;
  const val = emailEl.value.trim();
  if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    showToast('Veuillez entrer une adresse email valide.', 'error');
    return;
  }

  /* Mode offline (file://) → simulation */
  if (IS_FILE_PROTOCOL) {
    showToast('Merci ! Inscription simulée en mode offline.', 'success');
    emailEl.value = '';
    return;
  }

  /* Mode online → appel réel à l'API */
  try {
    const res = await fetch(API_URL + '/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: val }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message || 'Inscription confirmée ! Vérifiez votre boîte mail.', 'success', 5000);
      emailEl.value = '';
      Analytics.track('newsletter_subscribe', { email: val });
    } else {
      showToast(data.error || 'Une erreur est survenue.', 'error');
    }
  } catch (err) {
    showToast('Serveur inaccessible. Réessayez dans un instant.', 'error');
  }
}

/* ══════════════════════════════════════════════
   TOAST SYSTEM — TYPED (success/error/warning/info/cart)
   ══════════════════════════════════════════════ */
const TOAST_CONFIG = {
  success: { icon: '✓', color: '#2ecc71' },
  error:   { icon: '✕', color: '#CC0000' },
  warning: { icon: '⚠', color: '#f39c12' },
  info:    { icon: 'ℹ', color: '#3498db' },
  cart:    { icon: '🛒', color: '#9a7b4f' },
  default: { icon: '◆', color: '#CC0000' },
};

function showToast(msg, type = 'default', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const cfg   = TOAST_CONFIG[type] || TOAST_CONFIG.default;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <span class="toast-icon" style="color:${cfg.color}">${cfg.icon}</span>
    <span class="toast-msg">${msg}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(toast);
  /* force reflow for animation */
  void toast.offsetWidth;
  toast.classList.add('toast-visible');

  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

/* ══════════════════════════════════════════════
   AUTH SYSTEM
   ══════════════════════════════════════════════ */

/* VMAX FIX BUG1 — Vérification token au lancement + auto-ouverture auth */
async function checkExistingLogin() {
  /* VMAX FIX BUG2 — Skip si l'utilisateur vient de passer commande (dans les 5 dernières minutes) */
  try {
    const justOrdered = sessionStorage.getItem('vmaxJustOrdered');
    if (justOrdered && (Date.now() - parseInt(justOrdered, 10)) < 5 * 60 * 1000) {
      sessionStorage.removeItem('vmaxJustOrdered');
      return;
    }
    if (justOrdered) sessionStorage.removeItem('vmaxJustOrdered');

    /* VMAX FIX BUG2bis — Pendant la même session de navigation,
       si l'utilisateur a déjà vu (ou fermé) le modal d'auth,
       ne pas le rouvrir à chaque retour sur index.html.
       Le flag est posé dès la première ouverture du modal (cf. setTimeout plus bas). */
    if (sessionStorage.getItem('vmaxAuthShownThisSession') === '1') {
      return;
    }
  } catch {}

  const token = localStorage.getItem('vmaxToken');
  let user = null;
  try { user = JSON.parse(localStorage.getItem('vmaxUser')); } catch { user = null; }

  const setLoggedInUI = (u) => {
    const nav = document.getElementById('navAccount');
    if (nav) nav.style.color = 'var(--red)';
    if (u) console.log(`✅ Session VMAX active : ${u.prenom || ''}`);
  };
  const setLoggedOutUI = () => {
    const nav = document.getElementById('navAccount');
    if (nav) nav.style.color = '';
  };

  // Mode offline (file://) : si token présent → on fait confiance, sinon → rien
  if (IS_FILE_PROTOCOL) {
    if (user) setLoggedInUI(user);
    return;
  }

  // Mode online : vérifier le token via l'API
  if (token) {
    try {
      const res = await fetch(API_URL + '/me', {
        headers: { 'Authorization': 'Bearer ' + token },
        signal: AbortSignal.timeout(5000),
      });

      if (res.ok) {
        const data = await res.json();
        // Token valide — mettre à jour le user en localStorage
        const validUser = data.user || user;
        if (validUser) localStorage.setItem('vmaxUser', JSON.stringify(validUser));
        setLoggedInUI(validUser);
        return; // Connecté, ne pas ouvrir le modal
      }

      // Token invalide (401) ou expiré → nettoyer et ouvrir le modal
      localStorage.removeItem('vmaxToken');
      localStorage.removeItem('vmaxUser');
      setLoggedOutUI();
    } catch {
      // Serveur inaccessible → garder la session si user existe (mode dégradé)
      if (user) { setLoggedInUI(user); return; }
    }
  }

  // Aucun token valide → ouvrir automatiquement le modal de connexion (UNE seule fois par session)
  setTimeout(() => {
    if (typeof window._vmaxOpenAuth === 'function') {
      try { sessionStorage.setItem('vmaxAuthShownThisSession', '1'); } catch {}
      window._vmaxOpenAuth(1);
    }
  }, 800);
}

let otpTimer;
let currentAuthEmail = '';
let authLoading = false;

async function apiCall(endpoint, data) {
  /* Offline / file:// mode */
  if (IS_FILE_PROTOCOL || !API_URL) {
    console.warn(`[VMAX] Mode fichier : appel API simulé → ${endpoint}`);
    return { error: 'OFFLINE' };
  }
  try {
    const headers = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('vmaxToken');
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res  = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST', headers, body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000),
    });
    const json = await res.json();
    return res.ok ? json : { error: json.error || 'Erreur serveur.', ...json };
  } catch (err) {
    if (err.name === 'AbortError') return { error: 'Délai dépassé. Réessayez.', offline: true };
    return { error: 'Serveur inaccessible.', offline: true };
  }
}

function setAuthLoading(loading) {
  authLoading = loading;
  document.querySelectorAll('.auth-btn.primary').forEach(btn => {
    btn.disabled = loading;
    if (loading) {
      btn.dataset.originalText = btn.textContent;
      btn.innerHTML = '<span class="auth-spinner"></span>CHARGEMENT...';
    } else {
      btn.textContent = btn.dataset.originalText || btn.textContent;
    }
  });
}

function showDevCode(code) {
  const banner = document.getElementById('devCodeBanner');
  const value  = document.getElementById('devCodeValue');
  if (banner && value && code) {
    value.textContent = code;
    banner.hidden = false;
    showToast(`Code de vérification : ${code}`, 'info', 12000);
  }
}
function hideDevCode() {
  const banner = document.getElementById('devCodeBanner');
  if (banner) banner.hidden = true;
}

function showAuthError(msg) {
  const el = document.getElementById('authError');
  if (el) {
    el.textContent = msg;
    el.hidden = false;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}
function clearAuthError() {
  const el = document.getElementById('authError');
  if (el) { el.hidden = true; el.textContent = ''; }
}

function initAuth() {
  window._vmaxOpenAuth = function(stateNum) {
    const sm = document.getElementById('storeModal');
    if (sm) sm.hidden = true;
    const ov = document.getElementById('authOverlay');
    if (!ov) return;
    ov.hidden = false;
    ov.classList.remove('fade-out');
    showAuthState(stateNum);
    clearAuthError();
  };

  window._vmaxCloseAuth = function(andScroll) {
    const ov = document.getElementById('authOverlay');
    if (!ov) return;
    /* Always close the store modal too — prevents z-index trap */
    document.body.style.overflow = '';
    if (localStorage.getItem('vmaxToken')) {
      sessionStorage.setItem('vmaxWelcomeDismissed', '1');
    }
    ov.classList.add('fade-out');
    setTimeout(() => {
      ov.hidden = true;
      ov.classList.remove('fade-out');
      clearInterval(otpTimer);
      setAuthLoading(false);
      hideDevCode();
      clearAuthError();
      if (andScroll) {
        document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 480);
  };

  /* Nav account click */
  document.getElementById('navAccount')?.addEventListener('click', async () => {
    const sm = document.getElementById('storeModal');
    if (sm) sm.hidden = true;

    const token = localStorage.getItem('vmaxToken');
    const user  = localStorage.getItem('vmaxUser');

    if (token && user) {
      const u = JSON.parse(user);
      if (sessionStorage.getItem('vmaxWelcomeDismissed')) {
        /* Already welcomed — just show a toast, don't re-open the modal */
        showToast(`Connecté en tant que ${u.prenom} ${u.nom}`, 'success');
        return;
      }
      /* Verify token if online */
      if (!IS_FILE_PROTOCOL && API_URL) {
        try {
          const res = await fetch(`${API_URL}/me`, {
            headers: { 'Authorization': `Bearer ${token}` },
            signal: AbortSignal.timeout(4000),
          });
          if (res.ok) {
            const data = await res.json();
            document.getElementById('authUserName').textContent = data.user.prenom.toUpperCase();
            _vmaxOpenAuth(4); return;
          } else {
            localStorage.removeItem('vmaxToken');
            localStorage.removeItem('vmaxUser');
            sessionStorage.removeItem('vmaxWelcomeDismissed');
            document.getElementById('navAccount').style.color = '';
          }
        } catch {
          /* Server down — show from cache */
          document.getElementById('authUserName').textContent = u.prenom.toUpperCase();
          _vmaxOpenAuth(4); return;
        }
      } else {
        /* Offline / file:// — show from cache */
        document.getElementById('authUserName').textContent = u.prenom.toUpperCase();
        _vmaxOpenAuth(4); return;
      }
    }
    _vmaxOpenAuth(1);
    clearAuthForms();
  });

  document.getElementById('authClose')?.addEventListener('click', closeAuth);
  document.getElementById('authOverlay')?.addEventListener('click', e => {
    if (e.target.id === 'authOverlay') closeAuth();
  });

  /* OTP inputs */
  document.querySelectorAll('.otp-digit').forEach((inp, i, arr) => {
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/\D/, '');
      if (inp.value && i < arr.length - 1) arr[i + 1].focus();
      inp.classList.toggle('filled', !!inp.value);
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !inp.value && i > 0) arr[i - 1].focus();
    });
    inp.addEventListener('paste', e => {
      e.preventDefault();
      const d = (e.clipboardData.getData('text')).replace(/\D/g, '').slice(0, 6);
      [...d].forEach((ch, j) => {
        if (arr[i + j]) { arr[i + j].value = ch; arr[i + j].classList.add('filled'); }
      });
      if (d.length === 6) verifyOTP();
    });
  });

  /* Real-time field validation */
  ['loginEmail','loginPass','regFirst','regLast','regEmail','regPass','regPassConfirm'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => {
      if (el.required && !el.value.trim()) { el.classList.add('error'); el.classList.remove('valid'); }
      else if (el.type === 'email' && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) { el.classList.add('error'); }
      else if (el.value.trim()) { el.classList.remove('error'); el.classList.add('valid'); }
    });
    el.addEventListener('input', () => { el.classList.remove('error'); clearAuthError(); });
  });

  /* Restore session */
  const token = localStorage.getItem('vmaxToken');
  const user  = localStorage.getItem('vmaxUser');
  if (token && user) {
    const u = JSON.parse(user);
    document.getElementById('navAccount').style.color = 'var(--red)';
    console.log(`✅ Session VMAX active : ${u.prenom}`);
  }
}

function clearAuthForms() {
  ['loginEmail','loginPass','regFirst','regLast','regEmail','regPass','regPassConfirm'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('error','valid'); }
  });
  document.querySelectorAll('.otp-digit').forEach(inp => { inp.value = ''; inp.classList.remove('filled'); });
  const cgv = document.getElementById('regCGV');
  if (cgv) cgv.checked = false;
}

function showAuthState(n) {
  document.querySelectorAll('.auth-state').forEach(s => s.hidden = true);
  const map = { 1:'authLogin', 2:'authRegister', 3:'authOTP', 4:'authSuccess', 5:'authForgot', 6:'authReset' };
  const el  = document.getElementById(map[n]);
  if (el) el.hidden = false;
  if (n === 3) startOTPTimer();
}

function closeAuth()           { _vmaxCloseAuth(false); }
function discoverCollection()  { _vmaxCloseAuth(true);  }

/* LOGIN */
async function handleLogin() {
  if (authLoading) return;
  clearAuthError();
  const email = document.getElementById('loginEmail')?.value?.trim();
  const pass  = document.getElementById('loginPass')?.value;

  if (!email || !pass) { showAuthError('Veuillez remplir tous les champs.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAuthError('Adresse email invalide.'); return; }

  /* Offline / demo mode */
  if (IS_FILE_PROTOCOL) {
    showAuthError('⚡ Mode démo : le serveur backend n\'est pas actif. Utilisez le bouton Google pour tester.');
    return;
  }

  setAuthLoading(true);
  const result = await apiCall('/login', { email, password: pass });
  setAuthLoading(false);

  if (result.offline) { showAuthError('Serveur inaccessible. Vérifiez que le backend est démarré.'); return; }
  if (result.error === 'OFFLINE') { showAuthError('Mode hors-ligne : authentification indisponible.'); return; }
  if (result.error) {
    if (result.needsVerification) {
      currentAuthEmail = email;
      document.getElementById('otpEmail').textContent = result.email;
      showAuthState(3);
      if (result.devCode) showDevCode(result.devCode);
    } else {
      showAuthError(result.error);
      document.getElementById('loginPass')?.classList.add('error');
    }
    return;
  }
  loginSuccess(result);
}

/* REGISTER */
async function handleRegister() {
  if (authLoading) return;
  clearAuthError();
  const prenom  = document.getElementById('regFirst')?.value?.trim();
  const nom     = document.getElementById('regLast')?.value?.trim();
  const email   = document.getElementById('regEmail')?.value?.trim();
  const pass    = document.getElementById('regPass')?.value;
  const confirm = document.getElementById('regPassConfirm')?.value;
  const cgv     = document.getElementById('regCGV')?.checked;

  if (!prenom || !nom || !email || !pass || !confirm) { showAuthError('Veuillez remplir tous les champs.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))     { showAuthError('Adresse email invalide.'); return; }
  if (pass.length < 6)                                { showAuthError('Le mot de passe doit contenir au moins 6 caractères.'); return; }
  if (pass !== confirm)                               { showAuthError('Les mots de passe ne correspondent pas.'); document.getElementById('regPassConfirm')?.classList.add('error'); return; }
  if (!cgv)                                           { showAuthError('Vous devez accepter les CGV pour continuer.'); return; }

  if (IS_FILE_PROTOCOL) { showAuthError('⚡ Mode démo : le serveur backend n\'est pas actif.'); return; }

  setAuthLoading(true);
  const result = await apiCall('/register', { prenom, nom, email, password: pass });
  setAuthLoading(false);

  if (result.offline) { showAuthError('Serveur inaccessible.'); return; }
  if (result.error)   { showAuthError(result.error); return; }

  currentAuthEmail = email;
  document.getElementById('otpEmail').textContent = result.email;
  showAuthState(3);
  if (result.devCode) showDevCode(result.devCode);
  else showToast('Code envoyé à votre email.', 'info', 5000);
}

/* VERIFY OTP */
async function verifyOTP() {
  if (authLoading) return;
  const digits = [...document.querySelectorAll('.otp-digit')].map(i => i.value).join('');
  if (digits.length < 6) { showToast('Entrez les 6 chiffres du code.', 'warning'); return; }

  if (IS_FILE_PROTOCOL) { showToast('Mode démo — serveur requis.', 'warning'); return; }

  setAuthLoading(true);
  const result = await apiCall('/verify-email', { email: currentAuthEmail, code: digits });
  setAuthLoading(false);

  if (result.error) {
    showToast(result.error === 'OFFLINE' ? 'Serveur inaccessible.' : result.error, 'error');
    document.querySelectorAll('.otp-digit').forEach(inp => { inp.value = ''; inp.classList.remove('filled'); });
    document.querySelector('.otp-digit')?.focus();
    return;
  }
  loginSuccess(result);
}

/* RESEND OTP */
async function resendOTP() {
  if (authLoading) return;
  setAuthLoading(true);
  const result = await apiCall('/resend-code', { email: currentAuthEmail });
  setAuthLoading(false);
  if (result.error) { showToast('Erreur lors du renvoi.', 'error'); return; }
  showToast('Nouveau code envoyé !', 'success');
  startOTPTimer();
  if (result.devCode) showDevCode(result.devCode);
}

function startOTPTimer() {
  let countdown = 45;
  const el = document.getElementById('otpCountdown');
  const resendBtn = document.getElementById('btnResend');
  if (resendBtn) { resendBtn.disabled = true; resendBtn.style.display = 'none'; }
  if (el) el.textContent = countdown;
  clearInterval(otpTimer);
  otpTimer = setInterval(() => {
    countdown--;
    if (el) el.textContent = countdown;
    if (countdown <= 0) {
      clearInterval(otpTimer);
      if (resendBtn) { resendBtn.disabled = false; resendBtn.style.display = ''; }
    }
  }, 1000);
}

/* FORGOT PASSWORD */
async function handleForgotPassword() {
  clearAuthError();
  const email = document.getElementById('forgotEmail')?.value?.trim();
  if (!email) { showAuthError('Entrez votre adresse email.'); return; }
  if (IS_FILE_PROTOCOL) { showAuthError('Mode démo — serveur requis.'); return; }
  setAuthLoading(true);
  const result = await apiCall('/forgot-password', { email });
  setAuthLoading(false);
  if (result.error) { showAuthError(result.error); return; }
  currentAuthEmail = email;
  showToast('Si un compte existe, un code a été envoyé.', 'info');
  showAuthState(6);
  if (result.devCode) showToast(`Code de réinitialisation : ${result.devCode}`, 'info', 15000);
}

/* RESET PASSWORD */
async function handleResetPassword() {
  clearAuthError();
  const code        = document.getElementById('resetCode')?.value?.trim();
  const newPass     = document.getElementById('resetNewPass')?.value;
  const confirmPass = document.getElementById('resetConfirmPass')?.value;
  if (!code || !newPass || !confirmPass) { showAuthError('Remplissez tous les champs.'); return; }
  if (newPass.length < 6) { showAuthError('6 caractères minimum.'); return; }
  if (newPass !== confirmPass) { showAuthError('Les mots de passe ne correspondent pas.'); return; }
  setAuthLoading(true);
  const result = await apiCall('/reset-password', { email: currentAuthEmail, code, newPassword: newPass });
  setAuthLoading(false);
  if (result.error) { showAuthError(result.error); return; }
  showToast('Mot de passe mis à jour !', 'success');
  showAuthState(1);
}

/* GOOGLE OAUTH */
function simulateGoogle() {
  if (IS_FILE_PROTOCOL) {
    showToast('Connexion Google en cours...', 'info', 1800);
    setTimeout(() => {
      const demoUser = { prenom: 'Amine', nom: 'Demo', email: 'demo@vmax.ma' };
      localStorage.setItem('vmaxUser', JSON.stringify(demoUser));
      localStorage.setItem('vmaxToken', 'demo-token-' + Date.now());
      sessionStorage.setItem('vmaxWelcomeDismissed', '1');
      document.getElementById('navAccount').style.color = 'var(--red)';
      _vmaxCloseAuth(false);
      showToast(`Bienvenue, ${demoUser.prenom} !`, 'success');
    }, 1200);
    return;
  }
  showToast('Redirection vers Google...', 'info');
  window.location.href = `${API_URL}/auth/google`;
}

function handleGoogleCallback() {
  const params = new URLSearchParams(window.location.search);

  // VMAX FIX BUG1 — Nouveau flux OTP : email envoyé, ouvrir l'écran OTP
  if (params.get('google_pending') === 'true') {
    const email  = decodeURIComponent(params.get('email')  || '');
    const prenom = decodeURIComponent(params.get('prenom') || '');
    window.history.replaceState({}, '', window.location.pathname);

    window._vmaxPendingUser = { email, prenom, via: 'google' };
    currentAuthEmail = email;

    if (typeof window._vmaxOpenAuth === 'function') window._vmaxOpenAuth(3);

    const masked = email ? (email.split('@')[0].slice(0, 3) + '***@' + (email.split('@')[1] || '')) : '';
    const otpEmailEl = document.getElementById('otpEmail');
    if (otpEmailEl) otpEmailEl.textContent = masked;

    setTimeout(() => showToast(`📧 Code envoyé à ${masked}`, 'info', 6000), 300);
    if (typeof startOTPTimer === 'function') startOTPTimer();
    return;
  }

  // Ancien flux JWT direct (legacy) — conservé pour compat
  const googleToken = params.get('google_token');
  const googleUser  = params.get('google_user');
  if (googleToken && googleUser) {
    try {
      const user = JSON.parse(decodeURIComponent(googleUser));
      localStorage.setItem('vmaxToken', googleToken);
      localStorage.setItem('vmaxUser', JSON.stringify(user));
      sessionStorage.setItem('vmaxWelcomeDismissed', '1');
      document.getElementById('navAccount').style.color = 'var(--red)';
      window.history.replaceState({}, '', window.location.pathname);
      setTimeout(() => showToast(`Bienvenue, ${user.prenom} !`, 'success'), 400);
    } catch (err) {
      console.error('Google callback error:', err);
      showToast('Erreur lors de la connexion Google.', 'error');
    }
    return;
  }
  const authError = params.get('auth_error');
  if (authError) {
    window.history.replaceState({}, '', window.location.pathname);
    setTimeout(() => {
      showToast(authError === 'access_denied' ? 'Connexion Google annulée.' : `Erreur Google : ${authError}`, 'error');
    }, 800);
  }
}

function loginSuccess(result) {
  if (result.token) localStorage.setItem('vmaxToken', result.token);
  if (result.user)  localStorage.setItem('vmaxUser',  JSON.stringify(result.user));
  const userName = result.user?.prenom || 'Utilisateur';
  document.getElementById('authUserName').textContent = userName.toUpperCase();
  document.getElementById('navAccount').style.color = 'var(--red)';
  clearInterval(otpTimer);
  showAuthState(4);
  showToast(result.message || 'Connexion réussie !', 'success');
}

function handleLogout() {
  const token = localStorage.getItem('vmaxToken');
  if (token && !IS_FILE_PROTOCOL) {
    fetch(`${API_URL}/logout`, {
      method: 'POST', headers: { 'Authorization': `Bearer ${token}` }
    }).catch(() => {});
  }
  localStorage.removeItem('vmaxToken');
  localStorage.removeItem('vmaxUser');
  sessionStorage.removeItem('vmaxWelcomeDismissed');
  document.getElementById('navAccount').style.color = '';
  showToast('Vous avez été déconnecté.', 'info');
  _vmaxOpenAuth(1);
  clearAuthForms();
}

/* PASSWORD HELPERS */
function togglePass(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.textContent = show ? '🙈' : '👁';
}

function checkPassStrength(val) {
  const bar   = document.querySelector('.pass-bar');
  const label = document.querySelector('.pass-label');
  if (!bar || !label) return;
  let score = 0;
  if (val.length >= 6)       score++;
  if (val.length >= 10)      score++;
  if (/[A-Z]/.test(val))     score++;
  if (/[0-9]/.test(val))     score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const levels = [
    { pct: '10%',  color: '#e74c3c', text: 'Très faible' },
    { pct: '30%',  color: '#e67e22', text: 'Faible'      },
    { pct: '55%',  color: '#f1c40f', text: 'Moyen'       },
    { pct: '80%',  color: '#2ecc71', text: 'Fort'        },
    { pct: '100%', color: '#27ae60', text: 'Très fort'   },
  ];
  const lvl = levels[Math.min(score, levels.length) - 1] || levels[0];
  bar.style.setProperty('--strength',       lvl.pct);
  bar.style.setProperty('--strength-color', lvl.color);
  label.textContent = lvl.text;
  label.style.color = lvl.color;
}

/* ─── EXPOSE GLOBALS ─── */
window.products  = products;
window.PYRAMIDE  = PYRAMIDE;
window.showToast = showToast;
window.openCart  = openCart;
window.closeCart = closeCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeQty = changeQty;
window.toggleWishlist  = toggleWishlist;
window.openWishlist    = openWishlist;
window.closeWishlist   = closeWishlist;
window.filterProducts  = filterProducts;
window.selectSize      = selectSize;
window.submitNewsletter = submitNewsletter;
window.acceptCookies   = acceptCookies;
window.goToTesti       = goToTesti;
window.goToTestiIdx    = goToTestiIdx;
window.handleLogin     = handleLogin;
window.handleRegister  = handleRegister;
window.verifyOTP       = verifyOTP;
window.resendOTP       = resendOTP;
window.simulateGoogle  = simulateGoogle;
window.handleLogout    = handleLogout;
window.handleForgotPassword = handleForgotPassword;
window.handleResetPassword  = handleResetPassword;
window.togglePass      = togglePass;
window.checkPassStrength = checkPassStrength;
window.discoverCollection = discoverCollection;
window.closeMobile     = closeMobile;
window.clearSearch     = clearSearch;

/* ══════════════════════════════════════════════
   BOUTIQUES — DEPRECATED inline section (remplacé par le modal ci-dessous)
   ══════════════════════════════════════════════ */

/* ════════════════════════════════════════════════════════════
   VMAX — MODAL BOUTIQUES
   ════════════════════════════════════════════════════════════ */

const STORES_DATA = [
  {
    id: 'casa', flag: '🇲🇦', name: 'VMAX Casablanca',
    city: 'Casablanca', region: 'maroc',
    address: 'Morocco Mall, Bd de la Corniche, Niveau 2 — 20180 Casablanca',
    tz: 'Africa/Casablanca',
    hours: { 0: [11, 21], 1: [10, 22], 2: [10, 22], 3: [10, 22], 4: [10, 22], 5: [10, 22], 6: [10, 22] },
    tel: '+212 5 22 123 456',
    mapsQuery: 'Morocco Mall Casablanca',
  },
  {
    id: 'rabat', flag: '🇲🇦', name: 'VMAX Rabat',
    city: 'Rabat', region: 'maroc',
    address: 'Mega Mall, Av. Annakhil, Hay Riad — 10100 Rabat',
    tz: 'Africa/Casablanca',
    hours: { 0: [10, 20], 1: [9, 21], 2: [9, 21], 3: [9, 21], 4: [9, 21], 5: [9, 21], 6: [9, 21] },
    tel: '+212 5 37 987 654',
    mapsQuery: 'Mega Mall Rabat Hay Riad',
  },
  {
    id: 'marrakech', flag: '🇲🇦', name: 'VMAX Marrakech',
    city: 'Marrakech', region: 'maroc',
    address: 'Marjane Ménara, Route de Casablanca — 40000 Marrakech',
    tz: 'Africa/Casablanca',
    hours: { 0: [10, 21], 1: [9, 21], 2: [9, 21], 3: [9, 21], 4: [9, 21], 5: [9, 21], 6: [9, 21] },
    tel: '+212 5 24 456 789',
    mapsQuery: 'Marjane Ménara Marrakech',
  },
  {
    id: 'khouribga', flag: '🇲🇦', name: 'VMAX Khouribga',
    city: 'Khouribga', region: 'maroc',
    address: 'Centre Commercial Al Massira, Av. Mohammed V — 25000 Khouribga',
    tz: 'Africa/Casablanca',
    hours: { 0: [10, 20], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 21], 6: [9, 21] },
    tel: '+212 5 23 567 890',
    mapsQuery: 'Avenue Mohammed V Khouribga',
  },
  {
    id: 'paris', flag: '🇫🇷', name: 'VMAX Paris',
    city: 'Paris', region: 'intl',
    address: '15 Rue du Faubourg Saint-Honoré — 75008 Paris',
    tz: 'Europe/Paris',
    hours: { 0: null, 1: [10, 19], 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [10, 19] },
    tel: '+33 1 42 65 00 00',
    mapsQuery: '15 Rue Faubourg Saint-Honore Paris',
  },
  {
    id: 'dubai', flag: '🇦🇪', name: 'VMAX Dubai',
    city: 'Dubai', region: 'intl',
    address: 'Dubai Mall, Fashion Avenue, Level 2 — Dubai, UAE',
    tz: 'Asia/Dubai',
    hours: { 0: [10, 22], 1: [10, 22], 2: [10, 22], 3: [10, 22], 4: [10, 22], 5: [10, 24], 6: [10, 24] },
    tel: '+971 4 000 0000',
    mapsQuery: 'Dubai Mall Fashion Avenue',
  },
];

const SM_DAY_LABELS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

let smCurrentFilter = 'all';
let smRefreshInterval = null;

function smGetState(store) {
  const now = new Date();
  const localTime = now.toLocaleTimeString('fr-FR', {
    timeZone: store.tz, hour: '2-digit', minute: '2-digit', hour12: false,
  });
  const localDayName = now.toLocaleDateString('en-US', {
    timeZone: store.tz, weekday: 'long',
  });
  const dayIdx = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(localDayName);
  const hrs = store.hours[dayIdx];
  const [h, m] = localTime.split(':').map(Number);
  const curMin = h * 60 + m;

  let status = 'closed', label = 'Fermé';
  if (hrs) {
    const oMin = hrs[0] * 60, cMin = hrs[1] * 60;
    if (curMin >= oMin && curMin < cMin) {
      const rem = cMin - curMin;
      status = rem <= 60 ? 'soon' : 'open';
      label  = rem <= 60 ? `Ferme dans ${rem} min` : 'Ouvert';
    } else if (curMin < oMin && oMin - curMin <= 60) {
      status = 'soon';
      label  = `Ouvre dans ${oMin - curMin} min`;
    }
  }
  return { localTime, dayIdx, status, label, todayHours: hrs };
}

function smMapsUrl(store) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(store.mapsQuery);
}

function smTodayHoursSummary(state) {
  const today = SM_DAY_LABELS[state.dayIdx];
  if (!state.todayHours) return `Aujourd'hui (${today}) : <strong>Fermé</strong>`;
  const o = String(state.todayHours[0]).padStart(2, '0');
  const c = String(state.todayHours[1]).padStart(2, '0');
  return `Aujourd'hui (${today}) : <strong>${o}h – ${c}h</strong>`;
}

function smRenderStore(store) {
  const state = smGetState(store);
  const dotCls   = { open: 'sm-d-o', closed: 'sm-d-c', soon: 'sm-d-s' }[state.status];
  const badgeCls = { open: 'sm-b-open', closed: 'sm-b-closed', soon: 'sm-b-soon' }[state.status];
  const telClean = store.tel.replace(/\s/g, '');

  return `
    <div class="sm-store" role="listitem">
      <div class="sm-store-top">
        <div class="sm-store-id">
          <span class="sm-flag" aria-hidden="true">${store.flag}</span>
          <div>
            <div class="sm-name">${store.name}</div>
            <div class="sm-city">${store.city}</div>
          </div>
        </div>
        <div class="sm-status-wrap">
          <div class="sm-badge ${badgeCls}">
            <span class="sm-dot ${dotCls}" aria-hidden="true"></span>
            ${state.label}
          </div>
          <div class="sm-ltime">${state.localTime} heure locale</div>
        </div>
      </div>
      <div class="sm-addr">${store.address}</div>
      <div class="sm-hours">${smTodayHoursSummary(state)}</div>
      <div class="sm-actions">
        <a class="sm-btn sm-btn-map"
           href="${smMapsUrl(store)}"
           target="_blank" rel="noopener noreferrer"
           aria-label="Itinéraire vers ${store.name}">
          Itinéraire →
        </a>
        <a class="sm-btn sm-btn-tel"
           href="tel:${telClean}"
           aria-label="Appeler ${store.name}">
          ${store.tel}
        </a>
      </div>
    </div>`;
}

function smRenderList(filter) {
  smCurrentFilter = filter;
  const container = document.getElementById('storesModalList');
  if (!container) return;

  let list = STORES_DATA;
  if (filter === 'open')  list = STORES_DATA.filter(s => smGetState(s).status !== 'closed');
  if (filter === 'maroc') list = STORES_DATA.filter(s => s.region === 'maroc');
  if (filter === 'intl')  list = STORES_DATA.filter(s => s.region === 'intl');

  if (!list.length) {
    container.innerHTML = '<div class="sm-empty">Aucune boutique dans ce filtre</div>';
    return;
  }
  container.innerHTML = list.map(smRenderStore).join('');
}

window.filterStoresModal = function (filter, btn) {
  document.querySelectorAll('.sm-fbtn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  smRenderList(filter);
};

window.openStoresModal = function () {
  const ov = document.getElementById('storesModalOverlay');
  if (!ov) return;

  ov.hidden = false;
  void ov.offsetWidth; // reflow → activer la transition
  ov.classList.add('open');
  document.body.style.overflow = 'hidden';

  smRenderList('all');
  // Reset filtre actif visuellement
  document.querySelectorAll('.sm-fbtn').forEach(b => {
    b.classList.toggle('active', b.dataset.filter === 'all');
  });

  setTimeout(() => {
    const closeBtn = document.getElementById('storesModalClose');
    if (closeBtn) closeBtn.focus();
  }, 100);

  if (smRefreshInterval) clearInterval(smRefreshInterval);
  smRefreshInterval = setInterval(() => smRenderList(smCurrentFilter), 60000);
};

window.closeStoresModal = function () {
  const ov = document.getElementById('storesModalOverlay');
  if (!ov) return;

  ov.classList.remove('open');
  document.body.style.overflow = '';

  if (smRefreshInterval) {
    clearInterval(smRefreshInterval);
    smRefreshInterval = null;
  }
  setTimeout(() => { ov.hidden = true; }, 300);
};

function initStoresModal() {
  const overlay  = document.getElementById('storesModalOverlay');
  const closeBtn = document.getElementById('storesModalClose');
  if (!overlay) return;

  if (closeBtn) closeBtn.addEventListener('click', window.closeStoresModal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) window.closeStoresModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) window.closeStoresModal();
  });
}

/* ════════════════════════════════════════════════════════════════
   FOOTER v3 — Année dynamique, email obfuscation, accordéons, newsletter
   ════════════════════════════════════════════════════════════════ */
function initFooter() {
  /* 1) Année dynamique */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* 2) Email obfuscation anti-scraping (data-user + data-domain → mailto:) */
  const emailLink = document.getElementById('footerEmail');
  if (emailLink) {
    const u = emailLink.dataset.user;
    const d = emailLink.dataset.domain;
    if (u && d) {
      const addr = u + '@' + d;
      emailLink.href = 'mailto:' + addr;
      /* Au premier hover/click, on remplace l'affichage par la vraie adresse */
      emailLink.addEventListener('mouseenter', () => {
        const span = emailLink.querySelector('span');
        if (span && !emailLink.dataset.revealed) {
          span.textContent = addr;
          emailLink.dataset.revealed = '1';
        }
      }, { once: true });
    }
  }

  /* 3) Bouton "Voir nos 6 boutiques" → ouvre le modal */
  const openStoresBtn = document.getElementById('footerOpenStores');
  if (openStoresBtn) {
    openStoresBtn.addEventListener('click', () => {
      if (typeof window.openStoresModal === 'function') window.openStoresModal();
    });
  }

  /* 4) Accordéons mobile (toggle .open sur clic du titre) */
  const isMobileViewport = () => window.matchMedia('(max-width: 768px)').matches;
  document.querySelectorAll('.footer-col[data-acc] .footer-col-title').forEach(title => {
    title.addEventListener('click', () => {
      if (!isMobileViewport()) return;
      title.closest('.footer-col').classList.toggle('open');
    });
    title.addEventListener('keydown', (e) => {
      if (!isMobileViewport()) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        title.closest('.footer-col').classList.toggle('open');
      }
    });
    /* Rendre cliquable au clavier sur mobile */
    title.setAttribute('tabindex', '0');
    title.setAttribute('role', 'button');
  });

  /* 5) Newsletter footer inline */
  const newsForm = document.getElementById('footerNewsletter');
  if (newsForm) {
    newsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('footerNewsEmail');
      const fb    = document.getElementById('footerNewsFb');
      const email = (input.value || '').trim();
      if (!fb || !input) return;

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fb.textContent = 'Adresse email invalide.';
        fb.className = 'footer-newsletter-feedback err';
        return;
      }
      fb.textContent = 'Envoi en cours…';
      fb.className = 'footer-newsletter-feedback';

      if (typeof IS_FILE_PROTOCOL !== 'undefined' && IS_FILE_PROTOCOL) {
        fb.textContent = '✓ Inscription simulée (mode offline)';
        fb.className = 'footer-newsletter-feedback ok';
        input.value = '';
        return;
      }

      try {
        const res = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
          signal: AbortSignal.timeout(8000),
        });
        const data = await res.json();
        if (data.success) {
          fb.textContent = '✓ ' + (data.message || 'Inscription confirmée. Vérifiez votre boîte mail.');
          fb.className = 'footer-newsletter-feedback ok';
          input.value = '';
          if (typeof Analytics?.track === 'function') {
            Analytics.track('newsletter_subscribe_footer', { email });
          }
        } else {
          fb.textContent = data.error || 'Une erreur est survenue.';
          fb.className = 'footer-newsletter-feedback err';
        }
      } catch {
        fb.textContent = 'Serveur inaccessible. Réessayez.';
        fb.className = 'footer-newsletter-feedback err';
      }
    });
  }

  /* 6) Logo footer click → scroll top smooth (au-delà du href="#top") */
  const logoLink = document.querySelector('.footer-logo');
  if (logoLink) {
    logoLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 7) FIX BUG3 — Liens Collections du footer (data-cat="intense" etc.)
        Scroll vers la section collection ET active le filtre catégorie correspondant */
  document.querySelectorAll('.footer-col-body a[data-cat]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const cat = link.dataset.cat;
      if (!cat) return;
      /* Scroll vers la collection */
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      /* Activer le bon bouton filtre */
      setTimeout(() => {
        const filterBtn = document.querySelector('.filter-btn[onclick*="' + cat + '"]')
                       || Array.from(document.querySelectorAll('.filter-btn'))
                              .find(b => (b.textContent || '').trim().toLowerCase().includes(cat));
        if (filterBtn) {
          /* Appelle filterProducts(cat, btn) si disponible */
          if (typeof filterProducts === 'function') {
            filterProducts(cat, filterBtn);
          } else {
            filterBtn.click();
          }
        } else if (typeof renderProducts === 'function') {
          renderProducts(cat);
        }
      }, 400);
    });
  });

  /* 8) FIX BUG4 — Rotation auto du texte d'intro brand */
  initFooterBaselineRotator();

  /* 9) Lien "Coffrets Prestige" du footer scroll vers la section coffrets */
  document.querySelectorAll('.footer-col-body a[href="#coffrets"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('coffrets')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ════════════════════════════════════════════════════════════════
   FIX BUG4 — Rotation du texte d'intro footer (baseline)
   ════════════════════════════════════════════════════════════════ */
function initFooterBaselineRotator() {
  const el = document.querySelector('.footer-baseline');
  if (!el) return;
  const texts = [
    "Maison de parfumerie née de la passion, forgée dans l'excellence. Une signature olfactive pour l'homme qui ne se contente pas du commun.",
    "Chaque flacon raconte une histoire. Une fragrance, mille émotions. VMAX façonne l'extraordinaire au quotidien.",
    "Des matières premières d'exception, choisies aux quatre coins du monde, sublimées par des maîtres parfumeurs français.",
    "Plus qu'un parfum — une signature, une présence, une mémoire. VMAX habille l'homme moderne d'une aura intemporelle.",
    "L'excellence n'est jamais un hasard. Elle est le fruit d'une obsession : créer la fragrance la plus juste pour vous.",
    "Casablanca · Paris · Dubai. VMAX rayonne à travers le monde, fidèle à une vision : la puissance au masculin."
  ];
  let idx = 0;
  el.style.transition = 'opacity .6s ease';
  setInterval(() => {
    el.style.opacity = '0';
    setTimeout(() => {
      idx = (idx + 1) % texts.length;
      el.textContent = texts[idx];
      el.style.opacity = '1';
    }, 600);
  }, 6500);
}

/* ════════════════════════════════════════════════════════════════
   CLUB VMAX — Animations scroll-triggered (IntersectionObserver)
   ════════════════════════════════════════════════════════════════ */
function initClubAnimations() {
  const section = document.getElementById('club');
  if (!section) return;

  /* Si déjà visible (au-dessus du fold) → déclenche immédiatement */
  const triggerClubGo = () => {
    section.querySelector('.section-title')?.classList.add('go');
    section.querySelector('.club-title-split')?.classList.add('go');
    section.querySelector('.club-title-vmax')?.classList.add('go');
    section.querySelector('.club-intro')?.classList.add('go');
    section.querySelectorAll('.perk').forEach(p => p.classList.add('go'));
    section.querySelector('.loyalty-card')?.classList.add('go');
  };

  if (!('IntersectionObserver' in window)) {
    triggerClubGo();
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        triggerClubGo();
        observer.unobserve(section);
      }
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -10% 0px' });

  observer.observe(section);
}


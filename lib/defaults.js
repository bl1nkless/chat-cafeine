// Tout le contenu du site : textes, prix, photos, horaires, contacts.
// Sans admin (mode par défaut) c'est la seule source : on modifie ce fichier et la page suivante l'affiche.
// Avec ADMIN=1, il sert de contenu initial copié dans data/content.json.

const I = (p) => '/img/' + p;

// Photos 4K (Unsplash, licence libre) : on garde seulement l'identifiant, le site génère les tailles (jusqu'à 3840 px).
// Pour changer une photo : remplacer l'identifiant « photo-… » de l'image voulue sur unsplash.com.
const U = (id) => 'https://images.unsplash.com/' + id;
const PHOTOS = {
  'classique': 'photo-1686207855146-c3ffe2166d40',
  'chocolat': 'photo-1583527976767-5399024eeb05',
  'pistache': 'photo-1671820644348-2b730c41ec89',
  'fruits-rouges': 'photo-1705409288734-de9ae57a9cd9',
  'caramel': 'photo-1756137948759-a6454e107c6b',
  'chocolat-noisette': 'photo-1645358157727-dab60d3b3c67',
  'tartelette-fraises': 'photo-1723241663275-9a44318e367f',
  'eclair-chocolat': 'photo-1784841399281-40c323e95339',
  'tartelette-citron': 'photo-1618591646018-7fa30c56fab1',
  'choux-creme': 'photo-1715187985248-84b03aabe629',
  'madeleine': 'photo-1638518754956-b35c59b4f4cd',
  'napoleon': 'photo-1587122569949-ae6e755c6bdc',
  'gateau-kyiv': 'photo-1701187259895-42f82209d028',
  'carrot-cake': 'photo-1676300186098-9b5ae9916e3c',
  'foret-noire': 'photo-1606890737304-57a1ca8a5b62',
  'cheesecake': 'photo-1676300185983-d5f242babe34',
  'espresso': 'photo-1705952285570-113e76f63fb0',
  'cappuccino': 'photo-1593443320739-77f74939d0da',
  'latte': 'photo-1570968915860-54d5c301fa9f',
  'mocha': 'photo-1619286310410-a95de97b0aec',
  'matcha-latte': 'photo-1515823064-d6e0c04616a7',
  'chocolat-chaud': 'photo-1542990253-0d0f5be5f0ed',
  'latte-caramel': 'photo-1637178035222-a08f2d4dd1a3',
  'matcha-vanille': 'photo-1749280447307-31a68eb38673',
  'chocolat-maison': 'photo-1661529548674-8dae0330fe04',
  'fraise-creme': 'photo-1693857229803-f481b6dde63c',
  'classique-hero': 'photo-1645995575875-ea6511c9d127',
  'fraise-hero': 'photo-1660951288277-4dd9826bc849',
};
const INGR = {
  'farine': 'photo-1627485937980-221c88ac04f9',
  'beurre': 'photo-1589985270826-4b7bb135bc9d',
  'cannelle': 'photo-1758657996518-e67bd328854e',
  'sucre-brun': 'photo-1613228295977-3b5ac7533b36',
  'cream-cheese': 'photo-1573810655264-8d1e50f1592d',
  'lait': 'photo-1517448931760-9bf4414148c5',
  'fraise': 'photo-1759686762997-64cd99f76846',
  'vanille': 'photo-1592788174877-3f99727fd23d',
  'sucre': 'photo-1685967836908-7d3b4921a670',
  'creme-fouettee': 'photo-1659007747376-3811b34e458f',
};
const CAKES = {
  'hero': 'photo-1679654594494-adfeaef21225',
  'fruits': 'photo-1650419424455-d0513aaf0dd6',
  'chocolat': 'photo-1605807646983-377bc5a76493',
  'pistache': 'photo-1716579862099-acd0967de37b',
  'evenements': 'photo-1604702389032-28cff7432c48',
  'anniversaire': 'photo-1694043325785-d841a964257f',
  'autres': 'photo-1554163328-61681c4f303f',
};

const ingredientsClassique = [
  { image: U(INGR['farine']), name: 'Farine', text: 'De blé de qualité pour une pâte moelleuse.' },
  { image: U(INGR['beurre']), name: 'Beurre', text: 'Frais et onctueux pour un goût riche.' },
  { image: U(INGR['cannelle']), name: 'Cannelle', text: 'Aromatique et intense.' },
  { image: U(INGR['sucre-brun']), name: 'Sucre brun', text: 'Pour une douceur caramélisée.' },
  { image: U(INGR['cream-cheese']), name: 'Cream cheese', text: 'Pour un glaçage fondant et généreux.' },
];

const ingredientsFraise = [
  { image: U(INGR['lait']), name: 'Lait', text: 'Frais et onctueux pour une texture parfaite.' },
  { image: U(INGR['fraise']), name: 'Fraise', text: 'Des fraises savoureuses au goût fruité et naturel.' },
  { image: U(INGR['vanille']), name: 'Vanille', text: 'Une note douce et délicate.' },
  { image: U(INGR['sucre']), name: 'Sucre', text: 'Pour une touche gourmande et croquante.' },
  { image: U(INGR['creme-fouettee']), name: 'Crème fouettée', text: 'Légère et généreuse pour une finition irrésistible.' },
];

const infoRoll = [
  { title: 'Poids', text: '160 g' },
  { title: 'Allergènes', text: 'Contient : gluten (blé), lait, œufs. Traces éventuelles de fruits à coque, soja et sésame.' },
  { title: 'Conservation', text: 'À déguster idéalement le jour même.\nSe conserve 2 jours au réfrigérateur.' },
  { title: 'Conseil de dégustation', text: 'Réchauffez quelques secondes au micro-ondes pour retrouver tout son moelleux !' },
];
const infoRollNuts = (nut) => [
  { title: 'Allergènes', text: `Contient : gluten (blé), lait, œufs, fruits à coque (${nut}). Traces éventuelles d’autres fruits à coque, soja et sésame.` },
  ...infoRoll.slice(2),
];
// Allergènes indicatifs (règlement UE INCO n° 1169/2011) — à valider avec les recettes exactes de la gérante.
const infoAllergen = (text, extra = []) => [{ title: 'Allergènes', text }, ...extra];
const infoFresh = { title: 'Conservation', text: 'À conserver au réfrigérateur et à déguster de préférence le jour même.' };

function p(id, category, name, price, extra = {}) {
  return {
    id, category, name, price,
    visible: true,
    image: PHOTOS[id] ? U(PHOTOS[id]) : I('products/' + id + '.webp'),
    hero: '', cutout: '',
    kicker: '', title: '',
    tagline: '', description: '',
    measure: '',
    ingredients: [], layers: { image: '', kicker: 'Notre roll', title: 'en détails', items: [] },
    info: [], banner: '', bannerMobileOnly: true,
    pairings: [],
    ...extra,
  };
}

const products = [
  // Cinnamon rolls
  p('classique', 'rolls', 'Classique', 4.5, {
    hero: U(PHOTOS['classique-hero']), pairName: 'Cinnamon roll classique',
    tagline: 'Gourmand et fondant,\nnotre grand classique.',
    description: 'Une pâte moelleuse, une garniture à la cannelle et un glaçage fondant. Notre incontournable.',
    measure: 'Poids : 160 g',
    ingredients: ingredientsClassique,
    layers: {
      image: I('products/classique-layers.webp'), kicker: 'Notre roll', title: 'en détails',
      catImage: I('cat-grumpy.webp'), catImageMobile: I('products/classique-cat-m.webp'),
      items: [
        { title: 'Glaçage cream cheese', text: 'Doux, légèrement vanillé et fondant.', dotY: 14.5, labelY: 10.5 },
        { title: 'Mélange à la cannelle', text: 'Sucre brun, cannelle et une touche de beurre.', dotY: 33.5, labelY: 33.5 },
        { title: 'Pâte roulée', text: 'Moelleuse et aérienne.', dotY: 55, labelY: 55 },
        { title: 'Base', text: 'Dorée et légèrement croustillante à l’extérieur, ultra tendre à l’intérieur.', dotY: 76.5, labelY: 76.5 },
      ],
    },
    info: infoRoll,
    banner: I('products/classique-emporter-m.webp'),
  }),
  p('chocolat', 'rolls', 'Chocolat', 4.5, {
    tagline: 'Généreux et chocolaté.',
    description: 'Notre pâte moelleuse à la cannelle nappée d’un chocolat fondant et de copeaux croquants.',
    measure: 'Poids : 170 g',
    info: [
      { title: 'Allergènes', text: 'Contient : gluten (blé), lait, œufs, soja (lécithine). Traces éventuelles de fruits à coque.' },
      ...infoRoll.slice(2),
    ],
  }),
  p('pistache', 'rolls', 'Pistache', 4.9, {
    tagline: 'Intense et raffiné.',
    description: 'Un roll moelleux, une crème pistache onctueuse et des éclats de pistache torréfiée.',
    measure: 'Poids : 170 g', info: infoRollNuts('pistaches'),
  }),
  p('fruits-rouges', 'rolls', 'Fruits rouges', 4.9, {
    pairName: 'Cinnamon roll fruits rouges',
    tagline: 'Douceur acidulée\net fruitée.',
    description: 'Un coulis de fruits rouges, des baies fraîches et notre glaçage fondant.',
    measure: 'Poids : 170 g', info: infoRoll.slice(1),
  }),
  p('caramel', 'rolls', 'Caramel', 5.5, {
    tagline: 'Caramel beurre salé maison,\nfondant et généreux.',
    description: 'Cinnamon roll maison au caramel beurre salé, généreusement nappé.',
    measure: 'Poids : 170 g', info: infoRoll.slice(1),
  }),
  p('chocolat-noisette', 'rolls', 'Chocolat noisette', 6, {
    tagline: 'Un pur moment\nde gourmandise.',
    description: 'Cinnamon roll maison au chocolat noisette et éclats de noisettes caramélisées.',
    measure: 'Poids : 180 g', info: infoRollNuts('noisettes'),
  }),
  // Pâtisseries
  p('tartelette-fraises', 'patisseries', 'Tartelette fraises', 4.5, {
    description: 'Pâte sablée, crème vanille et fraises fraîches.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs. Traces éventuelles de fruits à coque.', [infoFresh]),
  }),
  p('eclair-chocolat', 'patisseries', 'Éclair chocolat', 4.5, {
    description: 'Pâte à choux, crème pâtissière au chocolat et glaçage brillant.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs, soja (chocolat). Traces éventuelles de fruits à coque.', [infoFresh]),
  }),
  p('tartelette-citron', 'patisseries', 'Tartelette citron', 4.5, {
    description: 'Crème citron acidulée et meringue légèrement flambée.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs. Traces éventuelles de fruits à coque.', [infoFresh]),
  }),
  p('choux-creme', 'patisseries', 'Choux à la crème', 4.5, {
    description: 'Un chou croustillant garni d’une crème légère à la vanille.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs. Traces éventuelles de fruits à coque.', [infoFresh]),
  }),
  p('madeleine', 'patisseries', 'Madeleine', 2.2, {
    description: 'La madeleine moelleuse au beurre, avec sa jolie bosse.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs. Traces éventuelles de fruits à coque.'),
  }),
  // Gâteaux
  p('napoleon', 'gateaux', 'Napoléon', 6.5, {
    description: 'Feuilletage croustillant et crème pâtissière, une recette de famille.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs. Traces éventuelles de fruits à coque.', [infoFresh]),
  }),
  p('gateau-kyiv', 'gateaux', 'Gâteau de Kyiv', 6.5, {
    description: 'Meringue aux noisettes, crème au beurre et cacao.',
    info: infoAllergen('Contient : œufs, lait, fruits à coque (noisettes), gluten (blé). Traces éventuelles d’autres fruits à coque et soja.', [infoFresh]),
  }),
  p('carrot-cake', 'gateaux', 'Carrot cake', 5.5, {
    description: 'Gâteau aux carottes et épices, glaçage cream cheese.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs, fruits à coque (noix). Traces éventuelles d’autres fruits à coque.', [infoFresh]),
  }),
  p('foret-noire', 'gateaux', 'Forêt noire', 5.5, {
    description: 'Génoise chocolat, chantilly et cerises.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs, soja (chocolat). Traces éventuelles de fruits à coque.', [infoFresh]),
  }),
  p('cheesecake', 'gateaux', 'Cheesecake', 5.5, {
    description: 'Cheesecake crémeux et coulis de fruits rouges.',
    info: infoAllergen('Contient : gluten (blé), lait, œufs. Traces éventuelles de fruits à coque.', [infoFresh]),
  }),
  // Boissons
  p('espresso', 'boissons', 'Espresso', 2, {
    description: 'Un espresso court et intense.',
    info: infoAllergen('Sans allergène majeur déclaré. Traces éventuelles de lait (préparé au comptoir).'),
  }),
  p('cappuccino', 'boissons', 'Cappuccino', 4, {
    description: 'Espresso, lait chaud et mousse onctueuse.',
    info: infoAllergen('Contient : lait.'),
  }),
  p('latte', 'boissons', 'Latte', 4.5, {
    description: 'Un café au lait doux et crémeux.',
    info: infoAllergen('Contient : lait.'),
  }),
  p('mocha', 'boissons', 'Mocha', 5, {
    description: 'Espresso, chocolat, lait et chantilly.',
    info: infoAllergen('Contient : lait, soja (chocolat). Traces éventuelles de fruits à coque.'),
  }),
  p('matcha-latte', 'boissons', 'Matcha latte', 5, {
    description: 'Thé matcha et lait mousseux.',
    info: infoAllergen('Contient : lait.'),
  }),
  p('chocolat-chaud', 'boissons', 'Chocolat chaud', 4.5, {
    description: 'Un vrai chocolat chaud, onctueux et réconfortant.',
    info: infoAllergen('Contient : lait, soja (chocolat). Traces éventuelles de fruits à coque.'),
  }),
  p('latte-caramel', 'boissons', 'Latte caramel', 5, {
    tagline: 'Onctueux et gourmand.',
    description: 'Latte glacé, caramel maison et chantilly.',
    info: infoAllergen('Contient : lait.'),
  }),
  p('matcha-vanille', 'boissons', 'Matcha vanille', 5, {
    tagline: 'Doux et équilibré.',
    description: 'Matcha, lait, vanille et crème fouettée.',
    info: infoAllergen('Contient : lait.'),
  }),
  p('chocolat-maison', 'boissons', 'Chocolat maison', 5, {
    tagline: 'Intense et réconfortant.',
    description: 'Chocolat maison, chantilly et copeaux de chocolat.',
    info: infoAllergen('Contient : lait, soja (chocolat). Traces éventuelles de fruits à coque.'),
  }),
  p('fraise-creme', 'boissons', 'Fraise crème', 5.5, {
    kicker: 'Milkshake', title: 'Fraise',
    hero: U(PHOTOS['fraise-hero']),
    tagline: 'Fruité et gourmand.',
    description: 'Un milkshake onctueux à la fraise, délicatement sucré, avec crème fouettée et une touche gourmande.\nUne douceur fraîche et réconfortante.',
    measure: 'Volume : 400 ml',
    ingredients: ingredientsFraise,
    info: infoAllergen('Contient : lait. Traces éventuelles de fruits à coque et gluten.'),
    pairings: ['classique', 'fruits-rouges', 'napoleon', 'gateau-kyiv'],
  }),
];

module.exports = {
  version: 4,
  settings: {
    siteName: 'Chat Caféiné',
    city: 'Chartres',
    phone: '+33 6 12 34 56 78',
    whatsapp: '33612345678',
    whatsappMessage: 'Bonjour Chat Caféiné ! Je souhaite passer une commande.',
    email: 'bonjour@chatcafeine.fr',
    instagram: 'https://www.instagram.com/chat_cafeine',
    instagramHandle: '@chat_cafeine',
    facebook: 'https://www.facebook.com/',
    tiktok: 'https://www.tiktok.com/',
    addressName: 'Chat Caféiné, Chartres',
    address: '6 Place des Épars, 28000 Chartres',
    addressShort: '6 Place des Épars,\n28000 Chartres',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=6+Place+des+%C3%89pars+28000+Chartres',
    hours: 'Lundi – Samedi : 9h00 – 18h30\nDimanche : fermé',
    openDays: [1, 2, 3, 4, 5, 6],
    openFrom: '09:00',
    openTo: '18:30',
    pickupTitle: 'Retrait au café uniquement',
    pickupNote: 'Pas de livraison',
    announcement: ['Retrait au café à Chartres uniquement', 'Pas de livraison'],
    tagline: 'Café · Pâtisseries · Amour à Chartres',
    copyright: '© 2026 Chat Caféiné. Tous droits réservés.',
    cartNote: 'Commande à récupérer au café. Votre liste s’ouvre dans WhatsApp — nous confirmons votre horaire directement avec vous.',
    // Mentions légales (LCEN / RGPD / Code de la consommation) — à compléter avec les informations officielles avant mise en ligne.
    legal: {
      companyName: 'Chat Caféiné',
      legalForm: '[À compléter : forme juridique — EI / SARL / SAS…]',
      capital: '',
      siret: '[À compléter : numéro SIRET]',
      rcs: '[À compléter : RCS Chartres / RM]',
      tva: '[À compléter : n° TVA intracommunautaire ou « TVA non applicable, art. 293 B du CGI »]',
      director: '[À compléter : nom et prénom du responsable de publication]',
      hostName: '[À compléter : nom de l’hébergeur]',
      hostAddress: '[À compléter : adresse de l’hébergeur]',
      hostContact: '[À compléter : site web / téléphone de l’hébergeur]',
      mediatorName: '[À compléter : nom du médiateur de la consommation]',
      mediatorUrl: '',
      updatedAt: '2026',
    },
    logos: {
      script: I('logo-script.webp'),
      scriptLight: I('logo-script-light.webp'),
      drip: I('logo-drip.webp'),
      dripPaws: I('logo-drip-paws.webp'),
      badge: I('logo-badge.webp'),
      badgeIci: I('logo-badge-ici.webp'),
      badgePatisserie: I('logo-badge-patisserie.webp'),
    },
    nav: [
      { label: 'Accueil', href: '/' },
      { label: 'Menu', href: '/menu' },
      { label: 'Gâteaux', href: '/gateaux' },
      { label: 'À propos', href: '/a-propos' },
      { label: 'Galerie', href: '/galerie' },
      { label: 'Contact', href: '/contact' },
    ],
  },

  home: {
    seoTitle: 'Chat Caféiné — Cinnamon rolls, café & gourmandises à Chartres',
    seoDescription: 'Cinnamon rolls, pâtisseries et boissons réconfortantes préparés avec amour à Chartres.',
    kicker: 'Cinnamon rolls • Café • Gourmandises',
    title: 'Des douceurs\nqui font du bien',
    text: 'Cinnamon rolls, pâtisseries et boissons réconfortantes préparés avec amour à Chartres. Un lieu chaleureux pour les amoureux de bonne cuisine et des chats.',
    ctaMenu: 'Découvrir notre menu',
    ctaWhatsapp: 'Commander sur WhatsApp',
    heroImage: I('home/hero.webp'),
    heroImageMobile: I('home/hero-m.webp'),
    featuredTitle: 'Nos incontournables',
    featuredText: 'Des cinnamon rolls gourmands, préparés chaque jour avec des ingrédients de qualité.',
    featuredLink: 'Voir tout le menu',
    featured: ['classique', 'caramel', 'fruits-rouges', 'pistache', 'chocolat-noisette', 'chocolat'],
    storyTitle: 'Notre histoire',
    storyText: 'Chat Caféiné, c’est avant tout une histoire de famille, de passion et de gourmandise. Des recettes transmises avec amour, des ingrédients soigneusement sélectionnés et l’envie de créer un lieu chaleureux où l’on se sent bien, autour de bons cinnamon rolls et de délicieuses boissons.',
    storyButton: 'En savoir plus',
    storyButtonMobile: 'En savoir plus sur notre histoire',
    storyImage: I('home/histoire.webp'),
    storyImageMobile: I('home/histoire-m.webp'),
    drinksTitle: 'Nos boissons maison',
    drinksText: 'Des boissons gourmandes et réconfortantes,\nparfaites pour accompagner nos douceurs.',
    drinksLink: 'Voir toutes nos boissons',
    drinks: ['latte-caramel', 'matcha-vanille', 'chocolat-maison', 'fraise-creme'],
    visitTitle: 'On vous attend\nà Chartres !',
    visitText: 'Venez découvrir notre café, déguster nos cinnamon rolls et profiter d’un moment gourmand dans une ambiance chaleureuse. Commandes à récupérer directement sur place.',
    visitButton: 'Nous trouver',
    visitButtonMobile: 'Voir sur Google Maps',
    visitImage: I('home/storefront.webp'),
    visitImageMobile: I('home/storefront-m.webp'),
    visitCat: I('home/cat-coffee.webp'),
  },

  about: {
    seoTitle: 'Notre histoire — Chat Caféiné, Chartres',
    seoDescription: 'Une histoire de famille, de douceur et de partage au cœur de Chartres.',
    label: 'Notre histoire',
    title: 'Une histoire de famille,\nde douceur et de partage.',
    text: 'Chat Caféiné est né d’un simple désir : créer à Chartres un lieu chaleureux où l’on peut savourer des pâtisseries maison, des cinnamon rolls gourmands, un bon café et surtout, partager de vrais moments en famille et entre amis.',
    heroImage: I('about/hero.webp'),
    heroButton: 'Découvrir notre histoire',
    whyTitle: 'Pourquoi Chat Caféiné ?',
    whyText: 'Notre nom réunit deux univers qui nous sont chers : le café, qui rassemble et réchauffe les cœurs, et le chat, symbole de douceur, de curiosité et de maison.\n\nC’est aussi un hommage à Katia, notre chatte noire de famille, qui nous inspire chaque jour par sa présence apaisante et son caractère unique.\n\nChat Caféiné, c’est l’esprit d’un lieu simple et sincère : de la gourmandise, de la chaleur et ces petits moments du quotidien qui font du bien.',
    whyImageMobile: I('about/cat-cup.webp'),
    mascotTitle: 'Katia,\nnotre mascotte',
    mascotText: 'Katia, notre chatte noire de famille, est l’âme du Chat Caféiné. Curieuse, élégante et toujours présente, elle incarne parfaitement l’esprit du lieu : un mélange de douceur, de caractère et de réconfort.',
    mascotImage: I('about/katia-cat.webp'),
    mascotImageMobile: I('about/katia-cat-m.webp'),
    placeTitle: 'Un lieu au cœur de Chartres',
    placeText: 'Notre café vous **accueille** à **Chartres** dans une ambiance conviviale et chaleureuse, pensée comme une véritable maison de gourmandise.\n\nNous proposons des pâtisseries et des cinnamon rolls faits maison, préparés à partir de recettes familiales, avec du vrai beurre et des ingrédients soigneusement sélectionnés.\n\nNous n’utilisons ni margarine, ni préparations industrielles. Chaque création est faite avec passion, dans notre cuisine, avec l’envie de vous offrir le meilleur, tout simplement.',
    placeImage: I('about/storefront.webp'),
    placeImageMobile: I('about/storefront-m.webp'),
    placeNote: 'Retrait au café à Chartres uniquement\nPas de livraison',
    valuesTitle: 'Nos valeurs',
    values: [
      { icon: I('icons/bowl.webp'), title: 'Fait maison', text: 'Des pâtisseries préparées avec passion' },
      { icon: I('icons/roll.webp'), title: 'Recettes familiales', text: 'Des saveurs authentiques qui se transmettent' },
      { icon: I('icons/cup.webp'), title: 'Produits choisis avec soin', text: 'Du vrai beurre, des ingrédients de qualité' },
      { icon: I('icons/leaves.webp'), title: 'Ambiance chaleureuse', text: 'Un lieu simple et sincère pour se retrouver' },
    ],
    closingImageMobile: I('about/latte-m.webp'),
    footerTagline: 'Cinnamon rolls & café\nChartres',
  },

  menu: {
    seoTitle: 'Notre menu — Chat Caféiné, Chartres',
    seoDescription: 'Cinnamon rolls, pâtisseries, gâteaux et boissons faits maison à Chartres.',
    kicker: 'Fait maison, chaque jour',
    title: 'Notre menu',
    subtitle: 'Des douceurs faites maison, avec amour.',
    catImage: I('menu/cat.webp'),
  },

  categories: [
    { id: 'rolls', title: 'Cinnamon Rolls', subtitle: 'Nos roulés iconiques, moelleux et généreux.', kicker: 'Cinnamon roll' },
    { id: 'patisseries', title: 'Pâtisseries', subtitle: 'Des classiques gourmands, faits maison.', kicker: 'Pâtisserie' },
    { id: 'gateaux', title: 'Nos gâteaux', subtitle: 'Grandes pièces à partager ou en part individuelle.', kicker: 'Gâteau' },
    { id: 'boissons', title: 'Boissons', subtitle: 'Cafés, boissons gourmandes et spécialités.', kicker: 'Boisson' },
  ],

  products,

  product: {
    ingredientsTitle: 'Des ingrédients soigneusement sélectionnés',
    infoTitle: 'Informations pratiques',
    pairingsTitle: 'À goûter aussi',
    defaultPairings: ['classique', 'fruits-rouges', 'napoleon', 'gateau-kyiv'],
    addToCart: 'Ajouter au panier',
    whatsapp: 'Commander sur WhatsApp',
  },

  cakes: {
    seoTitle: 'Gâteaux sur mesure — Chat Caféiné, Chartres',
    seoDescription: 'Commandez votre gâteau sur mesure : anniversaires, fêtes, événements.',
    kicker: 'Commandes de gâteaux',
    title: 'Des gâteaux\nsur mesure',
    text: 'Des gâteaux faits maison, avec des ingrédients naturels et beaucoup d’amour. Pour toutes vos occasions : anniversaires, fêtes, événements ou simplement pour le plaisir.',
    heroImage: U(CAKES['hero']),
    formTitle: 'Créer mon gâteau sur mesure',
    formName: 'Votre prénom / nom',
    formPhone: 'Votre numéro de téléphone',
    formRequest: 'Thème, couleurs ou précisions',
    formRequestHint: 'Couleurs, décor floral, thème d’anniversaire, allergies…',
    formSubmit: 'Envoyer sur WhatsApp',
    formWhatsapp: 'Commander sur WhatsApp',
    formSuccess: 'Votre message WhatsApp est prêt ! Envoyez-le pour que nous confirmions votre gâteau et le tarif exact.',
    catImage: I('cakes/cat-cake.webp'),
    listKicker: 'Nos modèles',
    listTitle: 'Choisissez votre base',
    listText: 'Touchez une création pour choisir la taille et la personnaliser, ou lancez le configurateur sur mesure.',
    orderButton: 'Choisir ce modèle',
    items: [
      { id: 'fruits', title: 'Gâteaux\naux fruits', price: 'À partir de 35 €', basePrice: 35, minDays: 3, note: '', color: '#e6baa6', text: '#2b140a', image: U(CAKES['fruits']) },
      { id: 'chocolat', title: 'Gâteaux\nau chocolat', price: 'À partir de 40 €', basePrice: 40, minDays: 3, note: '', color: '#a1734f', text: '#fff6ea', image: U(CAKES['chocolat']) },
      { id: 'pistache', title: 'Gâteaux\naux pistaches', price: 'À partir de 45 €', basePrice: 45, minDays: 3, note: '', color: '#c1bf93', text: '#2b140a', image: U(CAKES['pistache']) },
      { id: 'evenements', title: 'Gâteaux\npour événements', price: 'À partir de 40 €', basePrice: 40, minDays: 5, note: '', color: '#eacdb0', text: '#2b140a', image: U(CAKES['evenements']) },
      { id: 'anniversaire', title: 'Gâteaux\nd’anniversaire', price: 'À partir de 35 €', basePrice: 35, minDays: 3, note: '', color: '#e4b199', text: '#2b140a', image: U(CAKES['anniversaire']) },
      { id: 'autres', title: 'Création\nsur mesure', price: 'À partir de 30 €', basePrice: 30, minDays: 3, note: '(sur demande)', color: '#e3b387', text: '#2b140a', image: U(CAKES['autres']) },
    ],
    // Tailles standards en pâtisserie française (à ajuster avec les tarifs exacts de la gérante).
    sizes: [
      { id: '4', label: '4 parts', detail: 'Ø 14 cm', mult: 0.85, minDays: 3 },
      { id: '6', label: '6 parts', detail: 'Ø 16–18 cm', mult: 1, minDays: 3 },
      { id: '8', label: '8 parts', detail: 'Ø 20 cm', mult: 1.3, minDays: 3 },
      { id: '10-12', label: '10–12 parts', detail: 'Ø 24 cm', mult: 1.75, minDays: 4 },
      { id: '15', label: '15 parts', detail: 'Ø 28 cm', mult: 2.25, minDays: 5 },
      { id: '20+', label: '20+ parts', detail: '2 étages · devis', mult: null, minDays: 7 },
    ],
    options: [
      { id: 'plus-creme', label: 'Plus de crème' },
      { id: 'plus-garniture', label: 'Plus de garniture / fruits' },
      { id: 'plus-biscuit', label: 'Plus de biscuit (plus haut)' },
      { id: 'moins-sucre', label: 'Moins sucré' },
    ],
    flavors: [
      'Selon la recette du chef',
      'Vanille',
      'Chocolat noir',
      'Fruits rouges',
      'Pistache',
      'Caramel beurre salé',
      'Citron',
    ],
    allergies: [
      'Sans fruits à coque',
      'Sans alcool',
      'Allergie à préciser',
    ],
    slots: [
      'Matin (9h30 – 12h00)',
      'Midi (12h00 – 15h00)',
      'Après-midi (15h00 – 18h15)',
    ],
    howTitle: 'Comment\nça marche ?',
    steps: [
      { icon: I('icons/bubble.webp'), title: 'Envoyez votre demande', text: 'Remplissez le formulaire\nou écrivez-nous sur WhatsApp.' },
      { icon: I('icons/whisk.webp'), title: 'Nous discutons des détails', text: 'Goût, design, taille et date\nde retrait au café.' },
      { icon: I('icons/cake.webp'), title: 'Votre gâteau est prêt !', text: 'Fait maison, avec soin,\nrien que pour vous.' },
    ],
    footerTitle: 'Chat Caféiné • Chartres',
    footerTagline: 'Pâtisseries maison • Café de spécialité • Lieu de vie gourmand',
  },

  contact: {
    seoTitle: 'Contact — Chat Caféiné, Chartres',
    seoDescription: 'Une question, une commande ou un gâteau sur mesure ? Écrivez-nous.',
    heroImage: I('contact/hero.webp'),
    heroImageMobile: I('contact/hero-m.webp'),
    title: 'Contactez-nous',
    text: 'Une question, une commande ou un gâteau sur mesure ?\nNotre équipe vous répond avec plaisir. Écrivez-nous, nous sommes ravis d’échanger avec vous !',
    labelName: 'Nom', placeholderName: 'Votre nom',
    labelPhone: 'Téléphone', placeholderPhone: 'Votre numéro de téléphone',
    labelEmail: 'E-mail', placeholderEmail: 'votre@email.fr',
    labelMessage: 'Votre message', placeholderMessage: 'Dites-nous en plus : votre demande, la date souhaitée, le nombre de personnes, etc.',
    submit: 'Envoyer',
    whatsapp: 'Nous écrire sur WhatsApp',
    success: 'Merci ! Votre message a bien été envoyé. Nous vous répondons très vite.',
    coordsTitle: 'Nos coordonnées',
    hoursTitle: 'Nos horaires',
    mapTitle: 'Où nous trouver ?',
    mapImage: I('contact/map.webp'),
    bandImage: I('contact/band.webp'),
    bandImageMobile: I('contact/band-m.webp'),
    footerTagline: 'Café familial à Chartres',
  },

  gallery: {
    seoTitle: 'Galerie — Chat Caféiné, Chartres',
    seoDescription: 'Le café, nos douceurs et nos gâteaux en images.',
    kicker: 'Chat Caféiné en images',
    title: 'Galerie',
    text: 'Touchez une photo pour découvrir la douceur, l’ajouter au panier ou personnaliser votre gâteau.',
    images: [
      { image: I('home/storefront.webp'), caption: 'Notre café à Chartres', note: 'Retrait au café et pause gourmande au cœur de Chartres.', href: '/contact', cta: 'Nous trouver' },
      { image: U(PHOTOS['classique-hero']), caption: 'Cinnamon roll classique', productId: 'classique' },
      { image: U(CAKES['hero']), caption: 'Gâteau sur mesure', note: 'Préparé à la commande selon vos envies et le nombre de parts.', cake: 'Gâteaux aux fruits' },
      { image: I('about/storefront.webp'), caption: 'Au cœur de Chartres', note: 'Pâtisseries maison préparées chaque matin avec du vrai beurre.', href: '/a-propos', cta: 'Découvrir notre histoire' },
      { image: U(PHOTOS['fraise-hero']), caption: 'Milkshake fraise', productId: 'fraise-creme' },
      { image: I('home/histoire.webp'), caption: 'Une histoire de famille', note: 'Des recettes transmises avec amour et préparées dans notre cuisine.', href: '/a-propos', cta: 'Lire notre histoire' },
      { image: U(CAKES['anniversaire']), caption: 'Gâteau d’anniversaire', note: 'Tailles de 4 à 20+ parts, inscription offerte.', cake: 'Gâteaux d’anniversaire' },
      { image: U(PHOTOS.pistache), caption: 'Roll pistache', productId: 'pistache' },
      { image: U(CAKES['autres']), caption: 'Création sur mesure', note: 'Imaginez votre propre gâteau et envoyez vos envies sur WhatsApp.', cake: 'Création sur mesure' },
    ],
  },
};

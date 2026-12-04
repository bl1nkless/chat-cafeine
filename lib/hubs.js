// Pages piliers SEO locales (Chartres 28000 / Eure-et-Loir) et fiches détaillées des 10 gâteaux sur commande.

const HUBS = {
  'cinnamon-rolls-chartres': {
    slug: 'cinnamon-rolls-chartres',
    path: '/cinnamon-rolls-chartres',
    shortTitle: 'Cinnamon Rolls Chartres',
    seoTitle: 'Cinnamon Rolls à Chartres — 12 Saveurs Maison | Chat Caféiné',
    seoDescription: 'Où manger les meilleurs cinnamon rolls à Chartres ? 12 saveurs maison au vrai beurre (4,50 €–5,50 €) & boîtes sur commande dès 4 pièces au 24 rue Noël Ballay.',
    ogImage: '/img/og-rolls.jpg',
    heroImage: '/img/real/rolls/caramel-hero.webp',
    kicker: 'Pâtisserie artisanale · 24 rue Noël Ballay, Chartres',
    title: 'Cinnamon Rolls maison\nà Chartres',
    lead: '12 saveurs roulées à la main au vrai beurre, sans margarine ni préparations industrielles : Classique, Caramel, Pistache, Fruits rouges, Cerise, Tiramisu, Noisette Nutella, Oreo… À déguster au café ou en boîte sur commande dès 4 pièces.',
    categoryId: 'rolls',
    sectionTitle: 'Nos 12 cinnamon rolls & boîte sans crème',
    sectionSub: 'Tarifs à l’unité de 4,50 € à 5,50 € · Boîte de 6 rolls sans crème à 21 € (3,50 € / pièce).',
    editorialTitle: 'Pourquoi nos roulés à la cannelle font la différence à Chartres ?',
    editorialParas: [
      'Chez **Chat Caféiné**, au **24 rue Noël Ballay à Chartres** (à quelques minutes à pied de la Cathédrale de Chartres et de la Place des Épars), chaque cinnamon roll est façonné et cuit dans notre cuisine à partir de **farine de blé de qualité, vrai beurre frais, sucre brun et cannelle aromatique**.',
      'Nous proposons aussi des **boîtes de cinnamon rolls sur mesure dès 4 pièces** (et une **boîte de 6 rolls nature sans crème à 21 €**), idéales pour un brunch, un goûter entre amis, une réunion au bureau ou un week-end à Chartres. Commandez au moins **48 h à l’avance par écrit sur WhatsApp** (acompte 50 %, retrait au café).',
    ],
    highlights: [
      { label: 'Recette', value: '100 % fait maison au vrai beurre, zéro margarine' },
      { label: 'Boîtes sur mesure', value: 'Dès 4 pièces · 48 h à l’avance · acompte 50 %' },
      { label: 'Prix à l’unité', value: 'De 4,50 € à 5,50 € (boîte de 6 nature : 21 €)' },
      { label: 'Retrait au café', value: '24 rue Noël Ballay, 28000 Chartres (lun–sam, 9h–18h30)' },
    ],
    faqTitle: 'Questions fréquentes — Cinnamon Rolls à Chartres',
    faq: [
      {
        q: 'Combien coûte un cinnamon roll chez Chat Caféiné à Chartres ?',
        a: 'Nos cinnamon rolls maison coûtent 4,50 € (Classique, Caramel), 5,00 € (Fruits rouges, Tiramisu, Pommes rôties, Chocolat, Crumble, Noisette Nutella, Amande praliné, Oreo) ou 5,50 € (Pistache, Cerise). La boîte de 6 rolls sans crème est à 21 €.',
      },
      {
        q: 'Comment commander une boîte de cinnamon rolls à Chartres ?',
        a: 'Ajoutez vos parfums préférés au panier (dès 4 pièces) et envoyez votre demande par écrit sur WhatsApp au +33 7 67 91 37 30 au moins 48 h à l’avance. Un acompte de 50 % valide la commande.',
      },
      {
        q: 'Comment conserver et réchauffer un cinnamon roll maison ?',
        a: 'Ils sont meilleurs le jour même et se conservent jusqu’à 2 jours au réfrigérateur. Passez-les 10 à 15 secondes au micro-ondes pour retrouver tout le moelleux de la pâte et le fondant du glaçage.',
      },
    ],
  },

  'tourtes-maison-chartres': {
    slug: 'tourtes-maison-chartres',
    path: '/tourtes-maison-chartres',
    shortTitle: 'Tourtes maison Chartres',
    seoTitle: 'Tourtes Maison Artisanales à Chartres (Ø 25 & 29 cm) | Chat Caféiné',
    seoDescription: 'Commandez nos tourtes salées maison à Chartres : poulet & oignons, champignons à la crème, chou-carottes, oignons verts & œufs. Ø 25 cm (30–37 €) ou Ø 29 cm.',
    ogImage: '/img/og-tourtes.jpg',
    heroImage: '/img/real/tourte.webp',
    kicker: 'Salé artisanal · Fait maison à Chartres',
    title: 'Tourtes maison\nartisanales à Chartres',
    lead: 'Quatre recettes familiales de tourtes salées dorées au four et parsemées de sésame : chou & carottes, champignons à la crème, poulet & oignons, ou oignons verts & œufs. Disponibles en deux tailles : Ø 25 cm et Ø 29 cm.',
    categoryId: 'tourtes',
    sectionTitle: 'Nos 4 tourtes maison sur commande',
    sectionSub: 'Tarifs affichés pour le format Ø 25 cm (ajoutez +5 € pour le grand format Ø 29 cm).',
    editorialTitle: 'Des tourtes généreuses pour vos repas de famille et dîners à Chartres',
    editorialParas: [
      'Inspirées des traditions culinaires familiales, nos **tourtes maison** associent une pâte dorée au vrai beurre et une garniture généreuse préparée à la commande dans notre cuisine du **24 rue Noël Ballay à Chartres**.',
      'Que ce soit pour un déjeuner convivial, un pique-nique en Eure-et-Loir ou un dîner entre amis sans passer des heures en cuisine, choisissez votre format (**Ø 25 cm** pour 4–6 personnes ou **Ø 29 cm** pour 6–8 personnes) et commandez par écrit sur WhatsApp.',
    ],
    highlights: [
      { label: 'Format Ø 25 cm', value: 'De 30 € à 37 € (4 à 6 parts généreuses)' },
      { label: 'Format Ø 29 cm', value: 'De 35 € à 42 € (6 à 8 parts généreuses)' },
      { label: 'Garnitures', value: 'Chou/carottes, Champignons/crème, Poulet/oignons, Oignons verts/œufs' },
      { label: 'Commande', value: 'Par écrit sur WhatsApp · retrait au 24 rue Noël Ballay' },
    ],
    faqTitle: 'Questions fréquentes — Tourtes maison à Chartres',
    faq: [
      {
        q: 'Quelles sont les tailles et les prix des tourtes maison Chat Caféiné ?',
        a: 'Chaque tourte existe en deux diamètres : Ø 25 cm (30 € chou/carottes, 34 € champignons/crème, 35 € poulet/oignons, 37 € oignons verts/œufs) et Ø 29 cm (+5 €, soit de 35 € à 42 €).',
      },
      {
        q: 'Comment préciser le format Ø 25 cm ou Ø 29 cm lors de la commande ?',
        a: 'Ajoutez la tourte de votre choix au panier et indiquez simplement « Ø 25 cm » ou « Ø 29 cm » dans le champ Remarque avant d’envoyer votre message sur WhatsApp.',
      },
      {
        q: 'Proposez-vous des tourtes végétariennes à Chartres ?',
        a: 'Oui ! Trois de nos quatre recettes sont sans viande : Chou, oignons & carottes, Champignons, échalotes & crème, ainsi que Oignons verts & œufs.',
      },
    ],
  },

  'patisserie-ukrainienne-chartres': {
    slug: 'patisserie-ukrainienne-chartres',
    path: '/patisserie-ukrainienne-chartres',
    shortTitle: 'Pâtisserie ukrainienne Chartres',
    seoTitle: 'Pâtisserie Ukrainienne à Chartres — Napoléon, Kiev, Médovik | Chat Caféiné',
    seoDescription: 'Goûtez les vrais gâteaux ukrainiens à Chartres : Napoléon, Gâteau Kiev aux noisettes, Médovik au miel, Le Monastère et Armstrong. Parts en vitrine ou gâteaux entiers.',
    ogImage: '/img/og-cakes.jpg',
    heroImage: '/img/real/cakes/napoleon.webp',
    kicker: 'Tradition pâtissière familiale · Chartres',
    title: 'Pâtisserie ukrainienne\nartisanale à Chartres',
    lead: 'Retrouvez au cœur de Chartres les grands classiques de la pâtisserie ukrainienne faits maison au vrai beurre : Napoléon feuilleté, Gâteau Kiev à la meringue aux noisettes, Médovik au miel, Spartak cacao et Le Monastère aux griottes.',
    categoryId: 'gateaux',
    showCakes: true,
    sectionTitle: 'Parts en vitrine selon le jour',
    sectionSub: 'Dégustez nos gâteaux à la part au café (5,50 € à 6,50 €) ou commandez un gâteau entier dès 6 personnes.',
    editorialTitle: 'Un savoir-faire pâtissier authentique au 24 rue Noël Ballay',
    editorialParas: [
      'Chez **Chat Caféiné**, nos gâteaux célèbrent les **recettes familiales ukrainiennes** transmises de génération en génération : fines couches de pâte feuilletée pour le **Napoléon**, meringue croquante aux noisettes torréfiées pour le célèbre **Gâteau Kiev**, couches fines au miel et crème vanille pour le **Médovik**.',
      'Tous nos gâteaux entiers sont confectionnés sur commande **à partir de 6 personnes**, au minimum **3 jours à l’avance**, sans margarine ni arômes artificiels. Chaque création dispose de sa propre fiche détaillée ci-dessous pour découvrir ses saveurs et lancer votre demande sur WhatsApp.',
    ],
    highlights: [
      { label: 'Grands classiques', value: 'Napoléon, Gâteau Kiev, Médovik, Spartak, Le Monastère' },
      { label: 'Gâteaux sur commande', value: '10 recettes maison · dès 6 parts · min. 3 jours' },
      { label: 'En vitrine', value: 'Parts individuelles selon la sélection du jour (5,50 €–6,50 €)' },
      { label: 'Ingrédients', value: 'Vrai beurre, mascarpone, miel, noisettes, noix & griottes' },
    ],
    faqTitle: 'Questions fréquentes — Pâtisserie ukrainienne à Chartres',
    faq: [
      {
        q: 'Où trouver un vrai Médovik ou Gâteau Kiev à Chartres ?',
        a: 'Chez Chat Caféiné, au 24 rue Noël Ballay à Chartres (28000). Nous les proposons en parts individuelles selon la vitrine du jour, et en gâteaux entiers sur commande dès 6 personnes.',
      },
      {
        q: 'Quelle est la différence entre le Médovik classique et le Spartak ?',
        a: 'Le Médovik classique associe de fines couches au miel doré et une crème pâtissière à la vanille. La version Spartak ajoute du cacao intense dans les couches au miel pour une note chocolatée équilibrée.',
      },
      {
        q: 'Peut-on commander un gâteau Napoléon pour un anniversaire à Chartres ?',
        a: 'Oui ! Notre Napoléon (en version Classique vanille ou Amande) est disponible sur commande dès 6 parts (jusqu’à 20+ parts), avec inscription personnalisée offerte, en écrivant sur WhatsApp au moins 3 jours avant.',
      },
    ],
  },

  'boissons-chartres': {
    slug: 'boissons-chartres',
    path: '/boissons-chartres',
    shortTitle: 'Café & Boissons Chartres',
    seoTitle: 'Café, Raf & Matcha à Chartres (Lait Végétal Offert) | Chat Caféiné',
    seoDescription: 'Salon de thé & café cosy au 24 rue Noël Ballay à Chartres : Raf vanille/pistache/caramel, Cappuccino signature, Matcha aux fruits, Chaï Latte, Mors chaud. Lait végétal offert.',
    ogImage: '/img/og-default.jpg',
    heroImage: '/img/home/histoire.webp',
    kicker: 'Salon de thé & Café · Chartres centre-ville',
    title: 'Café, Raf & Boissons\nsignature à Chartres',
    lead: 'Du style dans la tasse au cœur de Chartres : découvrez notre collection de boissons signature sur place ou à emporter — Raf velouté (vanille, caramel salé, pistache), Matcha aux fruits mixés, Cappuccino maison, Chaï Latte et Mors chaud aux baies. Lait végétal offert.',
    categoryId: 'boissons',
    sectionTitle: 'Notre carte des boissons signature',
    sectionSub: 'Sur place ou à emporter · Lait végétal offert sur toutes les boissons lactées · Sirop +0,50 €.',
    editorialTitle: 'Un café chaleureux rue Noël Ballay, à deux pas du centre historique',
    editorialParas: [
      'Envie d’un **vrai Raf café**, d’un **matcha aux fruits frais mixés** (fraise, mangue, canneberge ou ananas) ou d’un **chocolat chaud épais maison** à Chartres ? Chat Caféiné vous accueille dans une ambiance douce et conviviale du lundi au samedi, de 9h00 à 18h30.',
      'Parce que chacun a ses préférences, le **lait végétal est offert sans supplément**, et nos boissons fruitées chaudes (**Mors à l’argousier ou à la canneberge**, **façon vin chaud sans alcool**) sont naturellement sans lactose.',
    ],
    highlights: [
      { label: 'Spécialité phare', value: 'Raf café velouté : vanille, caramel salé maison, pistache' },
      { label: 'Lait végétal', value: 'Offert gratuitement sur toutes nos boissons chaudes' },
      { label: 'Sans caféine', value: 'Chocolat chaud maison, Mors chaud aux baies, vin chaud sans alcool' },
      { label: 'Sur place / à emporter', value: '24 rue Noël Ballay, Chartres · lun–sam 9h00–18h30' },
    ],
    faqTitle: 'Questions fréquentes — Café & boissons à Chartres',
    faq: [
      {
        q: 'Qu’est-ce que le Raf café servi chez Chat Caféiné à Chartres ?',
        a: 'Le Raf est une boisson signature veloutée préparée en émulsionnant ensemble un espresso, de la crème liquide et un parfum maison (vanille, caramel salé maison, noisette, amande ou pâte de pistache).',
      },
      {
        q: 'Le lait végétal est-il facturé en supplément ?',
        a: 'Non ! Chez Chat Caféiné, l’alternative au lait végétal est offerte sur toutes nos boissons (Raf, Cappuccino, Moka, Matcha aux fruits, Chaï Latte).',
      },
      {
        q: 'Peut-on prendre les boissons à emporter rue Noël Ballay ?',
        a: 'Oui, toute notre carte de boissons chaudes et gourmandes est disponible sur place dans notre salon cosy ou à emporter.',
      },
    ],
  },
};

// Descriptions détaillées et allergènes pour les 10 pages dédiées /gateaux/:slug
const CAKE_DETAILS = {
  'napoleon': {
    seoTitle: 'Gâteau Napoléon sur commande à Chartres (Classique ou Amande) | Chat Caféiné',
    seoDescription: 'Commandez un gâteau Napoléon maison à Chartres : pâte feuilletée fine au vrai beurre et crème pâtissière vanille ou pâte d’amande. Dès 6 parts, min. 3 jours.',
    description: 'Le grand classique pâtissier familial : de fines feuilles de pâte feuilletée maison au vrai beurre, garnies d’une crème pâtissière onctueuse à la vanille — disponible en version **Classique** ou **Amande** (à la pâte d’amande délicate).',
    variants: ['Version Classique (crème vanille)', 'Version Amande (crème & pâte d’amande)'],
    allergens: 'Contient : gluten (blé), lait, œufs. Version Amande : fruits à coque (amandes). Traces possibles d’autres fruits à coque et soja.',
  },
  'gateau-kiev': {
    seoTitle: 'Gâteau Kiev aux noisettes sur commande à Chartres | Chat Caféiné',
    seoDescription: 'Commandez le véritable Gâteau Kiev maison à Chartres : meringue croquante aux noisettes torréfiées et crème chantilly fondante. Dès 6 parts, retrait rue Noël Ballay.',
    description: 'L’emblème incontournable de la pâtisserie ukrainienne : des disques de **meringue croquante aux noisettes torréfiées**, mariés à une **crème chantilly légère et fondante** pour un contraste de textures irrésistible.',
    variants: ['Recette traditionnelle aux noisettes & chantilly', 'Option moins sucré disponible sur demande'],
    allergens: 'Contient : œufs, lait, fruits à coque (noisettes), gluten (blé). Traces possibles d’autres fruits à coque et soja.',
  },
  'medoviks': {
    seoTitle: 'Gâteau Médovik au miel & Spartak sur commande à Chartres | Chat Caféiné',
    seoDescription: 'Commandez un gâteau Médovik au miel maison à Chartres : version Classique vanille, Spartak cacao ou touche fruits rouges. Dès 6 parts, fait maison au vrai beurre.',
    description: 'Dans la plus pure tradition familiale : de **fines couches moelleuses au miel**, imbibées d’une crème pâtissière onctueuse à la vanille. Existe en **Médovik Classique**, en **Spartak cacao** (couches au miel et cacao intense) ou avec une touche acidulée de fruits rouges.',
    variants: ['Médovik Classique (miel & vanille)', 'Médovik Spartak (miel & cacao)', 'Touche fruits rouges en option'],
    allergens: 'Contient : gluten (blé), lait, œufs, miel. Traces possibles de fruits à coque et soja.',
  },
  'armstrong': {
    seoTitle: 'Gâteau Armstrong Chocolat 70 % sur commande à Chartres | Chat Caféiné',
    seoDescription: 'Commandez le gâteau Armstrong chocolat noir 70 % à Chartres : crème truffe, éclats de chocolat et noix, notes orange, griotte ou caramel. Dès 6 parts, min. 3 jours.',
    description: 'Le rendez-vous des amateurs de grand chocolat : un biscuit intense au **chocolat noir 70 %**, une **crème truffe veloutée**, des éclats de chocolat et des noix croquantes, sublimés au choix par des notes d’orange, de griotte ou de caramel (avec ou sans alcool).',
    variants: ['Note Orange, Griotte ou Caramel au choix', 'Version avec ou sans alcool'],
    allergens: 'Contient : gluten (blé), lait, œufs, soja (chocolat), fruits à coque (noix). Traces possibles d’autres fruits à coque.',
  },
  'marta': {
    seoTitle: 'Gâteau Marta (6 saveurs au choix) sur commande à Chartres | Chat Caféiné',
    seoDescription: 'Commandez le gâteau Marta maison à Chartres : 6 saveurs au choix (fraise, framboise, pistache, mangue, noisette…). Idéal anniversaire dès 6 parts, retrait au café.',
    description: 'Un gâteau élégant, frais et gourmand décliné en **6 saveurs au choix** (fraise, framboise, pistache, mangue, noisette…), parfait pour un anniversaire, un baptême ou une fête familiale à Chartres.',
    variants: ['Fraise', 'Framboise', 'Pistache', 'Mangue', 'Noisette', 'Association sur mesure'],
    allergens: 'Contient : gluten (blé), lait, œufs. Fruits à coque selon le parfum choisi (pistache, noisette). Traces possibles de soja.',
  },
  'monastere': {
    seoTitle: 'Gâteau Le Monastère aux griottes sur commande à Chartres | Chat Caféiné',
    seoDescription: 'Commandez Le Monastère maison à Chartres : tubes de pâte sablée garnis de griottes acidulées, crème mascarpone douce et noix de coco. Dès 6 parts, min. 3 jours.',
    description: 'Un gâteau sculptural aussi beau à la découpe que délicieux : des **tubes de pâte sablée maison** garnis de **griottes juteuses**, empilés en pyramide et enveloppés d’une **crème mascarpone légère** et de noix de coco râpée.',
    variants: ['Recette originale aux griottes, mascarpone & coco'],
    allergens: 'Contient : gluten (blé), lait, œufs. Traces possibles de fruits à coque et soja.',
  },
  'roux-renard': {
    seoTitle: 'Gâteau Carotte Roux Renard (Carrot Cake) à Chartres | Chat Caféiné',
    seoDescription: 'Commandez le carrot cake Roux Renard maison à Chartres : carotte, zeste d’orange fraîche, noix croquantes et crème mascarpone. Dès 6 parts, 24 rue Noël Ballay.',
    description: 'Notre interprétation généreuse et parfumée du carrot cake : un **biscuit ultra moelleux aux carottes**, relevé de **zeste d’orange fraîche** et de **noix croquantes**, marié à une crème mascarpone douce et légère.',
    variants: ['Recette originale carotte, orange, noix & mascarpone', 'Option sans noix sur demande'],
    allergens: 'Contient : gluten (blé), lait, œufs, fruits à coque (noix). Traces possibles d’autres fruits à coque et soja.',
  },
  'routa-rouge': {
    seoTitle: 'Gâteau Routa Rouge (pavot, griottes & noix) à Chartres | Chat Caféiné',
    seoDescription: 'Commandez le gâteau Routa Rouge maison à Chartres : pâte sablée, meringue au pavot, griottes acidulées et noix. Gâteau artisanal sur commande dès 6 parts.',
    description: 'Une recette ukrainienne riche en caractère qui marie **pâte sablée fondante**, **meringue aérienne aux graines de pavot**, **griottes acidulées** et **noix croquantes** dans un équilibre remarquable.',
    variants: ['Recette originale sablé, meringue pavot, griottes & noix'],
    allergens: 'Contient : gluten (blé), lait, œufs, fruits à coque (noix), graines de pavot. Traces possibles de soja.',
  },
  'roule-meringue': {
    seoTitle: 'Roulé Meringué aux fruits rouges sur commande à Chartres | Chat Caféiné',
    seoDescription: 'Commandez un Roulé Meringué artisanal à Chartres : meringue fondante nuageuse, crème légère et fruits rouges frais. Fait maison dès 6 parts chez Chat Caféiné.',
    description: 'Un dessert léger comme un nuage : une **meringue cuite à point** (légèrement croquante dehors, fondante dedans), roulée autour d’une **crème fouettée délicate** et d’une garniture fraîche aux **fruits rouges**.',
    variants: ['Fruits rouges de saison', 'Option touche pistache sur demande'],
    allergens: 'Contient : œufs, lait. Traces possibles de gluten, fruits à coque et soja.',
  },
  'prune-ivre': {
    seoTitle: 'Gâteau La Prune Ivre (prunes au vin & chocolat) à Chartres | Chat Caféiné',
    seoDescription: 'Commandez La Prune Ivre maison à Chartres : meringue, prunes macérées au vin et chocolat intense. Pâtisserie artisanale sur commande dès 6 parts, min. 3 jours.',
    description: 'Une création audacieuse et raffinée pour les amateurs de saveurs profondes : **meringue délicate**, **prunes fondantes macérées au vin** et **chocolat noir intense**, préparée maison sur commande.',
    variants: ['Recette originale prunes au vin & chocolat', 'Adaptation sans alcool possible sur demande'],
    allergens: 'Contient : œufs, lait, gluten (blé), soja (chocolat). Contient de l’alcool (sauf demande sans alcool). Traces possibles de fruits à coque.',
  },
};

module.exports = { HUBS, CAKE_DETAILS };

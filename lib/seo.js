// Moteur SEO & Données structurées Schema.org (@graph), Sitemap XML avec images, Manifeste PWA et llms.txt.
const { oneLine, photo, wa } = require('./views/util');

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BUILD_DATE = new Date().toISOString().slice(0, 10);

function siteOrigin(url) {
  return (process.env.SITE_URL || (url && url.origin) || '').replace(/\/+$/, '');
}

function absUrl(origin, u) {
  if (!u) return '';
  if (/^https?:\/\//.test(u)) return u;
  return origin ? origin + (u.startsWith('/') ? u : '/' + u) : u;
}

const xmlEsc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// ---------- Entités globales Schema.org ----------
function bakeryEntity(c, origin) {
  const s = c.settings;
  const geo = s.geo || { lat: 48.44555, lng: 1.48548 };
  const street = s.streetAddress || '24 rue Noël Ballay';
  const postalCode = s.postalCode || '28000';
  const region = s.region || 'Centre-Val de Loire';
  const images = [
    absUrl(origin, '/img/og-default.jpg'),
    absUrl(origin, '/img/real/rolls/caramel-hero.webp'),
    absUrl(origin, '/img/real/cakes/hero.webp'),
    absUrl(origin, '/img/real/tourte.webp'),
  ].filter(Boolean);

  return {
    '@type': ['Bakery', 'CafeOrCoffeeShop'],
    '@id': `${origin}/#bakery`,
    name: s.siteName,
    alternateName: `${s.siteName} ${s.city}`,
    description: c.home.seoDescription,
    url: `${origin}/`,
    logo: {
      '@type': 'ImageObject',
      url: absUrl(origin, '/img/icon-512.png'),
      width: 512,
      height: 512,
    },
    image: images,
    telephone: s.phone,
    email: s.email,
    priceRange: '€',
    currenciesAccepted: 'EUR',
    paymentAccepted: 'Espèces, Carte bancaire, Lien de prépaiement (acompte 50 %)',
    acceptsReservations: false,
    hasMenu: `${origin}/menu`,
    hasMap: s.mapsUrl,
    servesCuisine: [
      'Pâtisserie artisanale',
      'Cinnamon rolls',
      'Pâtisserie ukrainienne',
      'Tourtes maison',
      'Café de spécialité',
      'Salon de thé',
    ],
    areaServed: [
      { '@type': 'City', name: s.city },
      { '@type': 'AdministrativeArea', name: 'Eure-et-Loir' },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: street,
      postalCode,
      addressLocality: s.city,
      addressRegion: region,
      addressCountry: 'FR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: geo.lat,
      longitude: geo.lng,
    },
    openingHoursSpecification: (s.openDays || [1, 2, 3, 4, 5, 6]).map((d) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${DAY_NAMES[d]}`,
      opens: s.openFrom || '09:00',
      closes: s.openTo || '18:30',
    })),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: s.phone,
      url: wa(s),
      availableLanguage: ['French', 'Ukrainian', 'Russian'],
      contactOption: 'HearingImpairedSupported',
    },
    sameAs: [s.instagram, s.facebook, s.tiktok].filter((u) => u && !/^https?:\/\/(www\.)?(facebook|tiktok)\.com\/?$/.test(u)),
  };
}

function websiteEntity(c, origin) {
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: `${c.settings.siteName} — ${c.settings.city}`,
    description: c.home.seoDescription,
    inLanguage: 'fr-FR',
    publisher: { '@id': `${origin}/#bakery` },
  };
}

function breadcrumbs(origin, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: absUrl(origin, it.path),
    })),
  };
}

function faqEntity(items) {
  if (!items || !items.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.q,
      acceptedAnswer: { '@type': 'Answer', text: q.a },
    })),
  };
}

function wrapGraph(nodes) {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}

// ---------- Graphes Schema.org par page ----------
function homeGraph(c, origin) {
  const featured = (c.home.featured || [])
    .map((id) => c.products.find((p) => p.id === id && p.visible !== false))
    .filter(Boolean);
  return wrapGraph([
    bakeryEntity(c, origin),
    websiteEntity(c, origin),
    {
      '@type': 'WebPage',
      '@id': `${origin}/#webpage`,
      url: `${origin}/`,
      name: c.home.seoTitle,
      description: c.home.seoDescription,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#bakery` },
      primaryImageOfPage: { '@type': 'ImageObject', url: absUrl(origin, '/img/og-default.jpg') },
    },
    featured.length ? {
      '@type': 'ItemList',
      name: `Spécialités maison — ${c.settings.siteName} ${c.settings.city}`,
      itemListElement: featured.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${origin}/produit/${encodeURIComponent(p.id)}`,
        name: p.name,
      })),
    } : null,
    faqEntity(c.home.faq),
  ]);
}

function menuGraph(c, origin) {
  const sections = c.categories.map((cat) => {
    const items = c.products.filter((p) => p.category === cat.id && p.visible !== false);
    if (!items.length) return null;
    return {
      '@type': 'MenuSection',
      name: cat.title,
      description: cat.subtitle,
      hasMenuItem: items.map((p) => ({
        '@type': 'MenuItem',
        name: p.name,
        description: p.tagline || p.description || '',
        image: absUrl(origin, photo(p.image, 1200)),
        url: `${origin}/produit/${encodeURIComponent(p.id)}`,
        offers: {
          '@type': 'Offer',
          price: (Number(p.price) || 0).toFixed(2),
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStoreOnly',
        },
      })),
    };
  }).filter(Boolean);

  return wrapGraph([
    bakeryEntity(c, origin),
    websiteEntity(c, origin),
    breadcrumbs(origin, [
      { name: 'Accueil', path: '/' },
      { name: 'Notre menu', path: '/menu' },
    ]),
    {
      '@type': 'Menu',
      '@id': `${origin}/menu#menu`,
      name: `Carte et tarifs — ${c.settings.siteName} ${c.settings.city}`,
      description: c.menu.seoDescription,
      url: `${origin}/menu`,
      inLanguage: 'fr-FR',
      hasMenuSection: sections,
    },
  ]);
}

function cakesGraph(c, origin) {
  const k = c.cakes;
  return wrapGraph([
    bakeryEntity(c, origin),
    websiteEntity(c, origin),
    breadcrumbs(origin, [
      { name: 'Accueil', path: '/' },
      { name: 'Gâteaux sur commande', path: '/gateaux' },
    ]),
    {
      '@type': 'CollectionPage',
      '@id': `${origin}/gateaux#webpage`,
      url: `${origin}/gateaux`,
      name: k.seoTitle,
      description: k.seoDescription,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#bakery` },
      mainEntity: {
        '@type': 'ItemList',
        name: `Collection de gâteaux maison sur commande à ${c.settings.city}`,
        numberOfItems: (k.items || []).length,
        itemListElement: (k.items || []).map((it, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Product',
            name: oneLine(it.title),
            description: it.note || `Gâteau artisanal fait maison sur commande dès 6 personnes chez ${c.settings.siteName} à ${c.settings.city}.`,
            image: absUrl(origin, photo(it.image, 1200)),
            brand: { '@id': `${origin}/#bakery` },
            url: `${origin}/gateaux?model=${encodeURIComponent(it.id || '')}`,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'EUR',
              availability: 'https://schema.org/PreOrder',
              seller: { '@id': `${origin}/#bakery` },
            },
          },
        })),
      },
    },
    (k.steps && k.steps.length) ? {
      '@type': 'HowTo',
      name: `Comment commander un gâteau sur mesure chez ${c.settings.siteName} à ${c.settings.city}`,
      description: k.text,
      step: k.steps.map((st, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: st.title,
        text: oneLine(st.text),
      })),
    } : null,
    faqEntity(k.faq),
  ]);
}

function productGraph(c, origin, p) {
  const cat = c.categories.find((x) => x.id === p.category) || { id: '', title: 'Menu', kicker: '' };
  const fullName = `${p.kicker || cat.kicker ? (p.kicker || cat.kicker) + ' ' : ''}${p.title || p.name}`;
  return wrapGraph([
    bakeryEntity(c, origin),
    websiteEntity(c, origin),
    breadcrumbs(origin, [
      { name: 'Accueil', path: '/' },
      { name: 'Menu', path: '/menu' },
      ...(cat.id ? [{ name: cat.title, path: `/menu#${cat.id}` }] : []),
      { name: p.name, path: `/produit/${encodeURIComponent(p.id)}` },
    ]),
    {
      '@type': 'Product',
      '@id': `${origin}/produit/${encodeURIComponent(p.id)}#product`,
      sku: `cc-${p.id}`,
      name: fullName,
      category: cat.title,
      description: p.description || p.tagline || '',
      image: [absUrl(origin, photo(p.hero || p.image, 1200))].filter(Boolean),
      brand: { '@id': `${origin}/#bakery` },
      offers: {
        '@type': 'Offer',
        url: `${origin}/produit/${encodeURIComponent(p.id)}`,
        priceCurrency: 'EUR',
        price: (Number(p.price) || 0).toFixed(2),
        availability: 'https://schema.org/InStoreOnly',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': `${origin}/#bakery` },
        areaServed: { '@type': 'City', name: c.settings.city },
      },
    },
  ]);
}

function galleryGraph(c, origin) {
  return wrapGraph([
    bakeryEntity(c, origin),
    websiteEntity(c, origin),
    breadcrumbs(origin, [
      { name: 'Accueil', path: '/' },
      { name: 'Galerie', path: '/galerie' },
    ]),
    {
      '@type': 'ImageGallery',
      '@id': `${origin}/galerie#gallery`,
      name: c.gallery.seoTitle,
      description: c.gallery.seoDescription,
      url: `${origin}/galerie`,
      inLanguage: 'fr-FR',
      about: { '@id': `${origin}/#bakery` },
      associatedMedia: (c.gallery.images || []).map((it) => ({
        '@type': 'ImageObject',
        contentUrl: absUrl(origin, photo(it.image, 1200)),
        name: it.caption,
        description: it.note || it.caption,
      })),
    },
  ]);
}

function aboutGraph(c, origin) {
  return wrapGraph([
    bakeryEntity(c, origin),
    websiteEntity(c, origin),
    breadcrumbs(origin, [
      { name: 'Accueil', path: '/' },
      { name: 'À propos', path: '/a-propos' },
    ]),
    {
      '@type': 'AboutPage',
      '@id': `${origin}/a-propos#webpage`,
      url: `${origin}/a-propos`,
      name: c.about.seoTitle,
      description: c.about.seoDescription,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${origin}/#website` },
      mainEntity: { '@id': `${origin}/#bakery` },
    },
  ]);
}

function contactGraph(c, origin) {
  return wrapGraph([
    bakeryEntity(c, origin),
    websiteEntity(c, origin),
    breadcrumbs(origin, [
      { name: 'Accueil', path: '/' },
      { name: 'Contact', path: '/contact' },
    ]),
    {
      '@type': 'ContactPage',
      '@id': `${origin}/contact#webpage`,
      url: `${origin}/contact`,
      name: c.contact.seoTitle,
      description: c.contact.seoDescription,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${origin}/#website` },
      mainEntity: { '@id': `${origin}/#bakery` },
    },
    faqEntity(c.contact.faq),
  ]);
}

function legalGraph(c, origin, title, path) {
  return wrapGraph([
    websiteEntity(c, origin),
    breadcrumbs(origin, [
      { name: 'Accueil', path: '/' },
      { name: title, path },
    ]),
    {
      '@type': 'WebPage',
      url: absUrl(origin, path),
      name: title,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${origin}/#website` },
    },
  ]);
}

// ---------- Sitemap XML avec extension Google Images ----------
function buildSitemapXml(c, origin) {
  const entries = [
    {
      path: '/', priority: '1.0', changefreq: 'weekly',
      images: [
        { loc: '/img/og-default.jpg', title: `${c.settings.siteName} — Cinnamon rolls, gâteaux & café à ${c.settings.city}` },
        { loc: c.home.storyImage, title: `Histoire de famille chez ${c.settings.siteName} à ${c.settings.city}` },
      ],
    },
    { path: '/menu', priority: '0.9', changefreq: 'weekly', images: [] },
    {
      path: '/gateaux', priority: '0.9', changefreq: 'weekly',
      images: (c.cakes.items || []).map((it) => ({ loc: it.image, title: `${oneLine(it.title)} — Gâteau maison sur commande à ${c.settings.city}` })),
    },
    {
      path: '/galerie', priority: '0.8', changefreq: 'weekly',
      images: (c.gallery.images || []).map((it) => ({ loc: it.image, title: it.caption })),
    },
    { path: '/a-propos', priority: '0.7', changefreq: 'monthly', images: [{ loc: c.about.heroImage, title: `À propos de ${c.settings.siteName} à ${c.settings.city}` }] },
    { path: '/contact', priority: '0.8', changefreq: 'monthly', images: [{ loc: c.contact.heroImage, title: `Contact ${c.settings.siteName} — 24 rue Noël Ballay, ${c.settings.city}` }] },
    ...c.products.filter((p) => p.visible !== false).map((p) => ({
      path: '/produit/' + encodeURIComponent(p.id),
      priority: '0.8',
      changefreq: 'weekly',
      images: [{ loc: photo(p.hero || p.image, 1200), title: `${p.name} — ${c.settings.siteName} ${c.settings.city}` }],
    })),
    { path: '/mentions-legales', priority: '0.2', changefreq: 'yearly', images: [] },
    { path: '/confidentialite', priority: '0.2', changefreq: 'yearly', images: [] },
    { path: '/cgv', priority: '0.3', changefreq: 'yearly', images: [] },
  ];

  const blocks = entries.map((e) => {
    const imgs = (e.images || [])
      .filter((im) => im && im.loc)
      .map((im) => `    <image:image>\n      <image:loc>${xmlEsc(absUrl(origin, im.loc))}</image:loc>${im.title ? `\n      <image:title>${xmlEsc(im.title)}</image:title>` : ''}\n    </image:image>`)
      .join('\n');
    return `  <url>\n    <loc>${xmlEsc(origin + e.path)}</loc>\n    <lastmod>${BUILD_DATE}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>${imgs ? '\n' + imgs : ''}\n  </url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${blocks.join('\n')}\n</urlset>\n`;
}

// ---------- llms.txt (AI Search / GEO : ChatGPT, Perplexity, Google AI Overviews) ----------
function buildLlmsTxt(c, origin) {
  const s = c.settings;
  const byCat = (id) => c.products.filter((p) => p.category === id && p.visible !== false);
  const fmt = (n) => (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';

  const lines = [
    `# ${s.siteName} — Pâtisserie artisanale, Cinnamon Rolls & Café à ${s.city}`,
    '',
    `> ${s.tagline}. Pâtisserie maison au vrai beurre (sans margarine ni préparations industrielles), 12 saveurs de cinnamon rolls, tourtes salées artisanales, gâteaux traditionnels ukrainiens sur commande et boissons signature au cœur de Chartres.`,
    '',
    '## Coordonnées & Accès',
    `- **Adresse** : ${s.address}`,
    `- **Google Maps** : ${s.mapsUrl}`,
    `- **Horaires** : ${oneLine(s.hours)}`,
    `- **WhatsApp (écrit uniquement — ne pas téléphoner)** : ${s.phone} (${wa(s)})`,
    `- **Instagram** : ${s.instagram} (${s.instagramHandle})`,
    `- **Retrait** : ${s.pickupTitle} (${s.pickupNote})`,
    '',
    '## Pages principales',
    `- [Accueil](${origin}/): Présentation, accès rapide et spécialités du jour`,
    `- [Notre menu](${origin}/menu): Carte complète avec tarifs (cinnamon rolls, tourtes maison, gâteaux, boissons)`,
    `- [Gâteaux sur commande](${origin}/gateaux): 10 gâteaux maison dès 6 personnes (min. 3 jours à l’avance, acompte 50 %)`,
    `- [Galerie](${origin}/galerie): Photos réelles de nos créations`,
    `- [À propos](${origin}/a-propos): Notre histoire de famille et Katia, notre mascotte`,
    `- [Contact](${origin}/contact): Commande par écrit sur WhatsApp, horaires et plan d’accès`,
    `- [CGV & Allergènes](${origin}/cgv): Règles de commande, acompte et informations allergènes INCO`,
    '',
    '## Cinnamon Rolls maison (boîte sur mesure dès 4 pièces, 48 h à l’avance, acompte 50 %)',
    ...byCat('rolls').map((p) => `- [${p.name}](${origin}/produit/${encodeURIComponent(p.id)}) — ${fmt(p.price)} : ${p.tagline}`),
    '',
    '## Tourtes maison artisanales (Ø 25 cm ou Ø 29 cm)',
    ...byCat('tourtes').map((p) => `- [${p.name}](${origin}/produit/${encodeURIComponent(p.id)}) — dès ${fmt(p.price)} : ${p.tagline}`),
    '',
    '## Gâteaux sur commande (dès 6 personnes, min. 3 jours, tarif communiqué sur WhatsApp, acompte 50 %)',
    ...(c.cakes.items || []).map((it) => `- **${oneLine(it.title)}** : ${it.note}`),
    '',
    '## Boissons signature (sur place ou à emporter · lait végétal offert)',
    ...byCat('boissons').map((p) => `- [${p.name}](${origin}/produit/${encodeURIComponent(p.id)}) — ${fmt(p.price)} : ${p.tagline}`),
    '',
  ];
  return lines.join('\n');
}

// ---------- Web App Manifest ----------
function buildManifest(c) {
  const s = c.settings;
  return {
    name: `${s.siteName} — Pâtisserie & Café à ${s.city}`,
    short_name: s.siteName,
    description: c.home.seoDescription,
    lang: 'fr-FR',
    start_url: '/',
    display: 'standalone',
    background_color: '#f6efe5',
    theme_color: '#3b1f12',
    icons: [
      { src: '/img/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
}

module.exports = {
  siteOrigin,
  absUrl,
  homeGraph,
  menuGraph,
  cakesGraph,
  productGraph,
  galleryGraph,
  aboutGraph,
  contactGraph,
  legalGraph,
  buildSitemapXml,
  buildLlmsTxt,
  buildManifest,
};

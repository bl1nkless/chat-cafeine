// Menu : toute la carte sur une page, avec une barre de rubriques qui reste visible.
const { esc, img } = require('../util');
const { hero, secHead, menuItem, visible } = require('../ui');
const { page } = require('../chrome');
const seo = require('../../seo');

module.exports = function menu(c, { url }) {
  const m = c.menu;
  const groups = c.categories
    .map((cat) => ({ cat, items: c.products.filter((p) => p.category === cat.id && visible(p)) }))
    .filter((x) => x.items.length);

  const nav = `<nav class="cats" aria-label="Rubriques du menu" data-cats>
    <div class="cats__in">${groups.map(({ cat, items }, i) => `<a class="${i === 0 ? 'is-active' : ''}" href="#${esc(cat.id)}">${esc(cat.title)} <small>${items.length}</small></a>`).join('')}</div>
  </nav>`;

  const catExtra = (id) => {
    if (id === 'rolls') return `<div class="menu-foot"><p>Boîtes sur mesure dès 4 pièces · commande 48 h à l’avance (acompte 50 %).</p><a class="menu-foot__link" href="/cinnamon-rolls-chartres">En savoir plus →</a></div>`;
    if (id === 'tourtes') return `<div class="menu-foot"><p>Ø 25 cm (tarif affiché) ou Ø 29 cm (+5 €) — précisez votre taille dans le panier.</p><a class="menu-foot__link" href="/tourtes-maison-chartres">Formats &amp; détails →</a></div>`;
    if (id === 'gateaux') return `<div class="menu-custom" data-reveal><div><strong>Envie d’un gâteau entier sur commande ?</strong><span>10 recettes maison (Napoléon, Gâteau Kiev, Médovik…) dès 6 personnes, min. 3 jours à l’avance.</span></div><a class="btn btn--dark btn--sm" href="/gateaux">Voir les 10 gâteaux</a></div>`;
    if (id === 'boissons') return `<div class="menu-foot"><p>Sur place ou à emporter · lait végétal offert sur toutes nos boissons lactées.</p><a class="menu-foot__link" href="/boissons-chartres">Nos boissons signature →</a></div>`;
    return '';
  };

  const sections = groups.map(({ cat, items }) => `<section class="sec sec--menu" id="${esc(cat.id)}" data-cat-section>
      ${secHead({ title: cat.title, text: cat.subtitle })}
      <div class="mlist">${items.map(menuItem).join('')}</div>
      ${catExtra(cat.id)}
    </section>`).join('');

  const main = `
  ${hero({ kicker: m.kicker, title: m.title, text: m.subtitle, media: img(m.catImage, 'Mascotte du Chat Caféiné', 'hero__img hero__img--contain', { eager: true }), cls: 'hero--short' })}
  ${nav}
  ${sections}
  <section class="sec sec--flush">
    <p class="menu-allergens"><strong>Allergènes (règlement INCO) :</strong> les principaux allergènes figurent sur chaque fiche produit. Tous nos produits sont préparés dans un atelier utilisant gluten, lait, œufs, fruits à coque, soja et sésame. <a href="/cgv#allergenes">Voir la liste complète</a>.</p>
  </section>`;
  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    name: 'menu',
    title: m.seoTitle,
    description: m.seoDescription,
    ogImage: '/img/og-rolls.jpg',
    ogAlt: `Menu et tarifs — ${c.settings.siteName} à ${c.settings.city}`,
    jsonLd: seo.menuGraph(c, origin),
    main,
  });
};

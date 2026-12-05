// Menu : toute la carte sur une page, avec une barre de rubriques qui reste visible.
const { esc, img } = require('../util');
const { illustration } = require('../illustrations');
const { hero, secHead, menuItem, visible } = require('../ui');
const { page } = require('../chrome');
const { ui } = require('../../i18n');
const seo = require('../../seo');

module.exports = function menu(c, { url, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const m = c.menu;
  const groups = c.categories
    .map((cat) => ({ cat, items: c.products.filter((p) => p.category === cat.id && visible(p)) }))
    .filter((x) => x.items.length);

  const nav = `<nav class="cats" aria-label="${esc(t.menuCatsAria)}" data-cats>
    <div class="cats__in">${groups.map(({ cat, items }, i) => `<a class="${i === 0 ? 'is-active' : ''}" href="#${esc(cat.id)}">${esc(cat.title)} <small>${items.length}</small></a>`).join('')}</div>
  </nav>`;

  const catExtra = (id) => {
    if (id === 'rolls') return `<div class="menu-foot"><a class="menu-foot__link" href="/cinnamon-rolls-chartres">${esc(t.menuRollsLink)}</a></div>`;
    if (id === 'tourtes') return `<div class="menu-foot"><a class="menu-foot__link" href="/tourtes-maison-chartres">${esc(t.menuTourtesLink)}</a></div>`;
    if (id === 'gateaux') return `<div class="menu-custom" data-reveal><div><strong>${esc(t.menuCakesTitle)}</strong><span>${esc(t.menuCakesSub)}</span></div><a class="btn btn--dark btn--sm" href="/gateaux">${esc(t.menuCakesBtn)}</a></div>`;
    if (id === 'boissons') return `<div class="menu-foot"><a class="menu-foot__link" href="/boissons-chartres">${esc(t.menuDrinksLink)}</a></div>`;
    return '';
  };

  const sections = groups.map(({ cat, items }) => `<section class="sec sec--menu" id="${esc(cat.id)}" data-cat-section>
      ${secHead({ title: cat.title, text: cat.subtitle })}
      <div class="mlist">${items.map((p) => menuItem(p, lang)).join('')}</div>
      ${catExtra(cat.id)}
    </section>`).join('');

  const main = `
  ${hero({ kicker: m.kicker, title: m.title, text: m.subtitle, media: img(m.catImage, 'Chat Caféiné', 'hero__img hero__img--contain', { eager: true }), after: `<div class="menu-hero-ill only-m">${illustration('cinnamonRoll')}</div>`, cls: 'hero--short' })}
  ${nav}
  ${sections}
  <section class="sec sec--flush">
    <p class="menu-allergens"><strong>${esc(t.menuAllergensStrong)}</strong> ${esc(t.menuAllergensText)} <a href="/cgv#allergenes">${esc(t.menuAllergensLink)}</a>.</p>
  </section>`;
  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    lang,
    explicitLang,
    name: 'menu',
    title: m.seoTitle,
    description: m.seoDescription,
    ogImage: '/img/og-rolls.jpg',
    ogAlt: `${c.settings.siteName} — ${c.settings.city}`,
    jsonLd: seo.menuGraph(c, origin),
    main,
  });
};

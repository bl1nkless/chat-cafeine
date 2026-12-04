// Pages piliers SEO locales (Chartres) : /cinnamon-rolls-chartres, /tourtes-maison-chartres, /patisserie-ukrainienne-chartres, /boissons-chartres.
const { esc, nl, oneLine, paras, wa, img } = require('../util');
const { icon } = require('../icons');
const { hero, secHead, menuItem, faqBlock, linkBtn, visible } = require('../ui');
const { page } = require('../chrome');
const { HUBS } = require('../../hubs');
const seo = require('../../seo');

module.exports = function hub(c, { url, slug }) {
  const s = c.settings;
  const h = HUBS[slug];
  const items = c.products.filter((p) => p.category === h.categoryId && visible(p));
  const otherHubs = Object.values(HUBS).filter((x) => x.slug !== slug);

  const cakeCards = h.showCakes ? `<section class="sec sec--alt" id="gateaux-entiers">
    ${secHead({
      kicker: 'Dès 6 personnes · min. 3 jours',
      title: 'Nos 10 gâteaux entiers sur commande',
      text: 'Découvrez chaque recette en détail ou ouvrez notre configurateur WhatsApp en 3 étapes.',
      link: { href: '/gateaux', label: 'Configurer un gâteau' },
    })}
    <ul class="hub-cakes">${(c.cakes.items || []).map((it) => `<li>
      <a class="hub-cake" href="/gateaux/${encodeURIComponent(it.id)}">
        <div class="hub-cake__img">${img(it.image, `${oneLine(it.title)} — ${s.siteName} ${s.city}`, '', { sizes: '(max-width: 959.98px) 50vw, 20vw' })}</div>
        <div class="hub-cake__body">
          <strong>${nl(it.title)}</strong>
          ${it.note ? `<span>${esc(it.note)}</span>` : ''}
          <em>Voir la fiche →</em>
        </div>
      </a>
    </li>`).join('')}</ul>
  </section>` : '';

  const main = `
  <div class="hub-top">
    <nav class="crumbs" aria-label="Fil d'Ariane">
      <a href="/">Accueil</a>${icon('chevron')}<a href="/menu">Menu</a>${icon('chevron')}<b>${esc(h.shortTitle)}</b>
    </nav>
  </div>

  ${hero({
    kicker: h.kicker,
    title: h.title,
    text: h.lead,
    cls: 'hero--hub',
    media: img(h.heroImage, `${oneLine(h.title)} — ${s.siteName}`, 'hero__img', { eager: true, fetchpriority: 'high' }),
    actions: linkBtn('#selection', 'Voir la carte & tarifs') +
      linkBtn(wa(s, `Bonjour ${s.siteName} ! Je souhaite commander (${h.shortTitle}).`), 'Commander sur WhatsApp', 'btn--wa', 'whatsapp', { target: '_blank', rel: 'noopener' }),
  })}

  <section class="sec" id="selection">
    ${secHead({ title: h.sectionTitle, text: h.sectionSub, link: { href: '/menu', label: 'Toute la carte' } })}
    <div class="mlist">${items.map(menuItem).join('')}</div>
  </section>

  ${cakeCards}

  <section class="sec ${h.showCakes ? '' : 'sec--alt'}">
    <div class="hub-story">
      <div class="hub-story__text">
        <h2 class="t-h2">${esc(h.editorialTitle)}</h2>
        <div class="t-body prose">${paras(h.editorialParas.join('\n\n'))}</div>
      </div>
      <dl class="facts hub-facts">
        ${h.highlights.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('')}
      </dl>
    </div>
  </section>

  ${faqBlock(h.faq, h.faqTitle, h.showCakes ? 'sec sec--alt' : 'sec')}

  <section class="sec sec--tight">
    ${secHead({ title: `Découvrir aussi chez ${s.siteName} à ${s.city}`, align: 'center' })}
    <nav class="hub-links" aria-label="Autres spécialités à Chartres">
      ${otherHubs.map((x) => `<a href="${esc(x.path)}">${esc(x.shortTitle)} →</a>`).join('')}
      <a href="/gateaux">Gâteaux sur commande →</a>
      <a href="/galerie">Galerie photos →</a>
    </nav>
  </section>`;

  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    name: 'hub',
    title: h.seoTitle,
    description: h.seoDescription,
    ogImage: h.ogImage,
    ogAlt: `${oneLine(h.title)} — ${s.siteName}`,
    preloadImage: h.heroImage,
    jsonLd: seo.hubGraph(c, origin, h, items),
    main,
  });
};

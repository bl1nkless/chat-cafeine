// Accueil.
const { esc, nl, oneLine, wa, img, pic } = require('../util');
const { hero, secHead, byIds, productRail, linkBtn, openStatus } = require('../ui');
const { page } = require('../chrome');
const { ui } = require('../../i18n');
const seo = require('../../seo');

module.exports = function home(c, { url, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const s = c.settings, h = c.home;
  const catCount = (id) => c.products.filter((p) => p.category === id && p.visible !== false).length;
  const cakeShowcase = ['napoleon', 'gateau-kiev', 'armstrong', 'marta']
    .map((id) => (c.cakes.items || []).find((it) => it.id === id))
    .filter(Boolean);
  const cakeCard = (it) => `<article class="hcake" style="--lab:${esc(it.color)};--lab-text:${esc(it.text || '#2b140a')}">
    <a class="hcake__link" href="/gateaux?model=${encodeURIComponent(it.id)}" aria-label="${esc(t.homeCakeAria(oneLine(it.title)))}">
      <div class="hcake__img">${img(it.image, oneLine(it.title), '', { sizes: '(max-width: 959.98px) 68vw, 24vw' })}</div>
      <div class="hcake__body">
        <span class="hcake__badge">${esc(it.price)}</span>
        <h3 class="hcake__name">${nl(it.title)}</h3>
        ${it.note ? `<p class="hcake__note">${esc(it.note)}</p>` : ''}
        <span class="hcake__cta">${esc(t.homeCakeCta)}</span>
      </div>
    </a>
  </article>`;

  const main = `
  ${hero({
    kicker: h.kicker, title: h.title, text: h.text, heart: true,
    media: pic(h.heroImage, h.heroImageMobile, s.siteName + ' — ' + s.city, 'hero__img', { eager: true, fetchpriority: 'high' }),
    actions: linkBtn('/menu', h.ctaMenu) + linkBtn(wa(s), h.ctaWhatsapp, 'btn--outline', 'whatsapp', { target: '_blank', rel: 'noopener' }),
    after: `<p class="hero__info">
      <a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${esc(oneLine(s.addressShort))}</a>
      ${openStatus('', s, lang)}
      <span>${esc(s.pickupTitle)}</span>
    </p>`,
  })}

  <nav class="quickbar" aria-label="${esc(t.quickAria)}">
    <div class="quickbar__in">
      <a href="/cinnamon-rolls-chartres">${esc(t.quickRolls)} <span>${catCount('rolls')}</span></a>
      <a href="/tourtes-maison-chartres">${esc(t.quickTourtes)} <span>${catCount('tourtes')}</span></a>
      <a href="/gateaux">${esc(t.quickCakes)} <span>${(c.cakes.items || []).length}</span></a>
      <a href="/boissons-chartres">${esc(t.quickDrinks)} <span>${catCount('boissons')}</span></a>
    </div>
  </nav>

  <section class="sec" id="incontournables">
    ${secHead({ title: h.featuredTitle, text: h.featuredText, link: { href: '/menu', label: h.featuredLink } })}
    ${productRail(byIds(c, h.featured), { desc: true, lang })}
  </section>

  ${cakeShowcase.length ? `<section class="sec sec--alt" id="gateaux">
    ${secHead({ kicker: t.homeCakesKicker, title: t.homeCakesTitle, text: t.homeCakesText, link: { href: '/gateaux', label: t.homeCakesLink((c.cakes.items || []).length) } })}
    <div class="hcake-rail">${cakeShowcase.map(cakeCard).join('')}</div>
  </section>` : ''}

  <section class="split split--story" id="histoire">
    <div class="split__text">
      ${secHead({ title: h.storyTitle })}
      <p class="t-body">${esc(h.storyText)}</p>
      ${linkBtn('/a-propos', h.storyButton, 'btn--outline')}
    </div>
    <div class="split__media">${pic(h.storyImage, h.storyImageMobile, s.siteName, 'split__img')}</div>
  </section>

  <section class="sec sec--alt" id="boissons">
    ${secHead({ title: h.drinksTitle, text: h.drinksText, link: { href: '/menu#boissons', label: h.drinksLink } })}
    ${productRail(byIds(c, h.drinks), { desc: true, lang })}
  </section>

  <section class="split split--visit">
    <div class="split__text">
      ${secHead({ title: h.visitTitle })}
      <p class="t-body">${esc(h.visitText)}</p>
      <dl class="facts">
        <div><dt>${esc(t.homeAddrLabel)}</dt><dd><a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${nl(s.addressShort)}</a></dd></div>
        <div><dt>${esc(t.homeHoursLabel)}</dt><dd>${openStatus('', s, lang)}<br>${nl(s.hours)}</dd></div>
        <div><dt>${esc(t.homeOrdersLabel)}</dt><dd>${esc(s.pickupTitle)}<br>${esc(s.pickupNote)}</dd></div>
      </dl>
      <div class="btn-row">
        ${linkBtn(s.mapsUrl, h.visitButtonMobile, 'btn--dark', 'pinFill', { target: '_blank', rel: 'noopener' })}
        ${linkBtn('/contact', h.visitButton, 'btn--outline')}
      </div>
    </div>
    <div class="split__media">${pic(h.visitImage, h.visitImageMobile, s.siteName + ' — ' + s.city, 'split__img')}${img(h.visitCat, '', 'h-visit__cat only-d')}</div>
  </section>`;
  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    lang,
    explicitLang,
    name: 'home',
    title: h.seoTitle,
    description: h.seoDescription,
    ogImage: '/img/og-default.jpg',
    ogAlt: `${s.siteName} — ${s.city}`,
    preloadDesktop: h.heroImage,
    preloadMobile: h.heroImageMobile,
    jsonLd: seo.homeGraph(c, origin),
    main,
  });
};

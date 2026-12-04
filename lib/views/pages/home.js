// Accueil.
const { esc, nl, oneLine, wa, img, pic } = require('../util');
const { icon } = require('../icons');
const { hero, secHead, byIds, productRail, linkBtn, openStatus } = require('../ui');
const { page } = require('../chrome');

module.exports = function home(c, { url }) {
  const s = c.settings, h = c.home;
  const catCount = (id) => c.products.filter((p) => p.category === id && p.visible !== false).length;
  const cakeShowcase = ['napoleon', 'gateau-kiev', 'armstrong', 'marta']
    .map((id) => (c.cakes.items || []).find((it) => it.id === id))
    .filter(Boolean);
  const cakeCard = (it) => `<article class="hcake" style="--lab:${esc(it.color)};--lab-text:${esc(it.text || '#2b140a')}">
    <a class="hcake__link" href="/gateaux?model=${encodeURIComponent(it.id)}" aria-label="Commander : ${esc(oneLine(it.title))}">
      <div class="hcake__img">${img(it.image, oneLine(it.title), '', { sizes: '(max-width: 959.98px) 68vw, 24vw' })}</div>
      <div class="hcake__body">
        <span class="hcake__badge">${esc(it.price)}</span>
        <h3 class="hcake__name">${nl(it.title)}</h3>
        ${it.note ? `<p class="hcake__note">${esc(it.note)}</p>` : ''}
        <span class="hcake__cta">Personnaliser →</span>
      </div>
    </a>
  </article>`;

  const main = `
  ${hero({
    kicker: h.kicker, title: h.title, text: h.text, heart: true,
    media: pic(h.heroImage, h.heroImageMobile, s.siteName + ' — cinnamon rolls et pâtisseries maison à ' + s.city, 'hero__img', { eager: true, fetchpriority: 'high' }),
    actions: linkBtn('/menu', h.ctaMenu) + linkBtn(wa(s), h.ctaWhatsapp, 'btn--outline', 'whatsapp', { target: '_blank', rel: 'noopener' }),
    after: `<p class="hero__info">
      <a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${esc(oneLine(s.addressShort))}</a>
      ${openStatus('', s)}
      <span>${esc(s.pickupTitle)}</span>
    </p>`,
  })}

  <nav class="quickbar" aria-label="Accès rapide à la carte">
    <div class="quickbar__in">
      <a href="/menu#rolls">Cinnamon Rolls <span>${catCount('rolls')}</span></a>
      <a href="/menu#tourtes">Tourtes maison <span>${catCount('tourtes')}</span></a>
      <a href="/gateaux">Gâteaux sur commande <span>${(c.cakes.items || []).length}</span></a>
      <a href="/menu#boissons">Boissons signature <span>${catCount('boissons')}</span></a>
    </div>
  </nav>

  <section class="sec" id="incontournables">
    ${secHead({ title: h.featuredTitle, text: h.featuredText, link: { href: '/menu', label: h.featuredLink } })}
    ${productRail(byIds(c, h.featured), { desc: true })}
  </section>

  ${cakeShowcase.length ? `<section class="sec sec--alt" id="gateaux">
    ${secHead({ kicker: 'Dès 6 parts · min. 3 jours', title: 'Gâteaux sur commande', text: '10 créations maison de tradition pâtissière, commandées par écrit sur WhatsApp.', link: { href: '/gateaux', label: `Voir les ${(c.cakes.items || []).length} gâteaux` } })}
    <div class="hcake-rail">${cakeShowcase.map(cakeCard).join('')}</div>
  </section>` : ''}

  <section class="split split--story" id="histoire">
    <div class="split__text">
      ${secHead({ title: h.storyTitle })}
      <p class="t-body">${esc(h.storyText)}</p>
      ${linkBtn('/a-propos', h.storyButton, 'btn--outline')}
    </div>
    <div class="split__media">${pic(h.storyImage, h.storyImageMobile, 'Notre histoire de famille chez ' + s.siteName, 'split__img')}</div>
  </section>

  <section class="sec sec--alt" id="boissons">
    ${secHead({ title: h.drinksTitle, text: h.drinksText, link: { href: '/menu#boissons', label: h.drinksLink } })}
    ${productRail(byIds(c, h.drinks), { desc: true })}
  </section>

  <section class="split split--visit">
    <div class="split__text">
      ${secHead({ title: h.visitTitle })}
      <p class="t-body">${esc(h.visitText)}</p>
      <dl class="facts">
        <div><dt>Adresse</dt><dd><a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${nl(s.addressShort)}</a></dd></div>
        <div><dt>Horaires</dt><dd>${openStatus('', s)}<br>${nl(s.hours)}</dd></div>
        <div><dt>Commandes</dt><dd>${esc(s.pickupTitle)}<br>${esc(s.pickupNote)}</dd></div>
      </dl>
      <div class="btn-row">
        ${linkBtn(s.mapsUrl, h.visitButtonMobile, 'btn--dark', 'pinFill', { target: '_blank', rel: 'noopener' })}
        ${linkBtn('/contact', h.visitButton, 'btn--outline')}
      </div>
    </div>
    <div class="split__media">${pic(h.visitImage, h.visitImageMobile, 'Notre café à ' + s.city, 'split__img')}${img(h.visitCat, '', 'h-visit__cat only-d')}</div>
  </section>`;
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: s.siteName,
    description: h.seoDescription,
    telephone: s.phone,
    email: s.email,
    priceRange: '€',
    servesCuisine: ['Pâtisserie', 'Café', 'Cinnamon rolls'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address,
      addressLocality: s.city,
      addressCountry: 'FR',
    },
    openingHoursSpecification: (s.openDays || []).map((d) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: dayNames[d],
      opens: s.openFrom,
      closes: s.openTo,
    })),
    sameAs: [s.instagram, s.facebook, s.tiktok].filter((u) => u && !/^https?:\/\/(www\.)?(facebook|tiktok)\.com\/?$/.test(u)),
  };
  return page(c, { url, name: 'home', title: h.seoTitle, description: h.seoDescription, ogImage: h.heroImage, jsonLd, main });
};

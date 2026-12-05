// À propos : notre histoire.
const { esc, nl, paras, img, pic } = require('../util');
const { icon } = require('../icons');
const { illustration } = require('../illustrations');
const { hero, secHead, linkBtn, linkArrow } = require('../ui');
const { page } = require('../chrome');
const { ui } = require('../../i18n');
const seo = require('../../seo');

module.exports = function about(c, { url, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const s = c.settings, a = c.about;
  const ctaLabel = (a.heroButton && a.heroButton.trim() !== 'Découvrir notre histoire')
    ? a.heroButton
    : (lang === 'ru' ? 'Открыть меню' : 'Découvrir la carte');
  const main = `
  ${hero({
    kicker: a.label, title: a.title, text: a.text,
    media: img(a.heroImage, s.siteName + ' — ' + s.city, 'hero__img', { eager: true, fetchpriority: 'high' }),
    actions: linkBtn('/menu', ctaLabel, 'btn--dark') + linkBtn('/contact', t.aboutFindUs, 'btn--outline'),
    after: `<p class="hero__info">
      <a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">24 rue Noël Ballay, ${esc(s.city)}</a>
      <span>${esc(t.aboutMetaButter)}</span>
    </p>`,
  })}

  <section class="split split--why" id="histoire">
    <div class="split__text">
      ${secHead({ title: a.whyTitle })}
      <div class="t-body prose">${paras(a.whyText)}</div>
    </div>
    <div class="mascot">
      <div class="mascot__img">${pic(a.mascotImage, a.mascotImageMobile, 'Katia — Chat Caféiné')}</div>
      <div class="mascot__text">
        <h3 class="t-h3">${nl(a.mascotTitle)}</h3>
        <p class="t-body">${esc(a.mascotText)}</p>
      </div>
    </div>
  </section>

  <section class="split split--rev split--place">
    <div class="split__media">${pic(a.placeImage, a.placeImageMobile, s.siteName + ' — ' + s.city, 'split__img')}</div>
    <div class="split__text">
      ${secHead({ title: a.placeTitle })}
      <div class="t-body prose">${paras(a.placeText)}</div>
      <p class="note">${icon('store')}<span>${nl(a.placeNote)}</span></p>
    </div>
  </section>

  <section class="sec sec--tight">
    ${secHead({ title: a.valuesTitle })}
    <ul class="values">${a.values.map((v, i) => {
      const ills = ['whiskBowl', 'cinnamonRoll', 'coffeeCup', 'botanicalCafe'];
      return `<li><div class="values__ill">${illustration(ills[i]) || img(v.icon, '', 'values__img')}</div><strong>${esc(v.title)}</strong><span>${esc(v.text)}</span></li>`;
    }).join('')}</ul>
  </section>

  <section class="sec sec--tight sec--flush">
    <div class="about-close">
      <div class="about-close__copy">
        <h2 class="t-h2">${esc(t.aboutCloseTitle)}</h2>
        <p class="t-body">${esc(t.aboutCloseText)}</p>
      </div>
      <div class="about-close__actions">
        ${linkBtn('/menu', t.aboutCloseMenu, 'btn--dark')}
        ${linkBtn('/gateaux', t.aboutCloseCakes, 'btn--outline')}
        ${linkArrow('/contact', t.aboutCloseContact)}
      </div>
    </div>
  </section>`;
  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    lang,
    explicitLang,
    name: 'about',
    title: a.seoTitle,
    description: a.seoDescription,
    ogImage: a.heroImage,
    ogAlt: `${s.siteName} — ${s.city}`,
    preloadImage: a.heroImage,
    jsonLd: seo.aboutGraph(c, origin),
    main,
  });
};

// Fiche SEO dédiée pour chacun des 10 gâteaux maison sur commande (/gateaux/:slug).
const { esc, nl, oneLine, paras, wa, img } = require('../util');
const { icon } = require('../icons');
const { secHead, linkBtn, openStatus } = require('../ui');
const { page } = require('../chrome');
const { ui, localizeCakeDetail } = require('../../i18n');
const seo = require('../../seo');

module.exports = function cakeDetail(c, { url, cake, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const s = c.settings;
  const k = c.cakes;
  const det = localizeCakeDetail(cake.id, lang);
  const label = oneLine(cake.title);
  const sizes = (k.sizes && k.sizes.length === 3) ? k.sizes : [];
  const defaultSz = sizes[0] || { name: lang === 'ru' ? 'Средний' : 'Moyen', label: lang === 'ru' ? '6–8 порций' : '6–8 parts', detail: lang === 'ru' ? 'Ø 18–20 см' : 'Ø 18–20 cm', minDays: 3 };
  const others = (k.items || []).filter((it) => it.id !== cake.id).slice(0, 4);
  const buildQuickMsg = (sz) => lang === 'ru'
    ? `Здравствуйте, ${s.siteName}! Хочу заказать стандартный торт «${label}» — размер ${sz.name} (${sz.label}, ${sz.detail}).`
    : `Bonjour ${s.siteName} ! Je souhaite commander le gâteau « ${label} » (recette standard) — format ${sz.name} (${sz.label}, ${sz.detail}).`;

  const main = `
  <section class="pd pd--cake">
    <div class="pd__bar">
      <a class="back-link" href="/gateaux">← ${esc(t.cakeDetailBack)}</a>
      <nav class="crumbs" aria-label="${esc(t.crumbAria)}">
        <a href="/">${esc(t.crumbHome)}</a>${icon('chevron')}<a href="/gateaux">${esc(t.crumbCakes)}</a>${icon('chevron')}<b>${esc(label)}</b>
      </nav>
    </div>
    <div class="pd__info">
      <p class="t-kicker">${esc(t.cakeDetailKicker)}</p>
      <h1 class="t-display">${nl(cake.title)}</h1>
      <div class="t-lead prose">${paras(det.description || cake.note || '')}</div>

      <div class="buy" data-quick-cake data-cake-label="${esc(label)}">
        <p class="buy__price">${esc(lang === 'ru' ? 'Цена в WhatsApp' : 'Tarif sur WhatsApp')} <span>${esc(cake.price)}, ${esc(t.sheetMinDays(Number(cake.minDays) || 3)).toLowerCase()}</span></p>
        ${sizes.length ? `<div class="qsize-row" role="radiogroup" aria-label="${esc(t.cakeDetailQuickLabel)}">
          ${sizes.map((sz, i) => `<button type="button" class="qsize${i === 0 ? ' is-active' : ''}" data-qsize-btn data-wa-href="${esc(wa(s, buildQuickMsg(sz)))}" aria-pressed="${i === 0 ? 'true' : 'false'}">
            <strong>${esc(sz.name)}</strong>
            <span>${esc(sz.label)}</span>
          </button>`).join('')}
        </div>` : ''}
        <div class="btn-row" style="margin-top:14px">
          ${linkBtn(wa(s, buildQuickMsg(defaultSz)), t.cakeDetailOrderWa, 'btn--wa', 'whatsapp', { target: '_blank', rel: 'noopener', 'data-qsize-wa': true })}
          ${linkBtn('/gateaux?model=' + encodeURIComponent(cake.id) + '&custom=1', t.cakeDetailCustomize, 'btn--outline', 'cake')}
        </div>
        <p class="buy__pickup">${esc(s.pickupTitle)} — <a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${esc(s.address)}</a>. ${openStatus('', s, lang)}</p>
        <p class="t-small" style="margin-top:8px">${esc(t.cakeDetailWaNote)}</p>
      </div>
    </div>
    <div class="pd__media">${img(cake.image, `${label} — ${s.siteName} ${s.city}`, '', { eager: true, fetchpriority: 'high' })}</div>
  </section>

  <section class="sec sec--alt">
    <div class="cake-spec">
      <div>
        ${secHead({ title: t.cakeDetailSizesTitle })}
        <dl class="facts">
          ${sizes.map((sz) => `<div><dt>${esc(sz.name)} (${esc(sz.label)})</dt><dd>${esc(sz.detail)}, ${t.cakeDetailMinAdvance(sz.minDays)}</dd></div>`).join('')}
        </dl>
      </div>
      <div>
        ${secHead({ title: t.cakeDetailInfoTitle })}
        <dl class="facts">
          ${det.variants && det.variants.length ? `<div><dt>${esc(t.cakeDetailVariantsDt)}</dt><dd>${det.variants.map((v) => esc(v)).join(', ')}</dd></div>` : ''}
          <div><dt>${esc(t.cakeDetailCustomDt)}</dt><dd>${esc(t.cakeDetailCustomDd)}</dd></div>
          <div><dt>${esc(t.cakeDetailDepositDt)}</dt><dd>${esc(t.cakeDetailDepositDd)}</dd></div>
          <div><dt>${esc(t.cakeDetailAllergensDt)}</dt><dd>${esc(det.allergens || '')} <a href="/cgv#allergenes">${esc(t.cakeDetailIncoLink)}</a>.</dd></div>
        </dl>
      </div>
    </div>
  </section>

  ${others.length ? `<section class="sec">
    ${secHead({ title: t.cakeDetailOthersTitle, link: { href: '/gateaux', label: t.cakeDetailOthersLink((k.items || []).length) } })}
    <ul class="hub-cakes">${others.map((it) => `<li>
      <a class="hub-cake" href="/gateaux/${encodeURIComponent(it.id)}">
        <div class="hub-cake__img">${img(it.image, `${oneLine(it.title)} — ${s.siteName} ${s.city}`, '', { sizes: '(max-width: 959.98px) 50vw, 24vw' })}</div>
        <div class="hub-cake__body">
          <strong>${nl(it.title)}</strong>
          ${it.note ? `<span>${esc(it.note)}</span>` : ''}
          <em>${esc(t.cakeDetailDiscover)}</em>
        </div>
      </a>
    </li>`).join('')}</ul>
  </section>` : ''}`;

  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    lang,
    explicitLang,
    name: 'product',
    title: det.seoTitle || `${label} — ${s.siteName}`,
    description: det.seoDescription || `${label} — ${s.siteName}, ${s.address}.`,
    ogImage: cake.image,
    ogAlt: `${label} — ${s.siteName} ${s.city}`,
    preloadImage: cake.image,
    jsonLd: seo.cakeDetailGraph(c, origin, cake, det),
    main,
  });
};

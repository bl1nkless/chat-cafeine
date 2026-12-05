// Galerie photo interactive (shoppable) avec visionneuse swipeable.
const { esc, img, photo, price } = require('../util');
const { icon } = require('../icons');
const { hero, productUrl } = require('../ui');
const { page } = require('../chrome');
const { ui } = require('../../i18n');
const seo = require('../../seo');

module.exports = function gallery(c, { url, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const g = c.gallery;
  const cakeIdMap = {
    'Marta 6 saveurs au choix': 'marta',
    'Armstrong Chocolat 70 %': 'armstrong',
    'Le Monastère': 'monastere',
    'Gâteau Kiev': 'gateau-kiev',
  };
  const enriched = g.images.map((it) => {
    const prod = it.productId ? c.products.find((p) => p.id === it.productId && p.visible !== false) : null;
    if (prod) {
      return {
        ...it,
        badge: price(prod.price),
        note: it.note || prod.description || prod.tagline || '',
        prodId: prod.id,
        prodName: prod.name,
        href: productUrl(prod),
        cta: t.galSeeProduct,
      };
    }
    if (it.cake) {
      const modelId = cakeIdMap[it.cake] || it.cake;
      return {
        ...it,
        badge: t.galCustomBadge,
        href: '/gateaux?model=' + encodeURIComponent(modelId),
        cta: t.galCustomCta,
      };
    }
    return { ...it, badge: '', href: it.href || '', cta: it.cta || '' };
  });

  const main = `
  ${hero({ kicker: g.kicker, title: g.title, text: g.text, cls: 'hero--center' })}
  <section class="sec sec--flush">
    <ul class="gallery" data-gallery>${enriched.map((it, i) => `<li data-reveal>
      <button type="button" data-lightbox="${i}"
        data-full="${esc(photo(it.image, 2560))}"
        data-caption="${esc(it.caption)}"
        data-note="${esc(it.note || '')}"
        data-prod-id="${esc(it.prodId || '')}"
        data-prod-name="${esc(it.prodName || '')}"
        data-price="${esc(it.prodId ? it.badge : '')}"
        data-href="${esc(it.href || '')}"
        data-cta="${esc(it.cta || '')}"
        aria-label="${esc(t.galZoomAria(it.caption))}">
        ${img(it.image, it.caption, '', { sizes: '(max-width: 959.98px) 50vw, 33vw' })}
        ${it.badge ? `<em class="gallery__badge">${esc(it.badge)}</em>` : ''}
      </button>
      ${it.caption ? `<span>${esc(it.caption)}</span>` : ''}
    </li>`).join('')}</ul>
  </section>
  <div class="lightbox" data-lightbox-view role="dialog" aria-modal="true" aria-label="${esc(t.galViewerAria)}" hidden>
    <div class="lightbox__top">
      <span class="lightbox__count" data-lightbox-count></span>
      <button type="button" class="lightbox__close" data-lightbox-close aria-label="${esc(t.close)}">${icon('close')}</button>
    </div>
    <button type="button" class="lightbox__nav lightbox__prev" data-lightbox-prev aria-label="${esc(t.galPrev)}">${icon('chevron')}</button>
    <figure class="lightbox__fig">
      <img alt="">
      <figcaption>
        <div class="lightbox__meta">
          <strong data-lb-title></strong>
          <span class="lightbox__price" data-lb-price hidden></span>
        </div>
        <p class="lightbox__note" data-lb-note hidden></p>
        <div class="lightbox__actions" data-lb-actions></div>
      </figcaption>
    </figure>
    <button type="button" class="lightbox__nav lightbox__next" data-lightbox-next aria-label="${esc(t.galNext)}">${icon('chevron')}</button>
  </div>`;
  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    lang,
    explicitLang,
    name: 'gallery',
    title: g.seoTitle,
    description: g.seoDescription,
    ogImage: g.images[0]?.image || '/img/og-default.jpg',
    ogAlt: `${c.settings.siteName} — ${c.settings.city}`,
    jsonLd: seo.galleryGraph(c, origin),
    main,
  });
};

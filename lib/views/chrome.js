// Cadre commun à toutes les pages : document HTML, bandeau, en-tête, pied de page, panier, menu mobile.
// Une seule version de chaque élément : la navigation ne « saute » pas d'une page à l'autre.
const { esc, nl, wa, photo, imageDims } = require('./util');
const { icon } = require('./icons');
const { navLinks, commanderBtn, bagBtn, burgerBtn, linkBtn, openStatus, socials, field, honeypot, rgpdNotice } = require('./ui');
const { siteOrigin, absUrl } = require('../seo');
const { assetVersions } = require('../assets');

// Bandeau du haut : d'abord ce qui compte (ouvert ou non), puis les annonces de l'admin.
function topbar(s) {
  const items = (s.announcement || []).filter(Boolean);
  return `<div class="topbar"><p class="topbar__in">${openStatus('', s)}${items.map((t, i) => `<span class="topbar__msg${i ? ' only-d' : ''}">${esc(t)}</span>`).join('')}</p></div>`;
}

function header(c, url) {
  const s = c.settings;
  return `${topbar(s)}
<header class="hdr" data-hdr>
  <div class="hdr__in">
    <a class="hdr__logo" href="/" aria-label="${esc(s.siteName)} — accueil"><img src="${esc(s.logos.script)}" alt="${esc(s.siteName)}" width="207" height="123"></a>
    <nav class="hdr__nav" aria-label="Navigation principale">${navLinks(s.nav, url)}</nav>
    <div class="hdr__actions">
      ${commanderBtn('hdr__cta only-d')}
      ${bagBtn('hdr__bag only-m')}
      ${burgerBtn('hdr__burger only-m')}
    </div>
  </div>
</header>`;
}

function footer(c, url) {
  const s = c.settings;
  return `<footer class="ftr">
  <svg class="ftr__wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34C160 8 330 4 520 20s360 34 560 18 280-30 360-26V60H0Z"/></svg>
  <div class="ftr__in">
    <a href="/" class="ftr__logo"><img src="${esc(s.logos.scriptLight)}" alt="${esc(s.siteName)}" width="159" height="110" loading="lazy" decoding="async"></a>
    <nav class="ftr__nav" aria-label="Pied de page">${navLinks(s.nav, url)}</nav>
    <div class="ftr__info">
      <address class="ftr__addr"><a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${icon('pinFill')}<span>${nl(s.addressShort)}</span></a></address>
      <p>${icon('clock')}<span>${openStatus('status--light', s)}<br>${nl(s.hours)}</span></p>
      <p>${icon('store')}<span>${esc(s.pickupTitle)}<br>${esc(s.pickupNote)}</span></p>
    </div>
    <div class="ftr__contact">
      <a href="${esc(wa(s))}" target="_blank" rel="noopener">${icon('whatsapp')}<span>${esc(s.phone)}<br><small>WhatsApp · par écrit uniquement</small></span></a>
      <a href="mailto:${esc(s.email)}">${icon('mail')}<span>${esc(s.email)}</span></a>
      ${socials(s, 'ftr__soc')}
    </div>
  </div>
  <nav class="ftr__silo" aria-label="Nos spécialités">
    <a href="/cinnamon-rolls-chartres">Cinnamon rolls</a>
    <a href="/tourtes-maison-chartres">Tourtes maison</a>
    <a href="/patisserie-ukrainienne-chartres">Pâtisserie ukrainienne</a>
    <a href="/boissons-chartres">Cafés &amp; matcha</a>
    <a href="/gateaux">Gâteaux sur commande</a>
  </nav>
  <div class="ftr__bottom">
    <nav class="ftr__legal" aria-label="Liens légaux">
      <a href="/mentions-legales">Mentions légales</a>
      <a href="/confidentialite">Confidentialité (RGPD)</a>
      <a href="/cgv">CGV &amp; Allergènes</a>
    </nav>
    <p class="ftr__copy">${esc(s.copyright)}</p>
  </div>
</footer>`;
}

function drawer(c) {
  const s = c.settings;
  return `<div class="drawer" data-drawer hidden>
  <div class="drawer__backdrop" data-close-cart></div>
  <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
    <header class="drawer__head">
      <h2 id="cart-title" class="t-h3">Votre panier</h2>
      <button type="button" class="icon-btn drawer__close" data-close-cart aria-label="Fermer">${icon('close')}</button>
    </header>
    <div class="drawer__body">
      <div class="cart-empty" data-cart-empty>
        <img src="${esc(c.cakes.catImage)}" alt="" width="84" height="107" loading="lazy" decoding="async">
        <p>Votre panier est vide pour le moment.</p>
        ${linkBtn('/menu', 'Découvrir notre menu')}
      </div>
      <ul class="cart-list" data-cart-list></ul>
      <form class="form cart-form" data-order-form hidden novalidate>
        <div class="cart-total"><span>Total</span><strong data-cart-total>0,00 €</strong></div>
        <p class="note">${icon('store')} <span>${esc(s.cartNote)}<br><a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${esc(s.address)}</a> · ${openStatus('', s)}</span></p>
        ${field({ label: 'Votre prénom / nom', name: 'name', autocomplete: 'name', maxlength: 80, placeholder: 'Ex. : Camille (facultatif)' })}
        <div class="form-row">
          ${field({ label: 'Jour du retrait', name: 'pickupDate', type: 'date', required: true, extra: { 'data-pickup-date': true } })}
          <label class="fld"><span class="fld__label">Heure <span class="req">*</span></span><select class="fld__input" name="pickupTime" required data-pickup-time></select></label>
        </div>
        ${field({ label: 'Remarque', name: 'note', rows: 2, maxlength: 600, placeholder: 'Allergies, message, précisions…' })}
        ${honeypot}
        <p class="form-msg" data-form-msg role="alert"></p>
        <button class="btn btn--wa btn--block" type="submit">${icon('whatsapp')} Commander sur WhatsApp</button>
        ${rgpdNotice}
      </form>
      <div class="cart-done" data-cart-done hidden>
        <div class="cart-done__icon">${icon('check')}</div>
        <h3 class="t-h3">Votre message WhatsApp est prêt !</h3>
        <p data-cart-done-text></p>
        <div class="btn-row" style="justify-content:center">
          <a class="btn btn--wa" data-cart-wa-again href="#" target="_blank" rel="noopener">${icon('whatsapp')} Rouvrir WhatsApp</a>
          <button type="button" class="btn btn--outline" data-close-cart>Fermer</button>
        </div>
      </div>
    </div>
  </aside>
</div>`;
}

function mobileMenu(c, url) {
  const s = c.settings;
  return `<div class="mmenu" data-mmenu hidden>
  <div class="mmenu__backdrop" data-close-menu></div>
  <nav class="mmenu__panel" aria-label="Menu principal">
    <div class="mmenu__head">
      <a href="/" class="mmenu__logo"><img src="${esc(s.logos.script)}" alt="${esc(s.siteName)}" width="207" height="123" loading="lazy" decoding="async"></a>
      <button type="button" class="icon-btn" data-close-menu aria-label="Fermer le menu">${icon('close')}</button>
    </div>
    <div class="mmenu__links">${navLinks(s.nav, url)}</div>
    <div class="mmenu__actions">
      ${commanderBtn('btn--block')}
      <a class="btn btn--outline btn--block" href="${esc(wa(s))}" target="_blank" rel="noopener">${icon('whatsapp')} Commander sur WhatsApp</a>
    </div>
    <div class="mmenu__info">
      <p>${icon('pin')} <a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${nl(s.address)}</a></p>
      <p>${icon('clock')} <span>${openStatus('', s)}<br>${nl(s.hours)}</span></p>
      <p>${icon('whatsapp')} <a href="${esc(wa(s))}" target="_blank" rel="noopener">${esc(s.phone)} · par écrit uniquement</a></p>
    </div>
    ${socials(s, 'socials--dark')}
  </nav>
</div>`;
}

// Gabarit complet d'une page : seul le contenu de <main> change d'une page à l'autre.
function page(c, { url, name, title, description = '', ogImage = '', ogAlt = '', preloadImage = '', preloadDesktop = '', preloadMobile = '', productMeta = null, jsonLd = null, noindex = false, main }) {
  const s = c.settings;
  const origin = siteOrigin(url);
  const canonical = origin && url ? origin + (url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '').toLowerCase()) : '';
  const ogSrc = ogImage ? photo(ogImage, 1200) : '/img/og-default.jpg';
  const ogAbs = absUrl(origin, ogSrc);
  const ogDims = imageDims(ogSrc);
  const ogType = /\.jpe?g(\?|$)/i.test(ogSrc) || /^https:\/\/images\.unsplash\.com\//.test(ogSrc)
    ? 'image/jpeg'
    : /\.png(\?|$)/i.test(ogSrc)
      ? 'image/png'
      : /\.webp(\?|$)/i.test(ogSrc)
        ? 'image/webp'
        : '';
  const geo = s.geo || { lat: 48.44555, lng: 1.48548 };
  const ver = assetVersions();
  const data = {
    siteName: s.siteName,
    whatsapp: String(s.whatsapp || '').replace(/\D/g, ''),
    products: c.products.filter((p) => p.visible !== false).map((p) => ({ id: p.id, name: p.name, price: p.price, image: photo(p.cutout || p.image, 200) })),
    openDays: s.openDays, openFrom: s.openFrom, openTo: s.openTo,
  };
  let ldBlock = '';
  if (jsonLd) {
    const ld = { ...jsonLd };
    if (!ld['@graph']) {
      if (canonical && !ld.url) ld.url = canonical;
      if (ogAbs && !ld.image) ld.image = ogAbs;
    }
    ldBlock = `\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
  }
  const robotsContent = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const prodTags = productMeta ? `
<meta property="product:price:amount" content="${esc((Number(productMeta.price) || 0).toFixed(2))}">
<meta property="product:price:currency" content="EUR">
<meta property="product:availability" content="in stock">` : '';
  const preloadTags = preloadDesktop && preloadMobile
    ? `<link rel="preload" as="image" href="${esc(preloadMobile)}" media="(max-width: 959.98px)" fetchpriority="high">\n<link rel="preload" as="image" href="${esc(preloadDesktop)}" media="(min-width: 960px)" fetchpriority="high">`
    : preloadImage
      ? `<link rel="preload" as="image" href="${esc(preloadImage)}" fetchpriority="high">`
      : '';
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robotsContent}">
<meta name="author" content="${esc(s.siteName)}">
<meta name="geo.region" content="FR-28">
<meta name="geo.placename" content="${esc(s.city)}">
<meta name="geo.position" content="${geo.lat};${geo.lng}">
<meta name="ICBM" content="${geo.lat}, ${geo.lng}">
${canonical && !noindex ? `<link rel="canonical" href="${esc(canonical)}">\n<link rel="alternate" hreflang="fr-FR" href="${esc(canonical)}">\n<link rel="alternate" hreflang="x-default" href="${esc(canonical)}">` : ''}
<meta property="og:type" content="${name === 'product' ? 'product' : 'website'}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${esc(s.siteName)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${ogAbs ? `<meta property="og:image" content="${esc(ogAbs)}">` : ''}
${ogType ? `<meta property="og:image:type" content="${ogType}">` : ''}
${ogAbs ? `<meta property="og:image:alt" content="${esc(ogAlt || title)}">` : ''}
${ogDims ? `<meta property="og:image:width" content="${ogDims.width}">\n<meta property="og:image:height" content="${ogDims.height}">` : ''}${prodTags}
<meta name="twitter:card" content="${ogAbs ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
${ogAbs ? `<meta name="twitter:image" content="${esc(ogAbs)}">` : ''}
${ogAbs ? `<meta name="twitter:image:alt" content="${esc(ogAlt || title)}">` : ''}
<meta name="theme-color" content="#3b1f12">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon.png">
<link rel="icon" type="image/webp" href="${esc(s.logos.badge)}">
<link rel="apple-touch-icon" sizes="180x180" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://images.unsplash.com" crossorigin>
<link rel="dns-prefetch" href="https://images.unsplash.com">
<link rel="preload" href="/fonts/font-2.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/font-8.woff2" as="font" type="font/woff2" crossorigin>
${preloadTags}
<link rel="stylesheet" href="/css/site.css${ver.css ? '?v=' + ver.css : ''}">${ldBlock}
<script>document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth + 'px')</script>
</head>
<body class="page-${name}">
<a class="skip" href="#main">Aller au contenu</a>
${header(c, url)}
<main id="main">
${main}
</main>
${footer(c, url)}
${drawer(c)}
${mobileMenu(c, url)}
<div class="cartbar only-m" data-cartbar aria-hidden="true">
  <button type="button" data-open-cart><span><b data-cart-items></b><span data-cart-sum></span></span><span class="cartbar__go">Voir le panier</span></button>
</div>
<div class="toast" data-toast role="status" aria-live="polite" hidden></div>
<script>window.CC=${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="/js/site.js${ver.siteJs ? '?v=' + ver.siteJs : ''}" defer></script>
<script src="/js/cat.js${ver.catJs ? '?v=' + ver.catJs : ''}" defer></script>
${name === 'cakes' ? `<script src="/js/cake3d.js${ver.cake3dJs ? '?v=' + ver.cake3dJs : ''}" defer></script>` : ''}
</body>
</html>`;
}

module.exports = { page };

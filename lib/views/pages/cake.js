// Fiche SEO dédiée pour chacun des 10 gâteaux maison sur commande (/gateaux/:slug).
const { esc, nl, oneLine, paras, wa, img } = require('../util');
const { icon } = require('../icons');
const { secHead, linkBtn, openStatus } = require('../ui');
const { page } = require('../chrome');
const { CAKE_DETAILS } = require('../../hubs');
const seo = require('../../seo');

module.exports = function cakeDetail(c, { url, cake }) {
  const s = c.settings;
  const k = c.cakes;
  const det = CAKE_DETAILS[cake.id] || {};
  const label = oneLine(cake.title);
  const sizes = k.sizes || [];
  const others = (k.items || []).filter((it) => it.id !== cake.id).slice(0, 4);
  const waMsg = `Bonjour ${s.siteName} ! Je souhaite commander le gâteau ${label} (dès 6 parts).`;

  const main = `
  <section class="pd">
    <nav class="crumbs" aria-label="Fil d'Ariane">
      <a href="/">Accueil</a>${icon('chevron')}<a href="/gateaux">Gâteaux sur commande</a>${icon('chevron')}<b>${esc(label)}</b>
    </nav>
    <div class="pd__info">
      <p class="t-kicker">Gâteau sur commande · Chartres</p>
      <h1 class="t-display">${nl(cake.title)}</h1>
      <div class="t-lead prose">${paras(det.description || cake.note || '')}</div>

      <div class="buy">
        <p class="buy__price">Tarif sur WhatsApp <span>${esc(cake.price)} · min. ${Number(cake.minDays) || 3} jours</span></p>
        <div class="btn-row" style="margin-top:16px">
          ${linkBtn('/gateaux?model=' + encodeURIComponent(cake.id), 'Configurer ce gâteau', 'btn--dark', 'cake')}
          ${linkBtn(wa(s, waMsg), 'Commander sur WhatsApp', 'btn--wa', 'whatsapp', { target: '_blank', rel: 'noopener' })}
        </div>
        <p class="buy__pickup">${esc(s.pickupTitle)} — <a href="${esc(s.mapsUrl)}" target="_blank" rel="noopener">${esc(s.address)}</a>. ${openStatus('', s)}</p>
        <p class="t-small" style="margin-top:8px">Merci de nous écrire uniquement sur WhatsApp (pas d’appels) · tarif exact communiqué par message · acompte de 50 %.</p>
      </div>
    </div>
    <div class="pd__media">${img(cake.image, `${label} — gâteau maison sur commande chez ${s.siteName} à ${s.city}`, '', { eager: true, fetchpriority: 'high' })}</div>
  </section>

  <section class="sec sec--alt">
    <div class="cake-spec">
      <div>
        ${secHead({ title: 'Formats & délais de fabrication' })}
        <dl class="facts">
          ${sizes.map((sz) => `<div><dt>${esc(sz.label)}</dt><dd>${esc(sz.detail)} · minimum <strong>${sz.minDays} jours</strong> à l’avance</dd></div>`).join('')}
        </dl>
      </div>
      <div>
        ${secHead({ title: 'Variantes & informations pratiques' })}
        <dl class="facts">
          ${det.variants && det.variants.length ? `<div><dt>Déclinaisons</dt><dd>${det.variants.map((v) => esc(v)).join(' · ')}</dd></div>` : ''}
          <div><dt>Personnalisation</dt><dd>Inscription offerte (jusqu’à 40 caractères), moins sucré, plus de crème ou de garniture selon la recette.</dd></div>
          <div><dt>Acompte</dt><dd>50 % via lien de prépaiement envoyé sur WhatsApp, solde au retrait.</dd></div>
          <div><dt>Allergènes</dt><dd>${esc(det.allergens || 'Contient : gluten (blé), lait, œufs. Traces possibles de fruits à coque et soja.')} <a href="/cgv#allergenes">Détails INCO</a>.</dd></div>
        </dl>
      </div>
    </div>
  </section>

  ${others.length ? `<section class="sec">
    ${secHead({ title: 'Autres gâteaux maison sur commande', link: { href: '/gateaux', label: `Voir les ${(k.items || []).length} gâteaux` } })}
    <ul class="hub-cakes">${others.map((it) => `<li>
      <a class="hub-cake" href="/gateaux/${encodeURIComponent(it.id)}">
        <div class="hub-cake__img">${img(it.image, `${oneLine(it.title)} — ${s.siteName} ${s.city}`, '', { sizes: '(max-width: 959.98px) 50vw, 24vw' })}</div>
        <div class="hub-cake__body">
          <strong>${nl(it.title)}</strong>
          ${it.note ? `<span>${esc(it.note)}</span>` : ''}
          <em>Découvrir →</em>
        </div>
      </a>
    </li>`).join('')}</ul>
  </section>` : ''}`;

  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    name: 'product',
    title: det.seoTitle || `${label} sur commande à ${s.city} — ${s.siteName}`,
    description: det.seoDescription || `Commandez ${label} fait maison dès 6 parts chez ${s.siteName} au 24 rue Noël Ballay à ${s.city}.`,
    ogImage: cake.image,
    ogAlt: `${label} — gâteau maison sur commande à ${s.city}`,
    preloadImage: cake.image,
    jsonLd: seo.cakeDetailGraph(c, origin, cake, det),
    main,
  });
};

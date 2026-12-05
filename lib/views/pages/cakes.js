// Gâteaux sur commande : vitrine visuelle + commande rapide en 1 écran (3 tailles simples, personnalisation facultative).
const { esc, nl, oneLine, img, photo } = require('../util');
const { icon } = require('../icons');
const { illustration } = require('../illustrations');
const { hero, secHead, faqBlock, field, linkBtn } = require('../ui');
const { page } = require('../chrome');
const { ui } = require('../../i18n');
const seo = require('../../seo');

const parseBasePrice = (it) => {
  if (it.basePrice !== undefined && it.basePrice !== null) return Math.max(0, Number(it.basePrice) || 0);
  const m = /(\d+(?:[.,]\d+)?)\s*€/.exec(String(it.price || ''));
  return m ? Number(m[1].replace(',', '.')) : 0;
};

module.exports = function cakes(c, { url, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const k = c.cakes;
  const items = (k.items || []).map((it, idx) => ({
    ...it,
    id: it.id || 'cake-' + idx,
    label: oneLine(it.title),
    basePrice: parseBasePrice(it),
    minDays: Number(it.minDays) || 3,
    variants: Array.isArray(it.variants) ? it.variants : [],
    thumb: photo(it.image, 200),
  }));
  const sizes = (k.sizes && k.sizes.length === 3) ? k.sizes : [
    { id: 'moyen', name: lang === 'ru' ? 'Средний' : 'Moyen', label: lang === 'ru' ? '6–8 порций' : '6–8 parts', detail: lang === 'ru' ? 'Ø 18–20 см' : 'Ø 18–20 cm', minDays: 3 },
    { id: 'grand', name: lang === 'ru' ? 'Большой' : 'Grand', label: lang === 'ru' ? '10–12 порций' : '10–12 parts', detail: lang === 'ru' ? 'Ø 24 см' : 'Ø 24 cm', minDays: 4 },
    { id: 'tres-grand', name: lang === 'ru' ? 'Огромный' : 'Très grand', label: lang === 'ru' ? '15–20 порций' : '15–20 parts', detail: lang === 'ru' ? 'Ø 28+ см' : 'Ø 28+ cm', minDays: 5 },
  ];
  const options = k.options || [];
  const slots = k.slots || [];
  const first = items[0] || { id: 'custom', label: t.sheetCustomModel, note: t.sheetCustomNote, basePrice: 0, minDays: 3, variants: [], thumb: photo(k.heroImage, 200) };

  const card = (it) => `<li class="cake" data-reveal style="--lab:${esc(it.color)};--lab-text:${esc(it.text || '#2b140a')}">
    <button type="button" class="cake__hit" data-open-cake-cfg="${esc(it.id)}" aria-label="${esc(t.cakesChooseAria(it.label))}"></button>
    <div class="cake__img">${img(it.image, it.label, '', { sizes: '(max-width: 959.98px) 50vw, 22vw' })}</div>
    <div class="cake__label">
      <span class="cake__price">${esc(it.price)}</span><i></i>
      <h3 class="t-h3">${nl(it.title)}</h3>${it.note ? `<small>${esc(it.note)}</small>` : ''}
      <span class="cake__cta">${esc(k.orderButton)}</span>
      <a class="cake__info-link" href="/gateaux/${esc(it.id)}">${esc(t.cakesSeeRecipe)}</a>
    </div>
  </li>`;

  const sheet = `<div class="sheet" data-cake-sheet hidden>
    <div class="sheet__backdrop" data-close-cake-sheet></div>
    <div class="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="cake-sheet-title">
      <div class="sheet__handle" aria-hidden="true"></div>
      <header class="sheet__head">
        <div class="sheet__selected">
          <img class="sheet__thumb" data-sheet-thumb src="${esc(first.thumb)}" alt="" width="48" height="52" decoding="async">
          <div class="sheet__meta">
            <div class="sheet__title-row">
              <h2 id="cake-sheet-title" class="sheet__title" data-sheet-title>${esc(first.label)}</h2>
              <button type="button" class="sheet__swap" data-toggle-model-picker>${esc(t.sheetChangeCake)}</button>
            </div>
            <p class="sheet__sub" data-sheet-note>${first.note ? `${esc(t.sheetStandardPrefix)} ${esc(first.note)}` : ''}</p>
          </div>
        </div>
        <button type="button" class="icon-btn" data-close-cake-sheet aria-label="${esc(t.close)}">${icon('close')}</button>
      </header>

      <form class="sheet__form" data-cake-form novalidate>
        <div class="sheet__body">
          <!-- Sélecteur de modèle : masqué quand on a déjà choisi un gâteau précis ! -->
          <div class="cfg-block cfg-picker" data-model-picker hidden>
            <p class="cfg-label">${esc(t.sheetBaseLabel)}</p>
            <div class="chips chips--scroll">
              ${items.map((it, i) => `<label class="chip-opt">
                <input type="radio" name="cake" value="${esc(it.label)}" data-id="${esc(it.id)}" data-note="${esc(it.note || '')}" data-variants="${esc(JSON.stringify(it.variants))}" data-base-price="${it.basePrice}" data-min-days="${it.minDays}" data-thumb="${esc(it.thumb)}"${i === 0 ? ' checked' : ''}>
                <span>${esc(it.label)}</span>
              </label>`).join('')}
              <label class="chip-opt">
                <input type="radio" name="cake" value="${esc(t.sheetCustomModel)}" data-id="custom" data-note="${esc(t.sheetCustomNote)}" data-variants="[]" data-base-price="0" data-min-days="3" data-thumb="${esc(photo(k.heroImage, 200))}">
                <span>${esc(t.sheetCustomModel)}</span>
              </label>
            </div>
          </div>

          <!-- 1. Les 3 formats standards simples : Moyen, Grand, Très grand -->
          <div class="cfg-block">
            <p class="cfg-label">${esc(t.sheetSizeLabel)}</p>
            <div class="size-grid size-grid--3">
              ${sizes.map((sz, idx) => `<label class="size-opt">
                <input type="radio" name="servings" value="${esc(`${sz.name} (${sz.label}, ${sz.detail})`)}" data-size-name="${esc(sz.name)}" data-size-label="${esc(sz.label)}" data-min-days="${sz.minDays}"${idx === 0 ? ' checked' : ''}>
                <span>
                  <strong>${esc(sz.name)}</strong>
                  <b>${esc(sz.label)}</b>
                  <small>${esc(sz.detail)}</small>
                  <em>${esc(t.sheetMinDays(sz.minDays))}</em>
                </span>
              </label>`).join('')}
            </div>
          </div>

          <!-- 2. Date & créneau de retrait (pré-remplis au plus tôt disponible) -->
          <div class="cfg-block form-row">
            ${field({ label: t.sheetDateLabel, name: 'eventDate', type: 'date', required: true, extra: { 'data-cake-date': true } })}
            <label class="fld">
              <span class="fld__label">${esc(t.sheetSlotLabel)} <span class="req">*</span></span>
              <select class="fld__input" name="eventSlot" required>
                ${slots.map((sl) => `<option value="${esc(sl)}">${esc(sl)}</option>`).join('')}
              </select>
            </label>
          </div>

          <!-- 3. Personnalisation 100 % facultative (repliée par défaut) -->
          <details class="cfg-optional" data-cake-optional>
            <summary class="cfg-optional__head">
              <div>
                <strong>${esc(t.sheetOptSummary)} <span>(${esc(t.sheetOptBadge)})</span></strong>
                <small>${esc(t.sheetOptHint)}</small>
              </div>
              <i class="cfg-optional__ico" aria-hidden="true"></i>
            </summary>
            <div class="cfg-optional__body">
              <div class="cfg-block" data-variant-block hidden>
                <p class="cfg-label">${esc(t.sheetVariantLabel)}</p>
                <div class="chips" data-variant-list></div>
              </div>

              <div class="cfg-block">
                <p class="cfg-label">${esc(t.sheetTasteLabel)}</p>
                <div class="chips">
                  ${options.map((o) => `<label class="chip-opt chip-opt--check">
                    <input type="checkbox" name="options" value="${esc(o.label)}">
                    <span>${esc(o.label)}</span>
                  </label>`).join('')}
                </div>
              </div>

              <div class="cfg-block form-row">
                <label class="fld">
                  <span class="fld__label">${esc(t.sheetInscrLabel)} <small class="cfg-opt" data-inscr-count>(0/40)</small></span>
                  <input class="fld__input" type="text" name="inscription" maxlength="40" placeholder="${esc(t.sheetInscrPlaceholder)}" data-cake-inscription>
                </label>
                ${field({ label: k.formName, name: 'name', autocomplete: 'name', maxlength: 80, placeholder: t.sheetNamePlaceholder })}
              </div>

              <div class="cfg-block">
                ${field({ label: k.formRequest, name: 'request', rows: 2, maxlength: 1000, placeholder: k.formRequestHint })}
                <p class="cfg-hint">${esc(t.sheetAllergensHint)} <a href="/cgv#allergenes">${esc(t.sheetAllergensLink)}</a>.</p>
              </div>
            </div>
          </details>

          <p class="form-msg" data-form-msg role="alert"></p>
          <div class="form-done" data-form-done hidden>${icon('check')} <span>${esc(k.formSuccess)}</span></div>
        </div>

        <footer class="sheet__foot sheet__foot--col">
          <button type="submit" class="btn btn--wa btn--block" data-step-submit>${icon('whatsapp')} ${esc(k.formSubmit)}</button>
          <p class="sheet__foot-note">${esc(t.sheetFooterNote)}</p>
        </footer>
      </form>
    </div>
  </div>`;

  const stepIlls = ['whatsappNote', 'whiskBowl', 'tieredCake'];

  const main = `
  ${hero({
    kicker: k.kicker, title: k.title, text: k.text, cls: 'hero--arch',
    media: img(k.heroImage, lang === 'ru' ? 'Домашний торт на заказ — Chat Caféiné' : 'Gâteau sur mesure Chat Caféiné', 'hero__img', { eager: true, fetchpriority: 'high' }),
    actions: linkBtn('#creations', t.cakesHeroModels) +
      `<button type="button" class="btn btn--outline" data-open-cake-cfg="custom">${icon('cake')} ${esc(t.cakesHeroCustom)}</button>`,
  })}

  <section class="sec sec--alt" id="creations">
    ${secHead({ kicker: k.listKicker, title: k.listTitle, text: k.listText, align: 'center' })}
    <ul class="cakes">${items.map(card).join('')}</ul>
    <div class="custom-cta" data-reveal>
      ${img(k.catImage, '', 'custom-cta__cat')}
      <div class="custom-cta__text">
        <h3 class="t-h3">${esc(t.cakesCustomBannerTitle)}</h3>
        <p class="t-small">${esc(t.cakesCustomBannerText)}</p>
      </div>
      <button type="button" class="btn btn--dark" data-open-cake-cfg="custom">${icon('cake')} ${esc(t.cakesCustomBannerBtn)}</button>
    </div>
  </section>

  <section class="sec">
    <div class="steps steps--wide" data-reveal>
      ${secHead({ title: oneLine(k.howTitle), align: 'center' })}
      <ol>${k.steps.map((st, i) => `<li><span class="steps__n">${String(i + 1).padStart(2, '0')}</span><div class="steps__ill">${illustration(stepIlls[i]) || img(st.icon, '', 'steps__icon')}</div><div><strong>${esc(st.title)}</strong><span>${nl(st.text)}</span></div></li>`).join('')}</ol>
      <p class="note steps__note"><span>${t.cakesStepsNoteHtml}</span></p>
    </div>
  </section>

  ${faqBlock(k.faq, k.faqTitle, 'sec sec--alt')}

  ${sheet}`;

  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
    lang,
    explicitLang,
    name: 'cakes',
    title: k.seoTitle,
    description: k.seoDescription,
    ogImage: '/img/og-cakes.jpg',
    ogAlt: `Gâteaux maison sur commande à ${c.settings.city} — ${c.settings.siteName}`,
    preloadImage: k.heroImage,
    jsonLd: seo.cakesGraph(c, origin),
    main,
  });
};

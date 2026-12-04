// Gâteaux sur mesure : vitrine visuelle d'abord + configurateur 3 étapes en tiroir animé (WhatsApp).
const { esc, nl, oneLine, img, photo } = require('../util');
const { icon } = require('../icons');
const { illustration } = require('../illustrations');
const { hero, secHead, faqBlock, field, linkBtn } = require('../ui');
const { page } = require('../chrome');
const seo = require('../../seo');

const parseBasePrice = (it) => {
  if (it.basePrice !== undefined && it.basePrice !== null) return Math.max(0, Number(it.basePrice) || 0);
  const m = /(\d+(?:[.,]\d+)?)\s*€/.exec(String(it.price || ''));
  return m ? Number(m[1].replace(',', '.')) : 0;
};

module.exports = function cakes(c, { url }) {
  const k = c.cakes;
  const items = (k.items || []).map((it, idx) => ({
    ...it,
    id: it.id || 'cake-' + idx,
    label: oneLine(it.title),
    basePrice: parseBasePrice(it),
    minDays: Number(it.minDays) || 3,
    thumb: photo(it.image, 200),
  }));
  const sizes = k.sizes || [
    { id: '6', label: '6 parts', detail: 'Ø 16–18 cm', minDays: 3 },
    { id: '8', label: '8 parts', detail: 'Ø 20 cm', minDays: 3 },
    { id: '10-12', label: '10–12 parts', detail: 'Ø 24 cm', minDays: 4 },
    { id: '15', label: '15 parts', detail: 'Ø 28 cm', minDays: 5 },
    { id: '20+', label: '20+ parts', detail: 'Grand format', minDays: 7 },
  ];
  const options = k.options || [
    { id: 'plus-creme', label: 'Plus de crème' },
    { id: 'plus-garniture', label: 'Plus de garniture / fruits' },
    { id: 'plus-biscuit', label: 'Plus de biscuit' },
    { id: 'moins-sucre', label: 'Moins sucré' },
  ];
  const flavors = k.flavors || ['Recette originale', 'Version Amande (Napoléon)', 'Version Spartak cacao (Médovik)', 'Note Fruits rouges', 'Note Pistache', 'Note Orange / Caramel', 'Sans alcool'];
  const allergies = k.allergies || ['Sans fruits à coque', 'Sans alcool', 'Allergie à préciser'];
  const slots = k.slots || ['Matin (9h30 – 12h00)', 'Midi (12h00 – 15h00)', 'Après-midi (15h00 – 18h15)'];
  const first = items[0] || { id: 'custom', label: 'Création sur mesure', basePrice: 0, minDays: 3, thumb: photo(k.heroImage, 200) };
  const initPriceText = first.basePrice > 0 ? `À partir de ${first.basePrice} €` : 'Tarif sur WhatsApp';

  const card = (it) => `<li class="cake" data-reveal style="--lab:${esc(it.color)};--lab-text:${esc(it.text || '#2b140a')}">
    <button type="button" class="cake__hit" data-open-cake-cfg="${esc(it.label)}" aria-label="Choisir : ${esc(it.label)}"></button>
    <div class="cake__img">${img(it.image, it.label, '', { sizes: '(max-width: 959.98px) 50vw, 22vw' })}</div>
    <div class="cake__label">
      <span class="cake__price">${esc(it.price)}</span><i></i>
      <h3 class="t-h3">${nl(it.title)}</h3>${it.note ? `<small>${esc(it.note)}</small>` : ''}
      <span class="cake__cta">${esc(k.orderButton)}</span>
      <a class="cake__info-link" href="/gateaux/${esc(it.id)}">Voir la recette</a>
    </div>
  </li>`;

  const sheet = `<div class="sheet" data-cake-sheet hidden>
    <div class="sheet__backdrop" data-close-cake-sheet></div>
    <div class="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="cake-sheet-title">
      <div class="sheet__handle" aria-hidden="true"></div>
      <header class="sheet__head">
        <div class="sheet__selected">
          <img class="sheet__thumb" data-sheet-thumb src="${esc(first.thumb)}" alt="" width="46" height="50" decoding="async">
          <div>
            <h2 id="cake-sheet-title" class="sheet__title" data-sheet-title>${esc(first.label)}</h2>
            <p class="sheet__price" data-sheet-price>${esc(initPriceText)} · ${esc(sizes[0]?.label || '6 parts')}</p>
          </div>
        </div>
        <button type="button" class="icon-btn" data-close-cake-sheet aria-label="Fermer">${icon('close')}</button>
      </header>

      <div class="sheet__progress" aria-label="Progression">
        <div class="sheet__steps">
          <button type="button" class="sheet__tab is-active" data-goto-step="1"><span>1</span> Taille</button>
          <button type="button" class="sheet__tab" data-goto-step="2"><span>2</span> Vos envies</button>
          <button type="button" class="sheet__tab" data-goto-step="3"><span>3</span> Date &amp; envoi</button>
        </div>
        <div class="sheet__bar"><i data-sheet-bar style="width:33.33%"></i></div>
      </div>

      <form class="sheet__form" data-cake-form novalidate>
        <div class="sheet__body">
          <!-- Étape 1 : Modèle (optionnel) & Taille -->
          <div class="sheet__pane is-active" data-step-pane="1">
            <div class="cfg-block" data-model-picker>
              <p class="cfg-label">Base du gâteau</p>
              <div class="chips chips--scroll">
                ${items.map((it, i) => `<label class="chip-opt">
                  <input type="radio" name="cake" value="${esc(it.label)}" data-id="${esc(it.id)}" data-base-price="${it.basePrice}" data-min-days="${it.minDays}" data-thumb="${esc(it.thumb)}"${i === 0 ? ' checked' : ''}>
                  <span>${esc(it.label)}</span>
                </label>`).join('')}
                <label class="chip-opt">
                  <input type="radio" name="cake" value="Création sur mesure" data-id="custom" data-base-price="0" data-min-days="3" data-thumb="${esc(photo(k.heroImage, 200))}">
                  <span>Création sur mesure</span>
                </label>
              </div>
            </div>

            <div class="cfg-block">
              <p class="cfg-label">Quelle taille souhaitez-vous ?</p>
              <div class="size-grid">
                ${sizes.map((sz, idx) => `<label class="size-opt">
                  <input type="radio" name="servings" value="${esc(sz.label)}" data-mult="${sz.mult === undefined || sz.mult === null ? '' : sz.mult}" data-min-days="${sz.minDays}"${sz.id === '6' || idx === 0 ? ' checked' : ''}>
                  <span>
                    <strong>${esc(sz.label)}</strong>
                    <small>${esc(sz.detail)}</small>
                    <em data-size-price>${first.basePrice > 0 && sz.mult ? `~${Math.round(first.basePrice * sz.mult)} €` : `Min. ${sz.minDays} jours`}</em>
                  </span>
                </label>`).join('')}
              </div>
              <p class="cfg-tip">Conseil du chef : prévoyez 1 à 2 parts de plus pour les gourmands.</p>
            </div>
          </div>

          <!-- Étape 2 : Personnalisation -->
          <div class="sheet__pane" data-step-pane="2" hidden>
            <div class="cfg-block">
              <p class="cfg-label">À votre goût <small class="cfg-opt">(facultatif)</small></p>
              <div class="chips">
                ${options.map((o) => `<label class="chip-opt chip-opt--check">
                  <input type="checkbox" name="options" value="${esc(o.label)}">
                  <span>${esc(o.label)}</span>
                </label>`).join('')}
              </div>
            </div>

            <div class="cfg-block form-row">
              <label class="fld">
                <span class="fld__label">Note aromatique</span>
                <select class="fld__input" name="flavor">
                  ${flavors.map((fl) => `<option value="${esc(fl)}">${esc(fl)}</option>`).join('')}
                </select>
              </label>
              <label class="fld">
                <span class="fld__label">Inscription <small class="cfg-opt" data-inscr-count>(offert · 0/40)</small></span>
                <input class="fld__input" type="text" name="inscription" maxlength="40" placeholder="Joyeux anniversaire Léa !" data-cake-inscription>
              </label>
            </div>

            <div class="cfg-block">
              <p class="cfg-label">Précautions / allergies <small class="cfg-opt">(facultatif)</small></p>
              <div class="chips chips--sm">
                ${allergies.map((al) => `<label class="chip-opt chip-opt--check">
                  <input type="checkbox" name="allergies" value="${esc(al)}">
                  <span>${esc(al)}</span>
                </label>`).join('')}
              </div>
              <p class="cfg-hint">Atelier artisanal : traces possibles de gluten, lait, œufs, fruits à coque et soja. <a href="/cgv#allergenes">Allergènes</a>.</p>
            </div>

            <div class="cfg-block">
              ${field({ label: k.formRequest, name: 'request', rows: 2, maxlength: 1000, placeholder: k.formRequestHint })}
            </div>
          </div>

          <!-- Étape 3 : Date & Envoi WhatsApp -->
          <div class="sheet__pane" data-step-pane="3" hidden>
            <div class="cfg-block form-row">
              ${field({ label: 'Date de retrait au café', name: 'eventDate', type: 'date', required: true, extra: { 'data-cake-date': true } })}
              <label class="fld">
                <span class="fld__label">Créneau souhaité <span class="req">*</span></span>
                <select class="fld__input" name="eventSlot" required>
                  ${slots.map((sl) => `<option value="${esc(sl)}">${esc(sl)}</option>`).join('')}
                </select>
              </label>
            </div>
            <p class="cfg-leadtime" data-cake-leadtime>Délai minimum pour ce format : <strong>3 jours</strong> (retrait du lundi au samedi).</p>

            <div class="cfg-block">
              ${field({ label: k.formName, name: 'name', autocomplete: 'name', maxlength: 80, placeholder: 'Ex. : Marie (facultatif)' })}
            </div>

            <div class="cake-recap" data-cake-recap aria-live="polite">
              <div class="cake-recap__top">
                <span class="cake-recap__kicker">Votre gâteau</span>
                <strong class="cake-recap__price" data-recap-price>${esc(initPriceText)}</strong>
              </div>
              <p class="cake-recap__summary" data-recap-text></p>
              <p class="cake-recap__note">Uniquement par écrit sur WhatsApp (pas d’appels) · tarif exact confirmé par message · acompte de 50 %.</p>
            </div>
            <p class="form-msg" data-form-msg role="alert"></p>
            <div class="form-done" data-form-done hidden>${icon('check')} <span>${esc(k.formSuccess)}</span></div>
          </div>
        </div>

        <footer class="sheet__foot">
          <button type="button" class="btn btn--outline" data-step-prev hidden>Retour</button>
          <button type="button" class="btn btn--dark sheet__next" data-step-next>Continuer →</button>
          <button type="submit" class="btn btn--wa sheet__next" data-step-submit hidden>${icon('whatsapp')} ${esc(k.formSubmit)}</button>
        </footer>
      </form>
    </div>
  </div>`;

  const stepIlls = ['whatsappNote', 'whiskBowl', 'tieredCake'];

  const studio3d = `<section class="sec" id="atelier-3d">
    <div class="cake3d" data-cake-3d>
      <div class="cake3d__stage" data-cake3d-canvas>
        <div class="cake3d__fallback">${illustration('tieredCake')}</div>
        <span class="cake3d__hint" aria-hidden="true">Glissez pour tourner 360°</span>
      </div>
      <div class="cake3d__info">
        <p class="t-kicker">Aperçu 3D interactif</p>
        <h2 class="t-h2">Imaginez votre gâteau</h2>
        <p class="t-body">Faites tourner le gâteau du bout des doigts et changez de parfum en direct avant de lancer votre commande sur WhatsApp.</p>
        <p class="cake3d__current" data-cake3d-label>Marta Pistache &amp; Framboise</p>
        <div class="cake3d__presets" role="group" aria-label="Changer le style du gâteau 3D">
          <button type="button" class="cake3d__pill is-active" data-cake3d-preset="marta" aria-pressed="true"><i style="--sw:#8ea667"></i>Pistache &amp; Framboise</button>
          <button type="button" class="cake3d__pill" data-cake3d-preset="armstrong" aria-pressed="false"><i style="--sw:#3f2114"></i>Chocolat 70&nbsp;%</button>
          <button type="button" class="cake3d__pill" data-cake3d-preset="medoviks" aria-pressed="false"><i style="--sw:#d9984a"></i>Miel &amp; Vanille</button>
          <button type="button" class="cake3d__pill" data-cake3d-preset="monastere" aria-pressed="false"><i style="--sw:#8a1728"></i>Griottes &amp; Coco</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn--dark" data-cake3d-order data-open-cake-cfg="marta">${icon('cake')} Personnaliser ce style</button>
        </div>
      </div>
    </div>
  </section>`;

  const main = `
  ${hero({
    kicker: k.kicker, title: k.title, text: k.text, cls: 'hero--arch',
    media: img(k.heroImage, 'Gâteau sur mesure Chat Caféiné', 'hero__img', { eager: true, fetchpriority: 'high' }),
    actions: linkBtn('#creations', 'Voir nos modèles') +
      `<button type="button" class="btn btn--outline" data-open-cake-cfg="custom">${icon('cake')} Créer mon gâteau sur mesure</button>`,
  })}

  <section class="sec sec--alt" id="creations">
    ${secHead({ kicker: k.listKicker, title: k.listTitle, text: k.listText, align: 'center' })}
    <ul class="cakes">${items.map(card).join('')}</ul>
    <div class="custom-cta" data-reveal>
      ${img(k.catImage, '', 'custom-cta__cat')}
      <div class="custom-cta__text">
        <h3 class="t-h3">Envie d’un gâteau 100 % sur mesure ?</h3>
        <p class="t-small">Choisissez la taille (dès 6 parts jusqu’à 20+ parts), plus de crème ou moins sucré, votre inscription et la date de retrait — puis envoyez par écrit sur WhatsApp.</p>
      </div>
      <button type="button" class="btn btn--dark" data-open-cake-cfg="custom">${icon('cake')} Ouvrir le configurateur</button>
    </div>
  </section>

  ${studio3d}

  <section class="sec sec--alt">
    <div class="steps steps--wide" data-reveal>
      ${secHead({ title: oneLine(k.howTitle), align: 'center' })}
      <ol>${k.steps.map((st, i) => `<li><span class="steps__n">${String(i + 1).padStart(2, '0')}</span><div class="steps__ill">${illustration(stepIlls[i]) || img(st.icon, '', 'steps__icon')}</div><div><strong>${esc(st.title)}</strong><span>${nl(st.text)}</span></div></li>`).join('')}</ol>
      <p class="note steps__note"><span><strong>Délais &amp; acompte :</strong> commandes dès <strong>6 personnes</strong>, au minimum <strong>3 jours</strong> à l’avance (4 à 7 jours pour 10–20+ parts). Tarif exact communiqué par écrit sur WhatsApp et validé par un <strong>acompte de 50&nbsp;%</strong>. Retrait au 24 rue Noël Ballay uniquement.</span></p>
    </div>
  </section>

  ${faqBlock(k.faq, k.faqTitle, 'sec')}

  ${sheet}`;

  const origin = seo.siteOrigin(url);
  return page(c, {
    url,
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

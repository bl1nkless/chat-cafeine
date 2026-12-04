// Gâteaux sur mesure : configurateur interactif + catalogue des créations.
const { esc, nl, oneLine, wa, img } = require('../util');
const { hero, secHead, field, honeypot, formFooter, linkBtn } = require('../ui');
const { page } = require('../chrome');

const parseBasePrice = (it) => {
  if (Number(it.basePrice) > 0) return Number(it.basePrice);
  const m = /(\d+(?:[.,]\d+)?)/.exec(String(it.price || ''));
  return m ? Number(m[1].replace(',', '.')) : 35;
};

module.exports = function cakes(c, { url }) {
  const s = c.settings, k = c.cakes;
  const items = (k.items || []).map((it, idx) => ({
    ...it,
    id: it.id || 'cake-' + idx,
    label: oneLine(it.title),
    basePrice: parseBasePrice(it),
    minDays: Number(it.minDays) || 3,
  }));
  const sizes = k.sizes || [
    { id: '6', label: '6 parts', detail: 'Ø ~16 cm', mult: 1, minDays: 3 },
    { id: '8', label: '8 parts', detail: 'Ø ~18 cm', mult: 1.3, minDays: 3 },
    { id: '12', label: '12 parts', detail: 'Ø ~22 cm', mult: 1.75, minDays: 4 },
    { id: '16', label: '16 parts', detail: 'Ø ~24 cm', mult: 2.3, minDays: 5 },
    { id: '20+', label: '20+ parts', detail: 'Sur devis', mult: null, minDays: 7 },
  ];
  const options = k.options || [
    { id: 'plus-creme', label: 'Plus de crème' },
    { id: 'plus-garniture', label: 'Plus de garniture / fruits' },
    { id: 'plus-biscuit', label: 'Plus de biscuit (plus haut)' },
    { id: 'moins-sucre', label: 'Moins sucré' },
  ];
  const flavors = k.flavors || ['Selon la recette du chef', 'Vanille', 'Chocolat noir', 'Fruits rouges', 'Pistache', 'Caramel beurre salé', 'Citron'];
  const allergies = k.allergies || ['Sans fruits à coque', 'Sans alcool', 'Allergie à préciser'];
  const slots = k.slots || ['Matin (9h30 – 12h00)', 'Midi (12h00 – 15h00)', 'Après-midi (15h00 – 18h15)'];

  const first = items[0] || { id: 'fruits', label: 'Gâteau sur mesure', basePrice: 35, minDays: 3 };

  const card = (it, idx) => `<li class="cake${idx === 0 ? ' is-selected' : ''}" data-cake-card="${esc(it.label)}" style="--lab:${esc(it.color)};--lab-text:${esc(it.text || '#2b140a')}">
    <button type="button" class="cake__hit" data-cake="${esc(it.label)}" aria-label="Choisir : ${esc(it.label)}"></button>
    <div class="cake__img">${img(it.image, it.label, '', { sizes: '(max-width: 959.98px) 50vw, 22vw' })}</div>
    <div class="cake__label">
      <span class="cake__price">${esc(it.price)}</span><i></i>
      <h3 class="t-h3">${nl(it.title)}</h3>${it.note ? `<small>${esc(it.note)}</small>` : ''}
      <span class="cake__cta">${esc(k.orderButton)}</span>
    </div>
  </li>`;

  const form = `<form class="form panel cake-cfg" id="commande" data-cake-form novalidate>
    <div class="cake-cfg__head">
      <h2 class="t-h3">${esc(k.formTitle)}</h2>
      <p class="t-small">Personnalisez votre gâteau en quelques clics — nous confirmons les détails et le tarif exact ensemble.</p>
    </div>

    <fieldset class="cfg-group">
      <legend class="cfg-legend"><span>1</span> Base du gâteau</legend>
      <div class="chips chips--models">
        ${items.map((it, i) => `<label class="chip-opt">
          <input type="radio" name="cake" value="${esc(it.label)}" data-base-price="${it.basePrice}" data-min-days="${it.minDays}"${i === 0 ? ' checked' : ''}>
          <span><b>${esc(it.label)}</b><small>${esc(it.price)}</small></span>
        </label>`).join('')}
      </div>
    </fieldset>

    <fieldset class="cfg-group">
      <legend class="cfg-legend"><span>2</span> Taille &amp; nombre de parts</legend>
      <div class="size-grid">
        ${sizes.map((sz, i) => `<label class="size-opt">
          <input type="radio" name="servings" value="${esc(sz.label)}" data-mult="${sz.mult === null ? '' : sz.mult}" data-min-days="${sz.minDays}"${i === 0 ? ' checked' : ''}>
          <span>
            <strong>${esc(sz.label)}</strong>
            <small>${esc(sz.detail)}</small>
            <em data-size-price>${sz.mult ? `~${Math.round(first.basePrice * sz.mult)} €` : 'Sur devis'}</em>
          </span>
        </label>`).join('')}
      </div>
    </fieldset>

    <fieldset class="cfg-group">
      <legend class="cfg-legend"><span>3</span> À votre goût <small class="cfg-opt">(facultatif)</small></legend>
      <div class="chips">
        ${options.map((o) => `<label class="chip-opt chip-opt--check">
          <input type="checkbox" name="options" value="${esc(o.label)}">
          <span>${esc(o.label)}</span>
        </label>`).join('')}
      </div>
      <div class="form-row cfg-subrow">
        <label class="fld">
          <span class="fld__label">Note aromatique</span>
          <select class="fld__input" name="flavor">
            ${flavors.map((fl) => `<option value="${esc(fl)}">${esc(fl)}</option>`).join('')}
          </select>
        </label>
        <label class="fld">
          <span class="fld__label">Inscription sur le gâteau <small class="cfg-opt" data-inscr-count>(offert · 0/40)</small></span>
          <input class="fld__input" type="text" name="inscription" maxlength="40" placeholder="Ex. : Joyeux anniversaire Léa !" data-cake-inscription>
        </label>
      </div>
      <div class="cfg-allergies">
        <span class="fld__label">Précautions / allergies</span>
        <div class="chips chips--sm">
          ${allergies.map((al) => `<label class="chip-opt chip-opt--check">
            <input type="checkbox" name="allergies" value="${esc(al)}">
            <span>${esc(al)}</span>
          </label>`).join('')}
        </div>
        <p class="cfg-hint">Fabrication artisanale : traces possibles de gluten, lait, œufs, fruits à coque et soja. <a href="/cgv#allergenes">Voir les allergènes</a>.</p>
      </div>
    </fieldset>

    <fieldset class="cfg-group">
      <legend class="cfg-legend"><span>4</span> Date de retrait au café</legend>
      <div class="form-row">
        ${field({ label: 'Jour souhaité', name: 'eventDate', type: 'date', required: true, extra: { 'data-cake-date': true } })}
        <label class="fld">
          <span class="fld__label">Créneau souhaité <span class="req">*</span></span>
          <select class="fld__input" name="eventSlot" required>
            ${slots.map((sl) => `<option value="${esc(sl)}">${esc(sl)}</option>`).join('')}
          </select>
        </label>
      </div>
      <p class="cfg-leadtime" data-cake-leadtime>Délai minimum de préparation : <strong>3 jours</strong> (fait maison sur commande, retrait du lundi au samedi).</p>
    </fieldset>

    <fieldset class="cfg-group">
      <legend class="cfg-legend"><span>5</span> Vos coordonnées</legend>
      <div class="form-row">
        ${field({ label: k.formName, name: 'name', required: true, autocomplete: 'name', maxlength: 80, placeholder: k.formName })}
        ${field({ label: k.formPhone, name: 'phone', type: 'tel', required: true, autocomplete: 'tel', maxlength: 25, placeholder: '06 12 34 56 78' })}
      </div>
      ${field({ label: k.formRequest, name: 'request', rows: 3, maxlength: 2000, placeholder: k.formRequestHint })}
    </fieldset>

    <div class="cake-recap" data-cake-recap aria-live="polite">
      <div class="cake-recap__top">
        <span class="cake-recap__kicker">Récapitulatif indicatif</span>
        <strong class="cake-recap__price" data-recap-price>À partir de ${first.basePrice} €</strong>
      </div>
      <p class="cake-recap__summary" data-recap-text></p>
      <p class="cake-recap__note">Aucun paiement en ligne · tarif final confirmé ensemble par téléphone ou WhatsApp.</p>
    </div>

    ${honeypot}
    ${formFooter({ submit: k.formSubmit, submitIcon: 'bag', waHref: wa(s, 'Bonjour ! Je souhaite commander un gâteau sur mesure.'), waLabel: k.formWhatsapp, waAttr: 'data-wa-cake', done: k.formSuccess })}
    ${img(k.catImage, '', 'panel__cat')}
  </form>`;

  const main = `
  ${hero({
    kicker: k.kicker, title: k.title, text: k.text, cls: 'hero--arch',
    media: img(k.heroImage, 'Gâteau sur mesure Chat Caféiné', 'hero__img', { eager: true, fetchpriority: 'high' }),
    actions: linkBtn('#commande', k.formTitle) + linkBtn('#creations', 'Voir les modèles', 'btn--outline'),
  })}

  <section class="sec sec--form">
    ${form}
    <div class="steps">
      <h2 class="t-h2">${nl(k.howTitle)}</h2>
      <ol>${k.steps.map((st, i) => `<li><span class="steps__n">${String(i + 1).padStart(2, '0')}</span>${img(st.icon, '', 'steps__icon')}<div><strong>${esc(st.title)}</strong><span>${nl(st.text)}</span></div></li>`).join('')}</ol>
      <div class="note steps__note">
        <span><strong>Délais artisanaux :</strong> chaque gâteau est préparé sur commande avec du vrai beurre et des produits frais. Comptez au minimum <strong>3 jours</strong> pour un 6–8 parts et <strong>5 à 7 jours</strong> pour les grands formats (16+ parts ou événements).</span>
      </div>
    </div>
  </section>

  <section class="sec sec--alt" id="creations">
    ${secHead({ kicker: k.listKicker, title: k.listTitle, text: k.listText, align: 'center' })}
    <ul class="cakes">${items.map(card).join('')}</ul>
  </section>`;
  return page(c, { url, name: 'cakes', title: k.seoTitle, description: k.seoDescription, ogImage: k.heroImage, main });
};

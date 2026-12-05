// Composants d'interface partagés par toutes les pages.
// Chaque composant a une seule apparence, définie dans css/02-components.css.
const { esc, nl, price, attr, img } = require('./util');
const { icon, doodle } = require('./icons');
const { ui } = require('../i18n');

// ---------- Navigation ----------
const isActive = (href, url) => {
  if (href.includes('#')) return false;
  const h = href.split('?')[0] || '/';
  return h === '/' ? url.pathname === '/' : url.pathname === h || url.pathname.startsWith(h + '/');
};
const navLinks = (items, url, cls = '') =>
  items.map((n) => {
    const on = isActive(n.href, url) || (n.href === '/menu' && url.pathname.startsWith('/produit/'));
    return `<a class="${cls}${on ? ' is-active' : ''}" href="${esc(n.href)}" data-text="${esc(n.label)}"${on ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`;
  }).join('');

// ---------- Boutons ----------
const cartCount = '<b class="cart-count" data-cart-count hidden>0</b>';
// « Commander » : mène au menu tant que le panier est vide ; ensuite affiche le total et ouvre le panier (voir site.js).
const commanderBtn = (cls = '', label = '', lang = 'fr') => {
  const lbl = label || ui(lang).orderBtn;
  return `<a class="btn btn--dark ${cls}" href="/menu" data-commander>${icon('bag')}<span data-cart-label data-empty="${esc(lbl)}">${esc(lbl)}</span></a>`;
};
const bagBtn = (cls = '', lang = 'fr') => `<button type="button" class="icon-btn ${cls}" data-open-cart aria-label="${esc(ui(lang).cartAria)}">${icon('bag')}${cartCount}</button>`;
const burgerBtn = (cls = '', lang = 'fr') => `<button type="button" class="icon-btn ${cls}" data-open-menu aria-label="${esc(ui(lang).openMenu)}" aria-expanded="false">${icon('burger')}</button>`;
const linkBtn = (href, label, cls = 'btn--dark', ico = '', extra = {}) =>
  `<a class="btn ${cls}" ${attr({ href, ...extra })}>${ico ? icon(ico) + ' ' : ''}${esc(label)}</a>`;
const linkArrow = (href, label) => `<a class="link-more" href="${esc(href)}">${esc(label)}</a>`;

// Sélecteur de langue FR / RU (fonctionne aussi sans JS via ?lang= + cookie 1 an).
function langSwitch(url, lang = 'fr', cls = '') {
  const t = ui(lang);
  const hrefFor = (code) => {
    const u = url ? new URL(url.toString()) : new URL('http://localhost/');
    u.searchParams.set('lang', code);
    return u.pathname + u.search;
  };
  return `<div class="lang-sw ${cls}" role="group" aria-label="${esc(t.langLabel)}">${['fr', 'ru'].map((code) => {
    const on = lang === code;
    return `<a class="lang-sw__btn${on ? ' is-active' : ''}" href="${esc(hrefFor(code))}" data-set-lang="${code}" hreflang="${code}"${on ? ' aria-current="true"' : ''}>${code.toUpperCase()}</a>`;
  }).join('')}</div>`;
}

// Statut d'ouverture calculé dès le rendu serveur (heure de Paris) et rafraîchi par site.js, pour éviter tout saut du bandeau.
const pad2 = (n) => String(n).padStart(2, '0');
const toMin = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const hhmm = (m, lang = 'fr') => `${Math.floor(m / 60)}${lang === 'ru' ? ':' : 'h'}${pad2(m % 60)}`;
function computeOpenStatus(s = {}, lang = 'fr') {
  const t = ui(lang);
  const openDays = Array.isArray(s.openDays) && s.openDays.length ? s.openDays : [1, 2, 3, 4, 5, 6];
  const from = toMin(s.openFrom || '09:00'), to = toMin(s.openTo || '18:30');
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const min = Number(parts.hour) * 60 + Number(parts.minute);
  if (openDays.includes(day) && min >= from && min < to) return { open: true, text: t.statusOpenUntil(hhmm(to, lang)) };
  if (openDays.includes(day) && min < from) return { open: false, text: t.statusClosedAt(hhmm(from, lang)) };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    if (openDays.includes(d)) return { open: false, text: t.statusClosedDay(i === 1 ? t.tomorrow : t.days[d], hhmm(from, lang)) };
  }
  return { open: false, text: t.statusClosed };
}
const openStatus = (cls = '', s, lang = 'fr') => {
  const st = computeOpenStatus(s, lang);
  return `<span class="status ${cls} ${st.open ? 'is-open' : 'is-closed'}" data-open-status>${esc(st.text)}</span>`;
};

const socials = (s, cls = '', set = ['instagram', 'facebook', 'tiktok']) =>
  `<div class="socials ${cls}">${set.filter((k) => s[k]).map((k) => `<a href="${esc(s[k])}" target="_blank" rel="noopener" aria-label="${k}">${icon(k)}</a>`).join('')}</div>`;

// Titre avec le petit cœur collé au dernier mot (jamais seul sur sa ligne).
const withHeart = (title, cls = '') => nl(title).replace(/(\S+)$/, `<span class="nw">$1${doodle(cls)}</span>`);

// ---------- Titres de section ----------
// Même structure partout : sur-titre, titre, texte, lien « voir tout » optionnel.
function secHead({ kicker, title, text, link, align = 'left', level = 2, cls = '' }) {
  const h = `h${level}`;
  return `<header class="sh sh--${align} ${cls}">
    <div class="sh__text">
      ${kicker ? `<p class="t-kicker">${esc(kicker)}</p>` : ''}
      <${h} class="${level === 1 ? 't-h1' : 't-h2'}">${nl(title)}</${h}>
      ${text ? `<p class="sh__sub">${nl(text)}</p>` : ''}
    </div>
    ${link ? linkArrow(link.href, link.label) : ''}
  </header>`;
}

// ---------- Bandeau d'ouverture ----------
// Même composition sur chaque page : texte à gauche, visuel à droite.
function hero({ kicker, title, text, actions = '', media = '', between = '', after = '', cls = '', heart = false, display = false }) {
  return `<section class="hero ${cls}">
    ${media ? `<div class="hero__media">${media}</div>` : ''}
    <div class="hero__content">
      ${kicker ? `<p class="t-kicker">${esc(kicker)}</p>` : ''}
      <h1 class="${display ? 't-display' : 't-h1'}">${heart ? withHeart(title, 'hero__heart') : nl(title)}</h1>
      ${text ? `<p class="t-lead">${nl(text)}</p>` : ''}
      ${between}
      ${actions ? `<div class="btn-row">${actions}</div>` : ''}
      ${after}
    </div>
  </section>`;
}

// ---------- Produits ----------
const productUrl = (p) => '/produit/' + encodeURIComponent(p.id);
const visible = (p) => p && p.visible !== false;
const byIds = (c, ids) => (ids || []).map((id) => c.products.find((p) => p.id === id)).filter(visible);
// Bouton « Ajouter » qui devient un sélecteur − n + dès que le produit est dans le panier (voir site.js).
const buyControl = (p, label = '', lang = 'fr') => {
  const t = ui(lang);
  const lbl = label || t.addBtn;
  return `<div class="add" data-buy-id="${esc(p.id)}">
    <button type="button" class="add__btn" data-add="${esc(p.id)}" aria-label="${esc(t.addAria)} : ${esc(p.name)}">${icon('plus')}<span>${esc(lbl)}</span></button>
    <div class="add__qty" hidden><button type="button" data-qty="${esc(p.id)}" data-d="-1" aria-label="${esc(t.removeOne)} ${esc(p.name)}">${icon('minus')}</button><output data-buy-n>0</output><button type="button" data-qty="${esc(p.id)}" data-d="1" aria-label="${esc(t.addOne)} ${esc(p.name)}">${icon('plus')}</button></div>
  </div>`;
};

// Carte produit unique : accueil et suggestions. Photo en arche, nom et prix, puis l'ajout au panier.
function productCard(p, { desc = false, lang = 'fr' } = {}) {
  const alt = `${p.name} — Chat Caféiné`;
  return `<article class="pc">
    <a class="pc__img" href="${productUrl(p)}" tabindex="-1">${img(p.image, alt, '', { sizes: '(max-width: 959.98px) 72vw, 25vw' })}</a>
    <div class="pc__head"><h3 class="pc__name"><a href="${productUrl(p)}">${esc(p.name)}</a></h3><span class="pc__price">${price(p.price)}</span></div>
    ${desc && p.tagline ? `<p class="pc__desc">${esc(String(p.tagline).replace(/\s*\n\s*/g, ' '))}</p>` : ''}
    ${buyControl(p, '', lang)}
  </article>`;
}

// Ligne de carte (page Menu) : vignette, nom, description, prix, ajout — lisible d'un coup d'œil.
function menuItem(p, lang = 'fr') {
  const desc = p.tagline || p.description;
  const alt = `${p.name} — Chat Caféiné`;
  return `<article class="mi">
    <a class="mi__img" href="${productUrl(p)}" tabindex="-1">${img(p.image, alt, '', { sizes: '(max-width: 959.98px) 96px, 10vw' })}</a>
    <div class="mi__body">
      <div class="mi__head"><h3 class="mi__name"><a href="${productUrl(p)}">${esc(p.name)}</a></h3><span class="mi__price">${price(p.price)}</span></div>
      ${desc ? `<p class="mi__desc">${esc(String(desc).replace(/\s*\n\s*/g, ' '))}</p>` : ''}
      ${buyControl(p, '', lang)}
    </div>
  </article>`;
}

// Questions fréquentes (accordéon natif <details>, synchronisé avec le JSON-LD FAQPage).
function faqBlock(items, title = 'Questions fréquentes', cls = 'sec') {
  if (!items || !items.length) return '';
  return `<section class="${cls}" id="faq">
    <div class="faq-wrap">
      ${secHead({ title, align: 'center' })}
      <div class="faq">${items.map((it) => `<details class="faq__item">
        <summary>${esc(it.q)}${icon('chevron')}</summary>
        <p>${esc(it.a)}</p>
      </details>`).join('')}</div>
    </div>
  </section>`;
}

// Rangée de cartes : grille de 4 sur ordinateur, défilement horizontal sur mobile.
function productRail(list, { desc = false, lang = 'fr' } = {}) {
  return `<div class="rail">${list.map((p) => productCard(p, { desc, lang })).join('')}</div>`;
}

// ---------- Formulaires ----------
// Champ avec libellé au-dessus : même rendu dans le panier, la commande de gâteau et le contact.
function field({ label, name, type = 'text', required = false, placeholder = '', rows = 0, autocomplete, maxlength, cls = '', extra = {} }) {
  const a = attr({ name, placeholder, required, autocomplete, maxlength, ...extra });
  const control = rows
    ? `<textarea class="fld__input" ${a} rows="${rows}"></textarea>`
    : `<input class="fld__input" ${attr({ type: type === 'text' ? undefined : type })} ${a}>`;
  return `<label class="fld ${cls}"><span class="fld__label">${esc(label)}${required ? ' <span class="req">*</span>' : ''}</span>${control}</label>`;
}
const honeypot = '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">';
const rgpdNotice = (lang = 'fr') => {
  const t = ui(lang);
  return `<p class="form-rgpd">${esc(t.rgpdText)} <a href="/confidentialite">${esc(t.rgpdLink)}</a>.</p>`;
};
function formFooter({ submit, submitIcon = 'send', submitCls = 'btn--dark', waHref, waLabel, waAttr = '', done, lang = 'fr' }) {
  return `<p class="form-msg" data-form-msg role="alert"></p>
    <div class="form-actions">
      <button class="btn ${submitCls}" type="submit">${icon(submitIcon)} ${esc(submit)}</button>
      ${waHref ? `<a class="btn btn--outline" href="${esc(waHref)}" target="_blank" rel="noopener" ${waAttr}>${icon('whatsapp')} ${esc(waLabel)}</a>` : ''}
    </div>
    ${rgpdNotice(lang)}
    <p class="form-done" data-form-done hidden>${icon('check')} <span>${esc(done)}</span></p>`;
}


module.exports = {
  hero, isActive, navLinks, commanderBtn, bagBtn, burgerBtn, linkBtn, linkArrow, langSwitch, openStatus, socials, secHead, withHeart,
  productUrl, visible, byIds, buyControl, productCard, menuItem, productRail, faqBlock, field, honeypot, rgpdNotice, formFooter,
};

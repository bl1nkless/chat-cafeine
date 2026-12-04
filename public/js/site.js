// Chat Caféiné — interactions du site : panier, commandes, formulaires, menus, carrousels, galerie.
(() => {
  const CC = window.CC || { products: [] };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const euro = (n) => (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';
  const byId = (id) => CC.products.find((p) => p.id === id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Largeur réelle de la fenêtre (sans barre de défilement) pour l'échelle desktop.
  const setVw = () => document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth + 'px');
  setVw();
  addEventListener('resize', setVw, { passive: true });

  // En-tête collant : ombre légère dès qu'on a défilé.
  const hdr = document.querySelector('[data-hdr]');
  const onScroll = () => hdr && hdr.classList.toggle('is-stuck', hdr.getBoundingClientRect().top <= 0 && scrollY > 4);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Panier (stocké dans le navigateur) ----------
  const KEY = 'cc-cart-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  let cart = load().filter((i) => byId(i.id));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} render(); };
  const count = () => cart.reduce((s, i) => s + i.qty, 0);
  const total = () => cart.reduce((s, i) => s + (byId(i.id)?.price || 0) * i.qty, 0);

  function add(id, qty = 1) {
    const p = byId(id); if (!p) return;
    const it = cart.find((i) => i.id === id);
    if (it) it.qty = Math.min(50, it.qty + qty); else cart.push({ id, qty });
    save();
  }
  function setQty(id, qty) {
    cart = cart.map((i) => (i.id === id ? { ...i, qty } : i)).filter((i) => i.qty > 0);
    save();
  }

  const svg = (d) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${d}</svg>`;
  const plural = (n) => `${n} article${n > 1 ? 's' : ''}`;
  function render() {
    const n = count(), sum = euro(total());
    $$('[data-cart-count]').forEach((b) => { b.textContent = n; b.hidden = n === 0; });
    // Bouton de l'en-tête : « Commander » tant que le panier est vide, puis le total.
    $$('[data-cart-label]').forEach((l) => { l.textContent = n ? `Panier · ${sum}` : l.dataset.empty; });
    // Cartes : « Ajouter » devient − n + dès que le produit est dans le panier.
    $$('[data-buy-id]').forEach((el) => {
      const q = cart.find((i) => i.id === el.dataset.buyId)?.qty || 0;
      el.querySelector('.add__btn').hidden = q > 0;
      el.querySelector('.add__qty').hidden = q === 0;
      el.querySelector('[data-buy-n]').textContent = q;
    });
    $$('[data-in-cart]').forEach((el) => {
      const q = cart.find((i) => i.id === el.dataset.inCart)?.qty || 0;
      el.hidden = q === 0;
      el.innerHTML = q ? `Déjà ${q} dans votre panier · <button type="button" data-open-cart>Voir le panier</button>` : '';
    });
    // Barre panier mobile.
    const bar = $('[data-cartbar]');
    if (bar) {
      bar.hidden = n === 0;
      document.body.classList.toggle('has-cart', n > 0);
      $('[data-cart-items]', bar).textContent = plural(n);
      $('[data-cart-sum]', bar).textContent = sum;
    }
    const list = $('[data-cart-list]'); if (!list) return;
    list.innerHTML = cart.map((i) => {
      const p = byId(i.id);
      return `<li class="cart-item"><img src="${esc(p.image)}" alt=""><div><h3>${esc(p.name)}</h3><p>${i.qty > 1 ? `${i.qty} × ${euro(p.price)} = ` : ''}${euro(p.price * i.qty)}</p></div>
        <div class="qty"><button type="button" data-qty="${esc(i.id)}" data-d="-1" aria-label="Retirer un">${svg('<path d="M6.5 12h11"/>')}</button><span>${i.qty}</span><button type="button" data-qty="${esc(i.id)}" data-d="1" aria-label="Ajouter un">${svg('<path d="M12 6.5v11M6.5 12h11"/>')}</button></div></li>`;
    }).join('');
    const empty = cart.length === 0;
    $('[data-cart-empty]').hidden = !empty;
    $('[data-order-form]').hidden = empty;
    $('[data-cart-total]').textContent = sum;
  }

  // ---------- Ouvert / fermé, à l'heure de Paris ----------
  const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const hhmm = (m) => `${Math.floor(m / 60)}h${pad(m % 60)}`;
  function parisNow() {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
      weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return {
      iso: `${parts.year}-${parts.month}-${parts.day}`,
      day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday),
      min: Number(parts.hour) * 60 + Number(parts.minute),
    };
  }
  function openStatus() {
    const from = toMin(CC.openFrom || '09:00'), to = toMin(CC.openTo || '18:30');
    const { day, min } = parisNow();
    if (openDays.includes(day) && min >= from && min < to) return { open: true, text: `Ouvert · jusqu’à ${hhmm(to)}` };
    if (openDays.includes(day) && min < from) return { open: false, text: `Fermé · ouvre à ${hhmm(from)}` };
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (openDays.includes(d)) return { open: false, text: `Fermé · ouvre ${i === 1 ? 'demain' : DAYS[d]} à ${hhmm(from)}` };
    }
    return { open: false, text: 'Fermé' };
  }
  function paintStatus() {
    const st = openStatus();
    $$('[data-open-status]').forEach((el) => { el.textContent = st.text; el.classList.toggle('is-open', st.open); el.classList.toggle('is-closed', !st.open); });
  }

  // ---------- Fiche produit : quantité et barre d'achat mobile ----------
  function setStep(out, n) {
    n = Math.max(1, Math.min(20, n));
    out.textContent = n;
    const [minus, plus] = out.parentElement.querySelectorAll('[data-step]');
    minus.disabled = n <= 1; plus.disabled = n >= 20;
  }
  $$('[data-stepper-val]').forEach((o) => setStep(o, 1));

  // ---------- Tiroirs & piège de focus (accessibilité clavier) ----------
  let lastFocus = null;
  let activeLayer = null;
  const focusables = (el) => [...el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]):not(.hp), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((n) => !n.hidden && n.offsetParent !== null);

  function openLayer(el) {
    lastFocus = document.activeElement;
    activeLayer = el;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    setTimeout(() => (focusables(el)[0] || el).focus(), 50);
  }
  function closeLayer(el) {
    if (!el || el.hidden) return;
    el.classList.remove('is-open');
    if (activeLayer === el) activeLayer = null;
    document.body.style.overflow = '';
    setTimeout(() => { el.hidden = true; }, 320);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }
  const drawer = $('[data-drawer]');
  const mmenu = $('[data-mmenu]');
  function openCart() {
    closeLayer(mmenu);
    $('[data-cart-done]').hidden = true;
    render();
    openLayer(drawer);
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-step],[data-open-cart],[data-close-cart],[data-commander],[data-open-menu],[data-close-menu],[data-qty],[data-cart-whatsapp]');
    if (!t) return;
    if (t.matches('[data-add]')) {
      // Sur la fiche produit, la quantité vient du sélecteur ; puis il revient à 1.
      const out = t.closest('[data-buy]')?.querySelector('[data-stepper-val]');
      e.preventDefault(); add(t.dataset.add, out ? Number(out.textContent) || 1 : 1);
      if (out) setStep(out, 1);
      t.classList.add('is-added');
      if (t.classList.contains('buy__add')) {
        if (!t.dataset.origLabel) t.dataset.origLabel = t.textContent;
        t.textContent = 'Ajouté au panier ✓';
        clearTimeout(t._addedT);
        t._addedT = setTimeout(() => { t.classList.remove('is-added'); t.textContent = t.dataset.origLabel; }, 1200);
      } else {
        setTimeout(() => t.classList.remove('is-added'), 900);
      }
      // Le bouton vient d'être remplacé par − n + : on garde le focus au même endroit.
      if (t.classList.contains('add__btn')) t.parentElement.querySelector('.add__qty [data-d="1"]').focus();
    } else if (t.matches('[data-step]')) {
      const out = t.closest('[data-stepper]').querySelector('[data-stepper-val]');
      setStep(out, Number(out.textContent) + Number(t.dataset.step));
    } else if (t.matches('[data-open-cart]')) { e.preventDefault(); openCart(); }
    else if (t.matches('[data-close-cart]')) { closeLayer(drawer); }
    else if (t.matches('[data-commander]')) {
      // « Commander » : ouvre le panier s'il contient des articles, sinon mène au menu.
      if (count() > 0) { e.preventDefault(); openCart(); }
      else if (t.tagName === 'BUTTON') location.href = '/menu';
    } else if (t.matches('[data-open-menu]')) { openLayer(mmenu); t.setAttribute('aria-expanded', 'true'); }
    else if (t.matches('[data-close-menu]')) { closeLayer(mmenu); $$('[data-open-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false')); }
    else if (t.matches('[data-qty]')) {
      const it = cart.find((i) => i.id === t.dataset.qty);
      if (it) setQty(it.id, it.qty + Number(t.dataset.d));
      const box = t.closest('[data-buy-id]');
      if (box && box.querySelector('.add__qty').hidden) box.querySelector('.add__btn').focus();
    } else if (t.matches('[data-cart-whatsapp]')) {
      const f = $('[data-order-form]');
      const msgEl = f.querySelector('[data-form-msg]');
      if (f.pickupTime && !f.pickupTime.value) {
        if (msgEl) msgEl.textContent = 'Choisissez un jour ouvert et un créneau horaire disponible.';
        f.pickupDate?.focus();
        return;
      }
      if (msgEl) msgEl.textContent = '';
      const lines = cart.map((i) => `• ${i.qty} × ${byId(i.id).name} (${euro(byId(i.id).price)})`);
      const d = f.pickupDate.value ? new Date(f.pickupDate.value + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
      const msg = `Bonjour ${CC.siteName || 'Chat Caféiné'} ! Je souhaite commander :\n${lines.join('\n')}\nTotal : ${euro(total())}` +
        (d ? `\nRetrait : ${d}${f.pickupTime.value ? ' à ' + f.pickupTime.value : ''}` : '') +
        (f.name.value ? `\nNom : ${f.name.value}` : '') + (f.note.value ? `\nRemarque : ${f.note.value}` : '');
      window.open(`https://wa.me/${CC.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeLayer(drawer); closeLayer(mmenu); closeLightbox(); return; }
    if (e.key === 'Tab') {
      const layer = (lb && !lb.hidden) ? lb : activeLayer;
      if (!layer) return;
      const list = focusables(layer);
      if (!list.length) return;
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !layer.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !layer.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });
  $$('.mmenu__links a').forEach((a) => a.addEventListener('click', () => closeLayer(mmenu)));

  // ---------- Créneaux de retrait (à l'heure de Paris) ----------
  const dateIn = $('[data-pickup-date]');
  const timeIn = $('[data-pickup-time]');
  const pad = (n) => String(n).padStart(2, '0');
  const toMin = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const addDaysIso = (iso, delta) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0));
    return dt.toISOString().slice(0, 10);
  };
  const isoDayOfWeek = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12, 0)).getUTCDay();
  };
  const openDays = CC.openDays && CC.openDays.length ? CC.openDays : [1, 2, 3, 4, 5, 6];
  function nextOpenIso(fromIso) {
    for (let i = 0; i < 14; i++) {
      const iso = addDaysIso(fromIso, i);
      if (openDays.includes(isoDayOfWeek(iso))) return iso;
    }
    return fromIso;
  }
  function defaultPickupIso() {
    const now = parisNow();
    const lateToday = now.min + 45 > toMin(CC.openTo || '18:30') - 15;
    return nextOpenIso(lateToday ? addDaysIso(now.iso, 1) : now.iso);
  }
  function fillTimes() {
    if (!timeIn) return;
    const from = toMin(CC.openFrom || '09:00'), to = toMin(CC.openTo || '18:30');
    const now = parisNow();
    const selIso = dateIn.value || now.iso;
    const today = selIso === now.iso;
    const min = today ? now.min + 45 : 0;
    const closed = !openDays.includes(isoDayOfWeek(selIso));
    const opts = [];
    for (let m = Math.ceil(from / 15) * 15; m <= to - 15; m += 15) if (m >= min) opts.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
    timeIn.innerHTML = closed ? '<option value="">Fermé ce jour-là</option>' : opts.length ? opts.map((o) => `<option value="${o}">${o}</option>`).join('') : '<option value="">Plus de créneau aujourd’hui</option>';
  }
  if (dateIn) {
    const now = parisNow();
    dateIn.min = now.iso;
    dateIn.max = addDaysIso(now.iso, 60);
    dateIn.value = defaultPickupIso();
    dateIn.addEventListener('change', fillTimes);
    fillTimes();
  }

  // ---------- Envoi des formulaires ----------
  async function post(url, data) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Une erreur est survenue. Réessayez ou écrivez-nous sur WhatsApp.');
    return j;
  }
  function formData(f) { return Object.fromEntries(new FormData(f).entries()); }
  const isValidPhone = (v) => /^[+()\d\s.-]{6,25}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 9;
  function checkRequired(f) {
    f.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    for (const el of f.querySelectorAll('input:not([type=hidden]):not(.hp), select, textarea')) {
      const val = el.value.trim();
      const bad = (m) => { el.setAttribute('aria-invalid', 'true'); el.focus(); return m; };
      if (el.required && !val) {
        if (el.name === 'pickupTime') return bad('Choisissez un jour ouvert et un créneau horaire disponible.');
        return bad('Merci de remplir tous les champs obligatoires.');
      }
      if (!val) continue;
      if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return bad('Adresse e-mail invalide.');
      if (el.type === 'tel' && !isValidPhone(val)) return bad('Numéro de téléphone invalide ou incomplet.');
    }
    return '';
  }
  function bindForm(f, url, extra, onDone) {
    if (!f) return;
    const msg = f.querySelector('[data-form-msg]');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      const err = checkRequired(f);
      if (err) { msg.textContent = err; return; }
      const btn = f.querySelector('[type=submit]');
      btn.disabled = true;
      try { const res = await post(url, { ...formData(f), ...(extra ? extra() : {}) }); onDone(res); }
      catch (ex) { msg.textContent = ex.message; }
      finally { btn.disabled = false; }
    });
  }

  bindForm($('[data-order-form]'), '/api/orders', () => ({ items: cart }), (res) => {
    const f = $('[data-order-form]');
    cart = []; save();
    f.reset(); if (dateIn) { dateIn.value = defaultPickupIso(); fillTimes(); }
    $('[data-order-form]').hidden = true; $('[data-cart-empty]').hidden = true;
    $('[data-cart-done]').hidden = false;
    const dStr = res.pickupDate ? new Date(res.pickupDate + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
    const when = dStr ? ` Retrait prévu le ${dStr}${res.pickupTime ? ' à ' + res.pickupTime : ''}.` : '';
    $('[data-cart-done-text]').textContent = `Commande n°${res.number} — ${euro(res.total)}.${when} Nous vous confirmons très vite par téléphone ou WhatsApp.`;
  });

  // ---------- Configurateur de gâteaux sur mesure ----------
  const cakeForm = $('[data-cake-form]');
  if (cakeForm) {
    const cakeDateIn = $('[data-cake-date]', cakeForm);
    const leadEl = $('[data-cake-leadtime]', cakeForm);
    const recapPriceEl = $('[data-recap-price]', cakeForm);
    const recapTextEl = $('[data-recap-text]', cakeForm);
    const inscrIn = $('[data-cake-inscription]', cakeForm);
    const inscrCount = $('[data-inscr-count]', cakeForm);
    const fmtFrDate = (iso) => (iso ? new Date(iso + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '');

    function readCakeState() {
      const modelEl = cakeForm.querySelector('input[name="cake"]:checked');
      const sizeEl = cakeForm.querySelector('input[name="servings"]:checked');
      const basePrice = Number(modelEl?.dataset.basePrice) || 35;
      const mult = sizeEl?.dataset.mult ? Number(sizeEl.dataset.mult) : null;
      const minDays = Math.max(Number(modelEl?.dataset.minDays) || 3, Number(sizeEl?.dataset.minDays) || 3);
      const estNum = mult ? Math.round(basePrice * mult) : null;
      const estimate = estNum ? `À partir de ${estNum} €` : 'Sur devis';
      const options = $$('input[name="options"]:checked', cakeForm).map((el) => el.value);
      const allergies = $$('input[name="allergies"]:checked', cakeForm).map((el) => el.value);
      const flavor = cakeForm.flavor?.value || '';
      const inscription = (cakeForm.inscription?.value || '').trim();
      const eventDate = cakeDateIn?.value || '';
      const eventSlot = cakeForm.eventSlot?.value || '';
      const request = (cakeForm.request?.value || '').trim();
      return {
        cake: modelEl?.value || 'Gâteau sur mesure',
        servings: sizeEl?.value || '6 parts',
        basePrice, mult, minDays, estimate, options, allergies, flavor, inscription, eventDate, eventSlot, request,
      };
    }

    function syncCake(autoFixDate = false) {
      const st = readCakeState();
      // Mise à jour des estimations sur chaque carte de taille selon le modèle choisi.
      $$('.size-opt', cakeForm).forEach((lbl) => {
        const inp = lbl.querySelector('input');
        const em = lbl.querySelector('[data-size-price]');
        if (!em) return;
        const m = inp.dataset.mult ? Number(inp.dataset.mult) : null;
        em.textContent = m ? `~${Math.round(st.basePrice * m)} €` : 'Sur devis';
      });
      // Surligne la carte correspondante dans le catalogue en dessous.
      $$('[data-cake-card]').forEach((li) => li.classList.toggle('is-selected', li.dataset.cakeCard === st.cake));
      // Délai minimum dynamique (en heure de Paris) et blocage des jours fermés.
      if (cakeDateIn) {
        const now = parisNow();
        const minIso = nextOpenIso(addDaysIso(now.iso, st.minDays));
        cakeDateIn.min = minIso;
        cakeDateIn.max = addDaysIso(now.iso, 180);
        if (autoFixDate || !cakeDateIn.value || cakeDateIn.value < minIso) cakeDateIn.value = minIso;
      }
      if (leadEl) {
        leadEl.innerHTML = `Délai minimum pour ce format : <strong>${st.minDays} jours</strong> (fait maison sur commande, retrait au café du lundi au samedi).`;
      }
      if (inscrCount && inscrIn) {
        inscrCount.textContent = `(offert · ${inscrIn.value.length}/40)`;
      }
      // Récapitulatif en direct.
      const cur = readCakeState();
      if (recapPriceEl) recapPriceEl.textContent = cur.estimate;
      if (recapTextEl) {
        const parts = [`${cur.cake} · ${cur.servings}`];
        if (cur.options.length) parts.push(cur.options.join(', '));
        if (cur.flavor && cur.flavor !== 'Selon la recette du chef') parts.push(`Note ${cur.flavor.toLowerCase()}`);
        if (cur.inscription) parts.push(`Inscription : « ${cur.inscription} »`);
        if (cur.allergies.length) parts.push(cur.allergies.join(', '));
        if (cur.eventDate) parts.push(`Retrait le ${fmtFrDate(cur.eventDate)}${cur.eventSlot ? ' · ' + cur.eventSlot : ''}`);
        recapTextEl.textContent = parts.join(' — ');
      }
    }

    function validateCakeExtra() {
      const st = readCakeState();
      if (cakeDateIn) {
        if (!st.eventDate) { cakeDateIn.setAttribute('aria-invalid', 'true'); cakeDateIn.focus(); return 'Choisissez la date souhaitée pour le retrait.'; }
        const minIso = nextOpenIso(addDaysIso(parisNow().iso, st.minDays));
        if (st.eventDate < minIso) {
          cakeDateIn.setAttribute('aria-invalid', 'true'); cakeDateIn.focus();
          return `Pour ce format, merci de prévoir au moins ${st.minDays} jours de préparation (à partir du ${fmtFrDate(minIso)}).`;
        }
        if (!openDays.includes(isoDayOfWeek(st.eventDate))) {
          cakeDateIn.setAttribute('aria-invalid', 'true'); cakeDateIn.focus();
          return 'Le café est fermé ce jour-là (dimanche). Choisissez un jour du lundi au samedi.';
        }
      }
      if ((st.cake === 'Autres créations' || st.allergies.includes('Allergie à préciser')) && st.request.length < 3) {
        cakeForm.request.setAttribute('aria-invalid', 'true'); cakeForm.request.focus();
        return st.allergies.includes('Allergie à préciser')
          ? 'Merci de préciser votre allergie dans le champ « Précisions ».'
          : 'Décrivez brièvement votre création souhaitée dans le champ « Précisions ».';
      }
      return '';
    }

    cakeForm.addEventListener('change', () => syncCake(false));
    cakeForm.addEventListener('input', () => syncCake(false));

    const msgEl = cakeForm.querySelector('[data-form-msg]');
    cakeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      msgEl.textContent = '';
      cakeForm.querySelector('[data-form-done]').hidden = true;
      const err = checkRequired(cakeForm) || validateCakeExtra();
      if (err) { msgEl.textContent = err; return; }
      const st = readCakeState();
      const btn = cakeForm.querySelector('[type=submit]');
      btn.disabled = true;
      try {
        const res = await post('/api/cakes', {
          name: cakeForm.name.value,
          phone: cakeForm.phone.value,
          website: cakeForm.website?.value || '',
          cake: st.cake,
          servings: st.servings,
          flavor: st.flavor,
          options: st.options,
          allergies: st.allergies,
          inscription: st.inscription,
          eventDate: st.eventDate,
          eventSlot: st.eventSlot,
          estimate: st.estimate,
          minDays: st.minDays,
          request: st.request,
        });
        cakeForm.reset();
        syncCake(true);
        const doneEl = cakeForm.querySelector('[data-form-done]');
        doneEl.hidden = false;
        const span = doneEl.querySelector('span');
        if (span && res.number) span.textContent = `Merci ! Votre demande n°${res.number} a bien été envoyée. Nous vous recontactons très vite pour confirmer les détails et le tarif.`;
      } catch (ex) {
        msgEl.textContent = ex.message;
      } finally {
        btn.disabled = false;
      }
    });

    // Carte de gâteau → sélectionne le modèle dans le configurateur et remonte au formulaire.
    $$('[data-cake]').forEach((b) => b.addEventListener('click', () => {
      const name = b.dataset.cake;
      const radio = $$('input[name="cake"]', cakeForm).find((r) => r.value === name);
      if (radio) radio.checked = true;
      syncCake(false);
      cakeForm.querySelector('[data-form-done]').hidden = true;
      cakeForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      cakeForm.classList.remove('is-highlight'); void cakeForm.offsetWidth; cakeForm.classList.add('is-highlight');
    }));

    const waCake = $('[data-wa-cake]', cakeForm);
    if (waCake) waCake.addEventListener('click', (e) => {
      const err = validateCakeExtra();
      if (err) { e.preventDefault(); msgEl.textContent = err; return; }
      msgEl.textContent = '';
      const st = readCakeState();
      const lines = [
        `Bonjour ${CC.siteName || 'Chat Caféiné'} ! Je souhaite commander un gâteau sur mesure :`,
        `• Modèle : ${st.cake}`,
        `• Taille : ${st.servings} (${st.estimate})`,
      ];
      if (st.options.length) lines.push(`• Préférences : ${st.options.join(', ')}`);
      if (st.flavor && st.flavor !== 'Selon la recette du chef') lines.push(`• Note aromatique : ${st.flavor}`);
      if (st.inscription) lines.push(`• Inscription : « ${st.inscription} »`);
      if (st.allergies.length) lines.push(`• Précautions : ${st.allergies.join(', ')}`);
      if (st.eventDate) lines.push(`• Retrait souhaité : ${fmtFrDate(st.eventDate)}${st.eventSlot ? ' (' + st.eventSlot + ')' : ''}`);
      if (st.request) lines.push(`• Précisions : ${st.request}`);
      if (cakeForm.name.value.trim()) lines.push(`• Nom : ${cakeForm.name.value.trim()}`);
      waCake.href = `https://wa.me/${CC.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    });

    syncCake(true);
  }

  const contactForm = $('[data-contact-form]');
  bindForm(contactForm, '/api/messages', null, () => {
    contactForm.reset();
    contactForm.querySelector('[data-form-done]').hidden = false;
  });

  // ---------- Menu : la rubrique visible est marquée dans la barre ----------
  const catLinks = $$('[data-cats] a');
  if (catLinks.length && 'IntersectionObserver' in window) {
    let lockUntil = 0;
    const mark = (id) => {
      catLinks.forEach((a) => a.classList.toggle('is-active', a.hash === '#' + id));
      const on = catLinks.find((a) => a.hash === '#' + id);
      const wrap = on && on.parentElement;
      if (on && wrap && wrap.scrollWidth > wrap.clientWidth + 2) {
        const targetLeft = on.offsetLeft - (wrap.clientWidth - on.offsetWidth) / 2;
        wrap.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }
    };
    catLinks.forEach((a) => a.addEventListener('click', () => {
      const id = a.hash.slice(1);
      if (!id) return;
      lockUntil = performance.now() + 750;
      mark(id);
    }));
    const io = new IntersectionObserver((ents) => {
      if (performance.now() < lockUntil) return;
      ents.forEach((en) => { if (en.isIntersecting) mark(en.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    $$('[data-cat-section]').forEach((sec) => io.observe(sec));
    // Prise en charge de /menu?cat=rolls en plus de /menu#rolls.
    const catParam = new URLSearchParams(location.search).get('cat');
    if (catParam) {
      const target = document.getElementById(catParam);
      if (target) { lockUntil = performance.now() + 900; mark(catParam); target.scrollIntoView({ behavior: 'smooth' }); }
    }
  }

  // ---------- Galerie ----------
  const lb = $('[data-lightbox-view]');
  const shots = $$('[data-lightbox]');
  let lbIndex = 0;
  let lbTrigger = null;
  function showShot(i) {
    lbIndex = (i + shots.length) % shots.length;
    const im = shots[lbIndex].querySelector('img');
    lb.querySelector('img').src = im.dataset.full || im.currentSrc || im.src;
    lb.querySelector('img').alt = im.alt;
    lb.querySelector('figcaption').textContent = im.alt;
  }
  function closeLightbox() {
    if (lb && !lb.hidden) {
      lb.hidden = true;
      document.body.style.overflow = '';
      if (lbTrigger && typeof lbTrigger.focus === 'function') lbTrigger.focus();
      lbTrigger = null;
    }
  }
  if (lb) {
    shots.forEach((b, i) => b.addEventListener('click', () => {
      lbTrigger = b;
      showShot(i);
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      lb.querySelector('[data-lightbox-close]').focus();
    }));
    lb.querySelector('[data-lightbox-close]').addEventListener('click', closeLightbox);
    lb.querySelector('[data-lightbox-prev]').addEventListener('click', () => showShot(lbIndex - 1));
    lb.querySelector('[data-lightbox-next]').addEventListener('click', () => showShot(lbIndex + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'ArrowLeft') showShot(lbIndex - 1);
      if (e.key === 'ArrowRight') showShot(lbIndex + 1);
    });
  }

  render();
  paintStatus();
  setInterval(paintStatus, 60000);
})();

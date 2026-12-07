// Chat Caféiné — interactions du site (FR/RU) : changement de langue instantané sans rechargement, panier WhatsApp, commande rapide de gâteaux (3 tailles + options facultatives), galerie interactive.
(() => {
  const CC = window.CC || { lang: 'fr', products: [], i18n: {} };
  const T = () => CC.i18n || {};
  const isRu = () => CC.lang === 'ru';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const euro = (n) => (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';
  const byId = (id) => (CC.products || []).find((p) => p.id === id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waUrl = (msg) => `https://wa.me/${CC.whatsapp}?text=${encodeURIComponent(msg)}`;
  const fmt = (str, vars) => String(str || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

  const setLangCookie = (code) => {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `cc_lang=${code}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  };

  // Largeur réelle de la fenêtre (sans barre de défilement) pour l'échelle desktop.
  const setVw = () => document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth + 'px');
  setVw();
  addEventListener('resize', setVw, { passive: true });

  // En-tête : ombre légère dès qu'on a défilé (sans lecture de layout synchrone pendant le scroll).
  let hdrStuck = null;
  const onScroll = () => {
    const hdr = document.querySelector('[data-hdr]');
    if (!hdr) return;
    const threshold = window.innerWidth < 960 ? 4 : 34;
    const stuck = window.scrollY > threshold;
    if (stuck !== hdrStuck) {
      hdrStuck = stuck;
      hdr.classList.toggle('is-stuck', stuck);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Toast (retour visuel fluide) ----------
  let toastT;
  function showToast(text, actionLabel, onAction) {
    const toastEl = $('[data-toast]');
    if (!toastEl) return;
    clearTimeout(toastT);
    toastEl.innerHTML = `<span>${esc(text)}</span>${actionLabel ? `<button type="button" data-toast-act>${esc(actionLabel)}</button>` : ''}`;
    if (actionLabel && onAction) toastEl.querySelector('[data-toast-act]').addEventListener('click', () => { hideToast(); onAction(); }, { once: true });
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-on'));
    toastT = setTimeout(hideToast, 2800);
  }
  function hideToast() {
    const toastEl = $('[data-toast]');
    if (!toastEl) return;
    toastEl.classList.remove('is-on');
    setTimeout(() => { if (!toastEl.classList.contains('is-on')) toastEl.hidden = true; }, 280);
  }

  // ---------- Apparition douce au défilement (uniquement au premier chargement) ----------
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const targets = [...new Set([
      ...$$('[data-reveal]'),
      ...$$('.sec > .sh, .split, .values li'),
    ])];
    const vh = window.innerHeight;
    const toWatch = [];
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top > vh * 0.94) {
        el.setAttribute('data-reveal', '');
        toWatch.push(el);
      } else {
        el.classList.add('is-in');
      }
    });
    if (toWatch.length) {
      document.documentElement.classList.add('js-anim');
      const revIo = new IntersectionObserver((ents) => {
        ents.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            revIo.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      toWatch.forEach((el) => revIo.observe(el));
    }
  }

  // ---------- Panier (stocké dans le navigateur) ----------
  const KEY = 'cc-cart-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  let cart = load().filter((i) => byId(i.id));
  const save = (pop = false) => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} render(pop); };
  const count = () => cart.reduce((s, i) => s + i.qty, 0);
  const total = () => cart.reduce((s, i) => s + (byId(i.id)?.price || 0) * i.qty, 0);

  function add(id, qty = 1) {
    const p = byId(id); if (!p) return null;
    const it = cart.find((i) => i.id === id);
    if (it) it.qty = Math.min(50, it.qty + qty); else cart.push({ id, qty });
    save(true);
    return p;
  }
  function setQty(id, qty) {
    cart = cart.map((i) => (i.id === id ? { ...i, qty } : i)).filter((i) => i.qty > 0);
    save(true);
  }

  const svg = (d) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${d}</svg>`;
  function plural(n) {
    if (isRu()) {
      const m10 = n % 10, m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return `${n} позиция`;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} позиции`;
      return `${n} позиций`;
    }
    return `${n} article${n > 1 ? 's' : ''}`;
  }

  function render(pop = false) {
    const tr = T();
    const n = count(), sum = euro(total());
    $$('[data-cart-count]').forEach((b) => {
      b.textContent = n;
      b.hidden = n === 0;
      if (pop && n > 0) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
    });
    $$('[data-cart-label]').forEach((l) => { l.textContent = n ? `${tr.cartLabel || 'Panier'} (${sum})` : l.dataset.empty; });
    $$('[data-buy-id]').forEach((el) => {
      const q = cart.find((i) => i.id === el.dataset.buyId)?.qty || 0;
      el.querySelector('.add__btn').hidden = q > 0;
      el.querySelector('.add__qty').hidden = q === 0;
      el.querySelector('[data-buy-n]').textContent = q;
    });
    $$('[data-in-cart]').forEach((el) => {
      const q = cart.find((i) => i.id === el.dataset.inCart)?.qty || 0;
      el.hidden = q === 0;
      el.innerHTML = q ? `${esc(tr.inCartPre || 'Déjà')} ${q} ${esc(tr.inCartMid || 'dans votre panier')} — <button type="button" data-open-cart>${esc(tr.viewCart || 'Voir le panier')}</button>` : '';
    });
    const bar = $('[data-cartbar]');
    if (bar) {
      bar.classList.toggle('is-show', n > 0);
      bar.setAttribute('aria-hidden', n === 0 ? 'true' : 'false');
      document.body.classList.toggle('has-cart', n > 0);
      $('[data-cart-items]', bar).textContent = plural(n);
      $('[data-cart-sum]', bar).textContent = sum;
    }
    const list = $('[data-cart-list]'); if (!list) return;
    list.innerHTML = cart.map((i) => {
      const p = byId(i.id);
      if (!p) return '';
      return `<li class="cart-item"><img src="${esc(p.image)}" alt=""><div><h3>${esc(p.name)}</h3><p>${i.qty > 1 ? `${i.qty} × ${euro(p.price)} = ` : ''}${euro(p.price * i.qty)}</p></div>
        <div class="qty"><button type="button" data-qty="${esc(i.id)}" data-d="-1" aria-label="${esc(tr.removeOne || 'Retirer un')}">${svg('<path d="M6.5 12h11"/>')}</button><span>${i.qty}</span><button type="button" data-qty="${esc(i.id)}" data-d="1" aria-label="${esc(tr.addOne || 'Ajouter un')}">${svg('<path d="M12 6.5v11M6.5 12h11"/>')}</button></div></li>`;
    }).join('');
    const empty = cart.length === 0;
    const doneEl = $('[data-cart-done]');
    const doneVisible = doneEl && !doneEl.hidden;
    if (!doneVisible) {
      const emptyEl = $('[data-cart-empty]');
      const formEl = $('[data-order-form]');
      if (emptyEl) emptyEl.hidden = !empty;
      if (formEl) formEl.hidden = empty;
    }
    const totalEl = $('[data-cart-total]');
    if (totalEl) totalEl.textContent = sum;
  }

  // ---------- Ouvert / fermé, à l'heure de Paris ----------
  const pad = (n) => String(n).padStart(2, '0');
  const toMin = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const hhmm = (m) => `${Math.floor(m / 60)}${T().timeSep || 'h'}${pad(m % 60)}`;
  const getOpenDays = () => (CC.openDays && CC.openDays.length ? CC.openDays : [1, 2, 3, 4, 5, 6]);
  const addDaysIso = (iso, delta) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + delta, 12, 0)).toISOString().slice(0, 10);
  };
  const isoDayOfWeek = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12, 0)).getUTCDay();
  };
  const fmtDate = (iso) => (iso ? new Date(iso + 'T12:00').toLocaleDateString(T().locale || 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '');
  function nextOpenIso(fromIso) {
    const days = getOpenDays();
    for (let i = 0; i < 14; i++) {
      const iso = addDaysIso(fromIso, i);
      if (days.includes(isoDayOfWeek(iso))) return iso;
    }
    return fromIso;
  }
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
    const tr = T();
    const days = tr.days || ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    const openDays = getOpenDays();
    const from = toMin(CC.openFrom || '09:00'), to = toMin(CC.openTo || '18:30');
    const { day, min } = parisNow();
    if (openDays.includes(day) && min >= from && min < to) return { open: true, text: `${tr.openUntil || 'Ouvert jusqu’à'} ${hhmm(to)}` };
    if (openDays.includes(day) && min < from) return { open: false, text: `${tr.closedAt || 'Fermé, ouvre à'} ${hhmm(from)}` };
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (openDays.includes(d)) return { open: false, text: `${tr.closedDay || 'Fermé, ouvre'} ${i === 1 ? (tr.tomorrow || 'demain') : days[d]} ${tr.closedAtWord || 'à'} ${hhmm(from)}` };
    }
    return { open: false, text: tr.closed || 'Fermé' };
  }
  function paintStatus() {
    const st = openStatus();
    $$('[data-open-status]').forEach((el) => { el.textContent = st.text; el.classList.toggle('is-open', st.open); el.classList.toggle('is-closed', !st.open); });
  }

  // ---------- Fiche produit : quantité ----------
  function setStep(out, n) {
    n = Math.max(1, Math.min(20, n));
    out.textContent = n;
    const [minus, plus] = out.parentElement.querySelectorAll('[data-step]');
    minus.disabled = n <= 1; plus.disabled = n >= 20;
  }

  // ---------- Tiroirs, modales & piège de focus ----------
  let lastFocus = null;
  let activeLayer = null;
  const focusables = (el) => [...el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]):not(.hp), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')]
    .filter((n) => !n.hidden && n.offsetParent !== null);

  function openLayer(el) {
    if (!el) return;
    lastFocus = document.activeElement;
    activeLayer = el;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    setTimeout(() => (focusables(el)[0] || el).focus(), 60);
  }
  function closeLayer(el) {
    if (!el || el.hidden) return;
    el.classList.remove('is-open');
    if (activeLayer === el) activeLayer = null;
    document.body.style.overflow = '';
    setTimeout(() => { if (!el.classList.contains('is-open')) el.hidden = true; }, 340);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function openCart() {
    closeLayer($('[data-mmenu]'));
    const doneEl = $('[data-cart-done]');
    if (doneEl) doneEl.hidden = true;
    render();
    openLayer($('[data-drawer]'));
  }

  // ---------- Validation formulaires ----------
  const isValidPhone = (v) => /^[+()\d\s.-]{6,25}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 9;
  function checkRequired(f) {
    const tr = T();
    f.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    for (const el of f.querySelectorAll('input:not([type=hidden]):not(.hp), select, textarea')) {
      const val = el.value.trim();
      const bad = (m) => { el.setAttribute('aria-invalid', 'true'); el.focus(); return m; };
      if (el.required && !val) {
        if (el.name === 'pickupTime') return bad(tr.errChooseTime || 'Choisissez un jour ouvert et un créneau horaire disponible.');
        return bad(tr.errRequired || 'Merci de remplir tous les champs obligatoires.');
      }
      if (!val) continue;
      if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return bad(tr.errEmail || 'Adresse e-mail invalide.');
      if (el.type === 'tel' && !isValidPhone(val)) return bad(tr.errPhone || 'Numéro de téléphone invalide ou incomplet.');
    }
    return '';
  }

  // ---------- Commande rapide de gâteau (1 écran, 3 formats standards, personnalisation facultative) ----------
  let lastCakeId = '';
  function rebuildVariants(cakeForm, modelEl) {
    const tr = T();
    const block = $('[data-variant-block]', cakeForm);
    const list = $('[data-variant-list]', cakeForm);
    if (!block || !list || !modelEl) return;
    let variants = [];
    try { variants = JSON.parse(modelEl.dataset.variants || '[]'); } catch {}
    if (!variants.length) {
      block.hidden = true;
      list.innerHTML = '';
      return;
    }
    block.hidden = false;
    const defLabel = tr.cakeDefaultVariant || 'Recette standard (recommandée)';
    const all = [defLabel, ...variants];
    list.innerHTML = all.map((v, i) => `<label class="chip-opt">
      <input type="radio" name="variant" value="${esc(i === 0 ? '' : v)}"${i === 0 ? ' checked' : ''}>
      <span>${esc(v)}</span>
    </label>`).join('');
  }

  function readCakeState(cakeForm) {
    const modelEl = cakeForm.querySelector('input[name="cake"]:checked');
    const sizeEl = cakeForm.querySelector('input[name="servings"]:checked');
    const variantEl = cakeForm.querySelector('input[name="variant"]:checked');
    const minDays = Math.max(Number(modelEl?.dataset.minDays) || 3, Number(sizeEl?.dataset.minDays) || 3);
    const options = $$('input[name="options"]:checked', cakeForm).map((el) => el.value);
    return {
      modelEl,
      id: modelEl?.dataset.id || '',
      cake: modelEl?.value || '',
      note: modelEl?.dataset.note || '',
      thumb: modelEl?.dataset.thumb || '',
      servings: sizeEl?.value || '',
      minDays,
      variant: (variantEl?.value || '').trim(),
      options,
      inscription: (cakeForm.inscription?.value || '').trim(),
      eventDate: $('[data-cake-date]', cakeForm)?.value || '',
      eventSlot: cakeForm.eventSlot?.value || '',
      request: (cakeForm.request?.value || '').trim(),
      name: (cakeForm.name?.value || '').trim(),
    };
  }

  function syncCake(autoFixDate = false) {
    const cakeSheet = $('[data-cake-sheet]');
    const cakeForm = $('[data-cake-form]');
    if (!cakeForm || !cakeSheet) return;
    const tr = T();
    const st = readCakeState(cakeForm);
    const titleEl = $('[data-sheet-title]', cakeSheet);
    const noteEl = $('[data-sheet-note]', cakeSheet);
    const thumbEl = $('[data-sheet-thumb]', cakeSheet);
    if (titleEl) titleEl.textContent = st.cake;
    if (noteEl) {
      noteEl.textContent = st.id === 'custom'
        ? st.note
        : st.note ? `${tr.cakeStandardTag || 'Recette standard :'} ${st.note}` : '';
    }
    if (thumbEl && st.thumb) thumbEl.src = st.thumb;

    if (st.id !== lastCakeId) {
      lastCakeId = st.id;
      rebuildVariants(cakeForm, st.modelEl);
    }

    const cakeDateIn = $('[data-cake-date]', cakeForm);
    if (cakeDateIn) {
      const now = parisNow();
      const minIso = nextOpenIso(addDaysIso(now.iso, st.minDays));
      cakeDateIn.min = minIso;
      cakeDateIn.max = addDaysIso(now.iso, 180);
      if (autoFixDate || !cakeDateIn.value || cakeDateIn.value < minIso) cakeDateIn.value = minIso;
    }

    const inscrIn = $('[data-cake-inscription]', cakeForm);
    const inscrCount = $('[data-inscr-count]', cakeForm);
    if (inscrIn && inscrCount) inscrCount.textContent = fmt(tr.cakeInscrCount || '({n}/40)', { n: inscrIn.value.length });
  }

  function openCakeConfigurator(modelOrCustom, openCustomPanel = false) {
    const cakeSheet = $('[data-cake-sheet]');
    const cakeForm = $('[data-cake-form]');
    if (!cakeSheet || !cakeForm) return;
    const isCustom = modelOrCustom === 'custom';
    const picker = $('[data-model-picker]', cakeForm);
    const optional = $('[data-cake-optional]', cakeForm);
    const radios = $$('input[name="cake"]', cakeForm);

    if (isCustom) {
      const customRadio = radios.find((r) => r.dataset.id === 'custom') || radios[radios.length - 1];
      if (customRadio) customRadio.checked = true;
      if (picker) picker.hidden = false;
    } else if (modelOrCustom) {
      const q = String(modelOrCustom).trim().toLowerCase();
      const match = radios.find((r) => (r.dataset.id || '').toLowerCase() === q)
        || radios.find((r) => r.value.toLowerCase() === q)
        || radios.find((r) => r.value.toLowerCase().includes(q) || q.includes((r.dataset.id || '___').toLowerCase()))
        || radios[0];
      if (match) match.checked = true;
      if (picker) picker.hidden = true;
    }
    if (optional) optional.open = !!(isCustom || openCustomPanel);
    const formMsg = cakeForm.querySelector('[data-form-msg]');
    if (formMsg) formMsg.textContent = '';
    const formDone = cakeForm.querySelector('[data-form-done]');
    if (formDone) formDone.hidden = true;
    lastCakeId = '';
    syncCake(true);
    const body = $('.sheet__body', cakeSheet);
    if (body) body.scrollTop = 0;
    openLayer(cakeSheet);
  }

  // ---------- Galerie interactive (lightbox) ----------
  let lbIndex = 0;
  let lbTrigger = null;
  function showShot(i) {
    const lb = $('[data-lightbox-view]');
    const shots = $$('[data-lightbox]');
    if (!lb || !shots.length) return;
    const tr = T();
    lbIndex = (i + shots.length) % shots.length;
    const btn = shots[lbIndex];
    const im = btn.querySelector('img');
    const d = btn.dataset;
    lb.querySelector('img').src = d.full || im.currentSrc || im.src;
    lb.querySelector('img').alt = d.caption || im.alt;
    $('[data-lightbox-count]', lb).textContent = `${lbIndex + 1} / ${shots.length}`;
    $('[data-lb-title]', lb).textContent = d.caption || im.alt;
    const priceEl = $('[data-lb-price]', lb);
    priceEl.hidden = !d.price;
    priceEl.textContent = d.price || '';
    const noteEl = $('[data-lb-note]', lb);
    noteEl.hidden = !d.note;
    noteEl.textContent = d.note || '';
    const acts = $('[data-lb-actions]', lb);
    const parts = [];
    if (d.prodId) {
      parts.push(`<button type="button" class="btn btn--light" data-add="${esc(d.prodId)}" data-lb-add>${esc(tr.addToCartLb || '+ Ajouter au panier')}</button>`);
    }
    if (d.href && d.cta) {
      parts.push(`<a class="btn ${d.prodId ? 'btn--ghost' : 'btn--light'}" href="${esc(d.href)}">${esc(d.cta)} →</a>`);
    }
    acts.innerHTML = parts.join('');
  }
  function closeLightbox() {
    const lb = $('[data-lightbox-view]');
    if (lb && !lb.hidden) {
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(() => { if (!lb.classList.contains('is-open')) lb.hidden = true; }, 260);
      if (lbTrigger && typeof lbTrigger.focus === 'function') lbTrigger.focus();
      lbTrigger = null;
    }
  }

  // ---------- Initialisation / ré-initialisation des blocs dynamiques ----------
  let menuCleanup = null;
  function bindDynamicUi(isInitial = false) {
    const tr = T();
    $$('[data-stepper-val]').forEach((o) => setStep(o, 1));
    $$('.mmenu__links a').forEach((a) => a.addEventListener('click', () => closeLayer($('[data-mmenu]'))));

    // Sélecteur rapide 3 tailles sur /gateaux/:slug
    const quickCake = $('[data-quick-cake]');
    if (quickCake) {
      const waBtn = $('[data-qsize-wa]', quickCake);
      const btns = $$('[data-qsize-btn]', quickCake);
      btns.forEach((btn) => btn.addEventListener('click', () => {
        btns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (waBtn && btn.dataset.waHref) waBtn.href = btn.dataset.waHref;
      }));
    }

    // Créneaux de retrait panier
    const dateIn = $('[data-pickup-date]');
    const timeIn = $('[data-pickup-time]');
    function defaultPickupIso() {
      const now = parisNow();
      const lateToday = now.min + 45 > toMin(CC.openTo || '18:30') - 15;
      return nextOpenIso(lateToday ? addDaysIso(now.iso, 1) : now.iso);
    }
    function fillTimes() {
      if (!timeIn) return;
      const tCur = T();
      const from = toMin(CC.openFrom || '09:00'), to = toMin(CC.openTo || '18:30');
      const now = parisNow();
      const selIso = dateIn.value || now.iso;
      const today = selIso === now.iso;
      const min = today ? now.min + 45 : 0;
      const closed = !getOpenDays().includes(isoDayOfWeek(selIso));
      const opts = [];
      for (let m = Math.ceil(from / 15) * 15; m <= to - 15; m += 15) if (m >= min) opts.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
      timeIn.innerHTML = closed
        ? `<option value="">${esc(tCur.closedDayOpt || 'Fermé ce jour-là')}</option>`
        : opts.length
          ? opts.map((o) => `<option value="${o}">${o}</option>`).join('')
          : `<option value="">${esc(tCur.noSlotTodayOpt || 'Plus de créneau aujourd’hui')}</option>`;
    }
    if (dateIn) {
      const now = parisNow();
      dateIn.min = now.iso;
      dateIn.max = addDaysIso(now.iso, 60);
      dateIn.value = defaultPickupIso();
      dateIn.addEventListener('change', fillTimes);
      fillTimes();
    }

    // Panier : commande directe sur WhatsApp
    const orderForm = $('[data-order-form]');
    if (orderForm) {
      const msgEl = orderForm.querySelector('[data-form-msg]');
      orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const tCur = T();
        msgEl.textContent = '';
        if (!cart.length) { msgEl.textContent = tCur.errEmptyCart || 'Votre panier est vide.'; return; }
        const err = checkRequired(orderForm);
        if (err) { msgEl.textContent = err; return; }
        const lines = cart.map((i) => `• ${i.qty} × ${byId(i.id).name} (${euro(byId(i.id).price)})`);
        const d = fmtDate(orderForm.pickupDate.value);
        const tVal = orderForm.pickupTime.value;
        const sum = euro(total());
        const msg = [
          fmt(tCur.waCartIntro || 'Bonjour {site} ! Je souhaite passer une commande :', { site: CC.siteName || 'Chat Caféiné' }),
          ...lines,
          `${tCur.waTotal || 'Total'} : ${sum}`,
          d ? `${tCur.waPickup || 'Retrait'} : ${d}${tVal ? ` ${tCur.waAt || 'à'} ${tVal}` : ''}` : '',
          orderForm.name.value.trim() ? `${tCur.waName || 'Nom'} : ${orderForm.name.value.trim()}` : '',
          orderForm.note.value.trim() ? `${tCur.waNote || 'Remarque'} : ${orderForm.note.value.trim()}` : '',
        ].filter(Boolean).join('\n');
        const link = waUrl(msg);
        window.open(link, '_blank', 'noopener');
        cart = []; save();
        orderForm.reset();
        if (dateIn) { dateIn.value = defaultPickupIso(); fillTimes(); }
        orderForm.hidden = true;
        $('[data-cart-empty]').hidden = true;
        $('[data-cart-done]').hidden = false;
        $('[data-cart-wa-again]').href = link;
        $('[data-cart-done-text]').textContent = `${tCur.cartDonePrefix || 'Total :'} ${sum}${d ? `. ${tCur.cartDonePickup || 'Retrait prévu le'} ${d}${tVal ? ` ${tCur.waAt || 'à'} ${tVal}` : ''}` : ''}. ${tCur.cartDoneTail || ''}`;
      });
    }

    // Commande rapide de gâteaux
    const cakeForm = $('[data-cake-form]');
    const cakeSheet = $('[data-cake-sheet]');
    if (cakeForm && cakeSheet) {
      const msgEl = cakeForm.querySelector('[data-form-msg]');
      cakeForm.addEventListener('change', (e) => {
        if (e.target && e.target.name === 'cake') {
          const picker = $('[data-model-picker]', cakeForm);
          if (picker && e.target.dataset.id !== 'custom') picker.hidden = true;
        }
        syncCake(false);
      });
      cakeForm.addEventListener('input', () => syncCake(false));
      cakeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const tCur = T();
        msgEl.textContent = '';
        const cakeDateIn = $('[data-cake-date]', cakeForm);
        const st = readCakeState(cakeForm);
        if (!st.eventDate) { msgEl.textContent = tCur.cakeErrDate || 'Choisissez la date souhaitée pour le retrait.'; cakeDateIn?.focus(); return; }
        const minIso = nextOpenIso(addDaysIso(parisNow().iso, st.minDays));
        if (st.eventDate < minIso) {
          msgEl.textContent = fmt(tCur.cakeErrMinDays || 'Pour ce format, merci de prévoir au moins {d} jours (à partir du {date}).', { d: st.minDays, date: fmtDate(minIso) });
          cakeDateIn?.focus(); return;
        }
        if (!getOpenDays().includes(isoDayOfWeek(st.eventDate))) {
          msgEl.textContent = tCur.cakeErrSunday || 'Le café est fermé le dimanche. Choisissez un jour du lundi au samedi.';
          cakeDateIn?.focus(); return;
        }
        const lines = [
          fmt(tCur.cakeWaIntro || 'Bonjour {site} ! Je souhaite commander un gâteau :', { site: CC.siteName || 'Chat Caféiné' }),
          `• ${tCur.cakeWaModel || 'Gâteau'} : ${st.cake}`,
          `• ${tCur.cakeWaSize || 'Format'} : ${st.servings}`,
          `• ${tCur.cakeWaRecipe || 'Recette'} : ${st.variant || (tCur.cakeWaStandard || 'Standard (recette du chef)')}`,
          st.options.length ? `• ${tCur.cakeWaPrefs || 'Préférences'} : ${st.options.join(', ')}` : '',
          st.inscription ? `• ${tCur.cakeWaInscr || 'Inscription'} : « ${st.inscription} »` : '',
          `• ${tCur.cakeWaPickup || 'Retrait souhaité'} : ${fmtDate(st.eventDate)}${st.eventSlot ? ' (' + st.eventSlot + ')' : ''}`,
          st.request ? `• ${tCur.cakeWaNote || 'Précisions'} : ${st.request}` : '',
          st.name ? `• ${tCur.cakeWaName || 'Nom'} : ${st.name}` : '',
        ].filter(Boolean);
        window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
        cakeForm.querySelector('[data-form-done]').hidden = false;
      });
      lastCakeId = '';
      syncCake(true);
      if (isInitial) {
        const sp = new URLSearchParams(location.search);
        const wantCustom = sp.get('custom') === '1';
        if (sp.get('model')) openCakeConfigurator(sp.get('model'), wantCustom);
        else if (wantCustom) openCakeConfigurator('custom', true);
      }
    }

    // Contact : envoi sur WhatsApp
    const contactForm = $('[data-contact-form]');
    if (contactForm) {
      const msgEl = contactForm.querySelector('[data-form-msg]');
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const tCur = T();
        msgEl.textContent = '';
        const err = checkRequired(contactForm);
        if (err) { msgEl.textContent = err; return; }
        const lines = [
          fmt(tCur.contactWaHello || 'Bonjour {site} !', { site: CC.siteName || 'Chat Caféiné' }),
          `${tCur.waName || 'Nom'} : ${contactForm.name.value.trim()}`,
          `${tCur.contactWaEmail || 'E-mail'} : ${contactForm.email.value.trim()}`,
          contactForm.phone.value.trim() ? `${tCur.contactWaPhone || 'Téléphone'} : ${contactForm.phone.value.trim()}` : '',
          `\n${contactForm.message.value.trim()}`,
        ].filter(Boolean);
        window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
        contactForm.reset();
        contactForm.querySelector('[data-form-done]').hidden = false;
      });
    }

    // Menu : rubrique visible marquée dans la barre (sans scroll horizontal concurrent pendant le défilement tactile)
    if (menuCleanup) { menuCleanup(); menuCleanup = null; }
    const catLinks = $$('[data-cats] a');
    const catSections = $$('[data-cat-section]');
    if (catLinks.length && catSections.length) {
      let lockUntil = 0;
      let activeId = '';
      let centerTimer = null;
      let rafPending = false;

      const centerPill = (id, instant = false) => {
        const on = catLinks.find((a) => a.hash === '#' + id);
        const wrap = on && on.parentElement;
        if (!on || !wrap || wrap.scrollWidth <= wrap.clientWidth + 2) return;
        const left = on.offsetLeft;
        const right = left + on.offsetWidth;
        const viewL = wrap.scrollLeft;
        const viewR = viewL + wrap.clientWidth;
        if (left >= viewL + 12 && right <= viewR - 12) return;
        const targetLeft = Math.max(0, left - (wrap.clientWidth - on.offsetWidth) / 2);
        wrap.scrollTo({ left: targetLeft, behavior: instant ? 'auto' : 'smooth' });
      };

      const mark = (id, fromClick = false) => {
        if (!id || id === activeId) return;
        activeId = id;
        catLinks.forEach((a) => a.classList.toggle('is-active', a.hash === '#' + id));
        clearTimeout(centerTimer);
        if (fromClick) {
          centerPill(id, false);
        } else {
          centerTimer = setTimeout(() => centerPill(id, false), 160);
        }
      };

      const syncActiveCat = () => {
        rafPending = false;
        if (performance.now() < lockUntil) return;
        const offset = (window.innerWidth < 960 ? 140 : 170);
        let cur = catSections[0].id;
        for (const sec of catSections) {
          if (sec.getBoundingClientRect().top <= offset) cur = sec.id;
          else break;
        }
        mark(cur, false);
      };

      const onMenuScroll = () => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(syncActiveCat);
      };

      catLinks.forEach((a) => a.addEventListener('click', () => {
        const id = a.hash.slice(1);
        if (!id) return;
        lockUntil = performance.now() + 750;
        mark(id, true);
      }));

      window.addEventListener('scroll', onMenuScroll, { passive: true });
      menuCleanup = () => {
        window.removeEventListener('scroll', onMenuScroll);
        clearTimeout(centerTimer);
      };
      syncActiveCat();

      if (isInitial) {
        const catParam = new URLSearchParams(location.search).get('cat');
        if (catParam) {
          const target = document.getElementById(catParam);
          if (target) { lockUntil = performance.now() + 900; mark(catParam, true); target.scrollIntoView({ behavior: 'smooth' }); }
        }
      }
    }

    // Galerie lightbox
    const lb = $('[data-lightbox-view]');
    const shots = $$('[data-lightbox]');
    if (lb && shots.length) {
      shots.forEach((b, i) => b.addEventListener('click', () => {
        lbTrigger = b;
        showShot(i);
        lb.hidden = false;
        requestAnimationFrame(() => lb.classList.add('is-open'));
        document.body.style.overflow = 'hidden';
        lb.querySelector('[data-lightbox-close]').focus();
      }));
      lb.querySelector('[data-lightbox-close]').addEventListener('click', closeLightbox);
      lb.querySelector('[data-lightbox-prev]').addEventListener('click', () => showShot(lbIndex - 1));
      lb.querySelector('[data-lightbox-next]').addEventListener('click', () => showShot(lbIndex + 1));
      lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
      let touchX = 0;
      lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 45) showShot(lbIndex + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }
  }

  // ---------- Changement de langue instantané en place (zéro flash, zéro saut, chat intact) ----------
  let langBusy = false;
  async function switchLanguage(targetLang) {
    if (langBusy || targetLang === CC.lang) return;
    langBusy = true;
    $$('.lang-sw').forEach((el) => el.classList.add('is-loading'));
    setLangCookie(targetLang);

    try {
      const sample = targetLang === 'ru' ? 'Я' : 'A';
      const fontReady = document.fonts
        ? Promise.allSettled([
            document.fonts.load('500 20px "Golos Text"', sample),
            document.fonts.load('700 32px "Vollkorn"', sample),
            document.fonts.load('italic 500 18px "Vollkorn"', sample),
          ])
        : Promise.resolve();
      const [resp] = await Promise.all([
        fetch(location.pathname + location.search, { credentials: 'same-origin', cache: 'no-store' }),
        fontReady,
      ]);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const htmlText = await resp.text();
      const doc = new DOMParser().parseFromString(htmlText, 'text/html');

      // Récupère le nouveau window.CC JSON
      let nextCC = null;
      for (const sc of doc.querySelectorAll('script:not([src])')) {
        const m = /window\.CC=(\{[\s\S]*\})/.exec(sc.textContent || '');
        if (m) { try { nextCC = JSON.parse(m[1]); } catch {} break; }
      }
      if (!nextCC) throw new Error('missing CC');

      const savedY = window.scrollY;
      // Réutilise les nœuds <img> déjà décodés dans le DOM pour éviter tout clignotement photo !
      const existingImgs = new Map();
      $$('main img').forEach((im) => {
        const key = im.getAttribute('src');
        if (key && im.complete) {
          if (!existingImgs.has(key)) existingImgs.set(key, []);
          existingImgs.get(key).push(im);
        }
      });

      const newMain = doc.querySelector('main#main');
      if (newMain) {
        // Marque immédiatement tous les blocs visibles pour éviter de rejouer l'animation [data-reveal]
        newMain.querySelectorAll('[data-reveal], .sec > .sh, .split, .values li').forEach((el) => {
          el.classList.add('is-in');
        });
        // Réinjecte les <img> déjà chargées à l'identique (zéro flicker GPU)
        newMain.querySelectorAll('img').forEach((im) => {
          const key = im.getAttribute('src');
          const list = key && existingImgs.get(key);
          const cached = list && list.length ? list.shift() : null;
          if (cached && cached.parentNode) {
            cached.alt = im.alt || '';
            cached.className = im.className || '';
            im.replaceWith(cached);
          }
        });
      }

      // Swap synchrone en une seule frame (le chat <div class="cc-cat-root"> reste intact !)
      Object.assign(CC, nextCC);
      document.documentElement.lang = targetLang;
      document.title = doc.title;

      const swap = (sel) => {
        const cur = document.querySelector(sel);
        const nxt = doc.querySelector(sel);
        if (cur && nxt) cur.replaceWith(document.adoptNode(nxt));
      };
      swap('.topbar');
      const curLogo = document.querySelector('.hdr__logo');
      const nxtLogo = doc.querySelector('.hdr__logo');
      if (curLogo && nxtLogo) curLogo.setAttribute('aria-label', nxtLogo.getAttribute('aria-label') || '');
      swap('.hdr__nav');
      swap('.hdr__actions');
      if (newMain) {
        const curMain = document.querySelector('main#main');
        if (curMain) curMain.replaceWith(document.adoptNode(newMain));
      }
      swap('footer.ftr');
      swap('[data-drawer]');
      swap('[data-mmenu]');
      swap('[data-cartbar]');

      // Ferme les éventuels tiroirs ouverts & restaure exactement la position de scroll
      activeLayer = null;
      document.body.style.overflow = '';
      bindDynamicUi(false);
      render();
      paintStatus();
      window.scrollTo(0, savedY);
      window.dispatchEvent(new CustomEvent('cc:lang', { detail: { lang: targetLang } }));
    } catch {
      location.reload();
    } finally {
      langBusy = false;
      $$('.lang-sw').forEach((el) => el.classList.remove('is-loading'));
    }
  }

  // Fallback détection appareil (si aucun cookie explicite)
  if (!CC.explicitLang && !/(?:^|;\s*)cc_lang=/.test(document.cookie)) {
    try {
      const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
        .map((l) => String(l || '').toLowerCase().split('-')[0]);
      const pref = langs.find((l) => l === 'ru' || l === 'fr') || 'fr';
      if (pref !== CC.lang && !sessionStorage.getItem('cc-lang-auto')) {
        sessionStorage.setItem('cc-lang-auto', '1');
        switchLanguage(pref);
      }
    } catch {}
  }

  // ---------- Délégation globale des clics et clavier ----------
  document.addEventListener('click', (e) => {
    const langLink = e.target.closest('[data-set-lang]');
    if (langLink) {
      e.preventDefault();
      switchLanguage(langLink.dataset.setLang);
      return;
    }
    const t = e.target.closest('[data-add],[data-step],[data-open-cart],[data-close-cart],[data-commander],[data-open-menu],[data-close-menu],[data-qty],[data-open-cake-cfg],[data-close-cake-sheet],[data-toggle-model-picker]');
    if (!t) return;
    const tr = T();
    if (t.matches('[data-add]')) {
      const out = t.closest('[data-buy]')?.querySelector('[data-stepper-val]');
      e.preventDefault();
      const prod = add(t.dataset.add, out ? Number(out.textContent) || 1 : 1);
      if (out) setStep(out, 1);
      t.classList.add('is-added');
      if (t.classList.contains('buy__add')) {
        if (!t.dataset.origLabel) t.dataset.origLabel = t.textContent;
        t.textContent = tr.addedBtn || 'Ajouté au panier ✓';
        clearTimeout(t._addedT);
        t._addedT = setTimeout(() => { t.classList.remove('is-added'); t.textContent = t.dataset.origLabel; }, 1200);
      } else {
        setTimeout(() => t.classList.remove('is-added'), 900);
      }
      if (t.classList.contains('add__btn')) t.parentElement.querySelector('.add__qty [data-d="1"]').focus();
      if (prod && t.hasAttribute('data-lb-add')) showToast(`${prod.name} ${tr.addedToast || 'ajouté au panier'}`, tr.viewCart || 'Voir le panier', () => { closeLightbox(); openCart(); });
    } else if (t.matches('[data-step]')) {
      const out = t.closest('[data-stepper]').querySelector('[data-stepper-val]');
      setStep(out, Number(out.textContent) + Number(t.dataset.step));
    } else if (t.matches('[data-open-cart]')) { e.preventDefault(); openCart(); }
    else if (t.matches('[data-close-cart]')) { closeLayer($('[data-drawer]')); }
    else if (t.matches('[data-commander]')) {
      if (count() > 0) { e.preventDefault(); openCart(); }
      else if (t.tagName === 'BUTTON') location.href = '/menu';
    } else if (t.matches('[data-open-menu]')) { openLayer($('[data-mmenu]')); t.setAttribute('aria-expanded', 'true'); }
    else if (t.matches('[data-close-menu]')) { closeLayer($('[data-mmenu]')); $$('[data-open-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false')); }
    else if (t.matches('[data-qty]')) {
      const it = cart.find((i) => i.id === t.dataset.qty);
      if (it) setQty(it.id, it.qty + Number(t.dataset.d));
      const box = t.closest('[data-buy-id]');
      if (box && box.querySelector('.add__qty').hidden) box.querySelector('.add__btn').focus();
    } else if (t.matches('[data-open-cake-cfg]')) {
      e.preventDefault();
      openCakeConfigurator(t.dataset.openCakeCfg, t.dataset.openCakeCfg === 'custom');
    } else if (t.matches('[data-close-cake-sheet]')) {
      closeLayer($('[data-cake-sheet]'));
    } else if (t.matches('[data-toggle-model-picker]')) {
      const picker = $('[data-model-picker]', $('[data-cake-sheet]'));
      if (picker) picker.hidden = !picker.hidden;
    }
  });

  document.addEventListener('keydown', (e) => {
    const lb = $('[data-lightbox-view]');
    if (e.key === 'Escape') { closeLayer($('[data-drawer]')); closeLayer($('[data-mmenu]')); closeLayer($('[data-cake-sheet]')); closeLightbox(); return; }
    if (lb && !lb.hidden) {
      if (e.key === 'ArrowLeft') { showShot(lbIndex - 1); return; }
      if (e.key === 'ArrowRight') { showShot(lbIndex + 1); return; }
    }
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

  bindDynamicUi(true);
  render();
  paintStatus();
  setInterval(paintStatus, 60000);
})();

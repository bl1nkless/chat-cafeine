// Chat Caféiné — interactions du site (FR/RU) : panier WhatsApp, commande rapide de gâteaux (3 tailles + options facultatives), galerie interactive, animations douces.
(() => {
  const CC = window.CC || { lang: 'fr', products: [], i18n: {} };
  const T = CC.i18n || {};
  const isRu = CC.lang === 'ru';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const euro = (n) => (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';
  const byId = (id) => CC.products.find((p) => p.id === id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waUrl = (msg) => `https://wa.me/${CC.whatsapp}?text=${encodeURIComponent(msg)}`;
  const fmt = (str, vars) => String(str || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

  // ---------- Détection langue de l'appareil (fallback si aucun cookie explicite) ----------
  const setLangCookie = (code) => {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `cc_lang=${code}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  };
  if (!CC.explicitLang && !/(?:^|;\s*)cc_lang=/.test(document.cookie)) {
    try {
      const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
        .map((l) => String(l || '').toLowerCase().split('-')[0]);
      const pref = langs.find((l) => l === 'ru' || l === 'fr') || 'fr';
      if (pref !== CC.lang && !sessionStorage.getItem('cc-lang-auto')) {
        sessionStorage.setItem('cc-lang-auto', '1');
        setLangCookie(pref);
        location.reload();
        return;
      }
    } catch {}
  }

  // Largeur réelle de la fenêtre (sans barre de défilement) pour l'échelle desktop.
  const setVw = () => document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth + 'px');
  setVw();
  addEventListener('resize', setVw, { passive: true });

  // En-tête collant : ombre légère dès qu'on a défilé.
  const hdr = document.querySelector('[data-hdr]');
  const onScroll = () => hdr && hdr.classList.toggle('is-stuck', hdr.getBoundingClientRect().top <= 0 && scrollY > 4);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Toast (retour visuel fluide) ----------
  const toastEl = $('[data-toast]');
  let toastT;
  function showToast(text, actionLabel, onAction) {
    if (!toastEl) return;
    clearTimeout(toastT);
    toastEl.innerHTML = `<span>${esc(text)}</span>${actionLabel ? `<button type="button" data-toast-act>${esc(actionLabel)}</button>` : ''}`;
    if (actionLabel && onAction) toastEl.querySelector('[data-toast-act]').addEventListener('click', () => { hideToast(); onAction(); }, { once: true });
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-on'));
    toastT = setTimeout(hideToast, 2800);
  }
  function hideToast() {
    if (!toastEl) return;
    toastEl.classList.remove('is-on');
    setTimeout(() => { if (!toastEl.classList.contains('is-on')) toastEl.hidden = true; }, 280);
  }

  // ---------- Apparition douce au défilement ----------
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
    if (isRu) {
      const m10 = n % 10, m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return `${n} позиция`;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} позиции`;
      return `${n} позиций`;
    }
    return `${n} article${n > 1 ? 's' : ''}`;
  }

  function render(pop = false) {
    const n = count(), sum = euro(total());
    $$('[data-cart-count]').forEach((b) => {
      b.textContent = n;
      b.hidden = n === 0;
      if (pop && n > 0) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
    });
    $$('[data-cart-label]').forEach((l) => { l.textContent = n ? `${T.cartLabel || 'Panier'} · ${sum}` : l.dataset.empty; });
    $$('[data-buy-id]').forEach((el) => {
      const q = cart.find((i) => i.id === el.dataset.buyId)?.qty || 0;
      el.querySelector('.add__btn').hidden = q > 0;
      el.querySelector('.add__qty').hidden = q === 0;
      el.querySelector('[data-buy-n]').textContent = q;
    });
    $$('[data-in-cart]').forEach((el) => {
      const q = cart.find((i) => i.id === el.dataset.inCart)?.qty || 0;
      el.hidden = q === 0;
      el.innerHTML = q ? `${esc(T.inCartPre || 'Déjà')} ${q} ${esc(T.inCartMid || 'dans votre panier')} · <button type="button" data-open-cart>${esc(T.viewCart || 'Voir le panier')}</button>` : '';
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
      return `<li class="cart-item"><img src="${esc(p.image)}" alt=""><div><h3>${esc(p.name)}</h3><p>${i.qty > 1 ? `${i.qty} × ${euro(p.price)} = ` : ''}${euro(p.price * i.qty)}</p></div>
        <div class="qty"><button type="button" data-qty="${esc(i.id)}" data-d="-1" aria-label="${esc(T.removeOne || 'Retirer un')}">${svg('<path d="M6.5 12h11"/>')}</button><span>${i.qty}</span><button type="button" data-qty="${esc(i.id)}" data-d="1" aria-label="${esc(T.addOne || 'Ajouter un')}">${svg('<path d="M12 6.5v11M6.5 12h11"/>')}</button></div></li>`;
    }).join('');
    const empty = cart.length === 0;
    const doneVisible = !$('[data-cart-done]').hidden;
    if (!doneVisible) {
      $('[data-cart-empty]').hidden = !empty;
      $('[data-order-form]').hidden = empty;
    }
    $('[data-cart-total]').textContent = sum;
  }

  // ---------- Ouvert / fermé, à l'heure de Paris ----------
  const DAYS = T.days || ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const pad = (n) => String(n).padStart(2, '0');
  const toMin = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const hhmm = (m) => `${Math.floor(m / 60)}${T.timeSep || 'h'}${pad(m % 60)}`;
  const openDays = CC.openDays && CC.openDays.length ? CC.openDays : [1, 2, 3, 4, 5, 6];
  const addDaysIso = (iso, delta) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + delta, 12, 0)).toISOString().slice(0, 10);
  };
  const isoDayOfWeek = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12, 0)).getUTCDay();
  };
  const fmtDate = (iso) => (iso ? new Date(iso + 'T12:00').toLocaleDateString(T.locale || 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '');
  function nextOpenIso(fromIso) {
    for (let i = 0; i < 14; i++) {
      const iso = addDaysIso(fromIso, i);
      if (openDays.includes(isoDayOfWeek(iso))) return iso;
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
    const from = toMin(CC.openFrom || '09:00'), to = toMin(CC.openTo || '18:30');
    const { day, min } = parisNow();
    if (openDays.includes(day) && min >= from && min < to) return { open: true, text: `${T.openUntil || 'Ouvert · jusqu’à'} ${hhmm(to)}` };
    if (openDays.includes(day) && min < from) return { open: false, text: `${T.closedAt || 'Fermé · ouvre à'} ${hhmm(from)}` };
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (openDays.includes(d)) return { open: false, text: `${T.closedDay || 'Fermé · ouvre'} ${i === 1 ? (T.tomorrow || 'demain') : DAYS[d]} ${T.closedAtWord || 'à'} ${hhmm(from)}` };
    }
    return { open: false, text: T.closed || 'Fermé' };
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
  $$('[data-stepper-val]').forEach((o) => setStep(o, 1));

  // ---------- Fiche gâteau (/gateaux/:slug) : sélecteur rapide 3 tailles ----------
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

  // ---------- Tiroirs, modales & piège de focus ----------
  let lastFocus = null;
  let activeLayer = null;
  const focusables = (el) => [...el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]):not(.hp), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')]
    .filter((n) => !n.hidden && n.offsetParent !== null);

  function openLayer(el) {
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
  const drawer = $('[data-drawer]');
  const mmenu = $('[data-mmenu]');
  const cakeSheet = $('[data-cake-sheet]');

  function openCart() {
    closeLayer(mmenu);
    $('[data-cart-done]').hidden = true;
    render();
    openLayer(drawer);
  }

  document.addEventListener('click', (e) => {
    const langLink = e.target.closest('[data-set-lang]');
    if (langLink) {
      e.preventDefault();
      const targetLang = langLink.dataset.setLang;
      if (targetLang === CC.lang) return;
      setLangCookie(targetLang);
      location.reload();
      return;
    }
    const t = e.target.closest('[data-add],[data-step],[data-open-cart],[data-close-cart],[data-commander],[data-open-menu],[data-close-menu],[data-qty],[data-open-cake-cfg],[data-close-cake-sheet],[data-toggle-model-picker]');
    if (!t) return;
    if (t.matches('[data-add]')) {
      const out = t.closest('[data-buy]')?.querySelector('[data-stepper-val]');
      e.preventDefault();
      const prod = add(t.dataset.add, out ? Number(out.textContent) || 1 : 1);
      if (out) setStep(out, 1);
      t.classList.add('is-added');
      if (t.classList.contains('buy__add')) {
        if (!t.dataset.origLabel) t.dataset.origLabel = t.textContent;
        t.textContent = T.addedBtn || 'Ajouté au panier ✓';
        clearTimeout(t._addedT);
        t._addedT = setTimeout(() => { t.classList.remove('is-added'); t.textContent = t.dataset.origLabel; }, 1200);
      } else {
        setTimeout(() => t.classList.remove('is-added'), 900);
      }
      if (t.classList.contains('add__btn')) t.parentElement.querySelector('.add__qty [data-d="1"]').focus();
      if (prod && t.hasAttribute('data-lb-add')) showToast(`${prod.name} ${T.addedToast || 'ajouté au panier'}`, T.viewCart || 'Voir le panier', () => { closeLightbox(); openCart(); });
    } else if (t.matches('[data-step]')) {
      const out = t.closest('[data-stepper]').querySelector('[data-stepper-val]');
      setStep(out, Number(out.textContent) + Number(t.dataset.step));
    } else if (t.matches('[data-open-cart]')) { e.preventDefault(); openCart(); }
    else if (t.matches('[data-close-cart]')) { closeLayer(drawer); }
    else if (t.matches('[data-commander]')) {
      if (count() > 0) { e.preventDefault(); openCart(); }
      else if (t.tagName === 'BUTTON') location.href = '/menu';
    } else if (t.matches('[data-open-menu]')) { openLayer(mmenu); t.setAttribute('aria-expanded', 'true'); }
    else if (t.matches('[data-close-menu]')) { closeLayer(mmenu); $$('[data-open-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false')); }
    else if (t.matches('[data-qty]')) {
      const it = cart.find((i) => i.id === t.dataset.qty);
      if (it) setQty(it.id, it.qty + Number(t.dataset.d));
      const box = t.closest('[data-buy-id]');
      if (box && box.querySelector('.add__qty').hidden) box.querySelector('.add__btn').focus();
    } else if (t.matches('[data-open-cake-cfg]')) {
      e.preventDefault();
      openCakeConfigurator(t.dataset.openCakeCfg, t.dataset.openCakeCfg === 'custom');
    } else if (t.matches('[data-close-cake-sheet]')) {
      closeLayer(cakeSheet);
    } else if (t.matches('[data-toggle-model-picker]')) {
      const picker = $('[data-model-picker]', cakeSheet);
      if (picker) picker.hidden = !picker.hidden;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeLayer(drawer); closeLayer(mmenu); closeLayer(cakeSheet); closeLightbox(); return; }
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

  // ---------- Créneaux de retrait (panier — heure de Paris) ----------
  const dateIn = $('[data-pickup-date]');
  const timeIn = $('[data-pickup-time]');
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
    timeIn.innerHTML = closed
      ? `<option value="">${esc(T.closedDayOpt || 'Fermé ce jour-là')}</option>`
      : opts.length
        ? opts.map((o) => `<option value="${o}">${o}</option>`).join('')
        : `<option value="">${esc(T.noSlotTodayOpt || 'Plus de créneau aujourd’hui')}</option>`;
  }
  if (dateIn) {
    const now = parisNow();
    dateIn.min = now.iso;
    dateIn.max = addDaysIso(now.iso, 60);
    dateIn.value = defaultPickupIso();
    dateIn.addEventListener('change', fillTimes);
    fillTimes();
  }

  // ---------- Validation formulaires ----------
  const isValidPhone = (v) => /^[+()\d\s.-]{6,25}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 9;
  function checkRequired(f) {
    f.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    for (const el of f.querySelectorAll('input:not([type=hidden]):not(.hp), select, textarea')) {
      const val = el.value.trim();
      const bad = (m) => { el.setAttribute('aria-invalid', 'true'); el.focus(); return m; };
      if (el.required && !val) {
        if (el.name === 'pickupTime') return bad(T.errChooseTime || 'Choisissez un jour ouvert et un créneau horaire disponible.');
        return bad(T.errRequired || 'Merci de remplir tous les champs obligatoires.');
      }
      if (!val) continue;
      if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return bad(T.errEmail || 'Adresse e-mail invalide.');
      if (el.type === 'tel' && !isValidPhone(val)) return bad(T.errPhone || 'Numéro de téléphone invalide ou incomplet.');
    }
    return '';
  }

  // ---------- Panier : commande directe sur WhatsApp ----------
  const orderForm = $('[data-order-form]');
  if (orderForm) {
    const msgEl = orderForm.querySelector('[data-form-msg]');
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      msgEl.textContent = '';
      if (!cart.length) { msgEl.textContent = T.errEmptyCart || 'Votre panier est vide.'; return; }
      const err = checkRequired(orderForm);
      if (err) { msgEl.textContent = err; return; }
      const lines = cart.map((i) => `• ${i.qty} × ${byId(i.id).name} (${euro(byId(i.id).price)})`);
      const d = fmtDate(orderForm.pickupDate.value);
      const tVal = orderForm.pickupTime.value;
      const sum = euro(total());
      const msg = [
        fmt(T.waCartIntro || 'Bonjour {site} ! Je souhaite passer une commande :', { site: CC.siteName || 'Chat Caféiné' }),
        ...lines,
        `${T.waTotal || 'Total'} : ${sum}`,
        d ? `${T.waPickup || 'Retrait'} : ${d}${tVal ? ` ${T.waAt || 'à'} ${tVal}` : ''}` : '',
        orderForm.name.value.trim() ? `${T.waName || 'Nom'} : ${orderForm.name.value.trim()}` : '',
        orderForm.note.value.trim() ? `${T.waNote || 'Remarque'} : ${orderForm.note.value.trim()}` : '',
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
      $('[data-cart-done-text]').textContent = `${T.cartDonePrefix || 'Total :'} ${sum}${d ? ` · ${T.cartDonePickup || 'Retrait prévu le'} ${d}${tVal ? ` ${T.waAt || 'à'} ${tVal}` : ''}` : ''}. ${T.cartDoneTail || ''}`;
    });
  }

  // ---------- Commande rapide de gâteau (1 écran, 3 formats standards, personnalisation facultative) ----------
  const cakeForm = $('[data-cake-form]');
  let lastCakeId = '';

  function rebuildVariants(modelEl) {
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
    const defLabel = T.cakeDefaultVariant || 'Recette standard (recommandée)';
    const all = [defLabel, ...variants];
    list.innerHTML = all.map((v, i) => `<label class="chip-opt">
      <input type="radio" name="variant" value="${esc(i === 0 ? '' : v)}"${i === 0 ? ' checked' : ''}>
      <span>${esc(v)}</span>
    </label>`).join('');
  }

  function openCakeConfigurator(modelOrCustom, openCustomPanel = false) {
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
      // On a déjà choisi son gâteau : on masque le mur des 11 bases !
      if (picker) picker.hidden = true;
    }
    if (optional) optional.open = !!(isCustom || openCustomPanel);
    cakeForm.querySelector('[data-form-msg]').textContent = '';
    cakeForm.querySelector('[data-form-done]').hidden = true;
    lastCakeId = '';
    syncCake(true);
    const body = $('.sheet__body', cakeSheet);
    if (body) body.scrollTop = 0;
    openLayer(cakeSheet);
  }

  function readCakeState() {
    const modelEl = cakeForm.querySelector('input[name="cake"]:checked');
    const sizeEl = cakeForm.querySelector('input[name="servings"]:checked');
    const variantEl = cakeForm.querySelector('input[name="variant"]:checked');
    const minDays = Math.max(Number(modelEl?.dataset.minDays) || 3, Number(sizeEl?.dataset.minDays) || 3);
    const options = $$('input[name="options"]:checked', cakeForm).map((el) => el.value);
    const variant = (variantEl?.value || '').trim();
    const inscription = (cakeForm.inscription?.value || '').trim();
    const eventDate = $('[data-cake-date]', cakeForm)?.value || '';
    const eventSlot = cakeForm.eventSlot?.value || '';
    const request = (cakeForm.request?.value || '').trim();
    const name = (cakeForm.name?.value || '').trim();
    return {
      modelEl,
      id: modelEl?.dataset.id || '',
      cake: modelEl?.value || '',
      note: modelEl?.dataset.note || '',
      thumb: modelEl?.dataset.thumb || '',
      servings: sizeEl?.value || '',
      minDays,
      variant,
      options,
      inscription,
      eventDate,
      eventSlot,
      request,
      name,
    };
  }

  function syncCake(autoFixDate = false) {
    if (!cakeForm) return;
    const st = readCakeState();
    const titleEl = $('[data-sheet-title]', cakeSheet);
    const noteEl = $('[data-sheet-note]', cakeSheet);
    const thumbEl = $('[data-sheet-thumb]', cakeSheet);
    if (titleEl) titleEl.textContent = st.cake;
    if (noteEl) {
      noteEl.textContent = st.id === 'custom'
        ? st.note
        : st.note ? `${T.cakeStandardTag || 'Recette standard :'} ${st.note}` : '';
    }
    if (thumbEl && st.thumb) thumbEl.src = st.thumb;

    if (st.id !== lastCakeId) {
      lastCakeId = st.id;
      rebuildVariants(st.modelEl);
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
    if (inscrIn && inscrCount) inscrCount.textContent = fmt(T.cakeInscrCount || '({n}/40)', { n: inscrIn.value.length });
  }

  if (cakeForm && cakeSheet) {
    const msgEl = cakeForm.querySelector('[data-form-msg]');
    cakeForm.addEventListener('change', (e) => {
      if (e.target && e.target.name === 'cake') {
        // Une fois le nouveau modèle choisi depuis le picker, on referme le picker si ce n'est pas "sur mesure"
        const picker = $('[data-model-picker]', cakeForm);
        if (picker && e.target.dataset.id !== 'custom') picker.hidden = true;
      }
      syncCake(false);
    });
    cakeForm.addEventListener('input', () => syncCake(false));

    cakeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      msgEl.textContent = '';
      const cakeDateIn = $('[data-cake-date]', cakeForm);
      const st = readCakeState();
      if (!st.eventDate) { msgEl.textContent = T.cakeErrDate || 'Choisissez la date souhaitée pour le retrait.'; cakeDateIn?.focus(); return; }
      const minIso = nextOpenIso(addDaysIso(parisNow().iso, st.minDays));
      if (st.eventDate < minIso) {
        msgEl.textContent = fmt(T.cakeErrMinDays || 'Pour ce format, merci de prévoir au moins {d} jours (à partir du {date}).', { d: st.minDays, date: fmtDate(minIso) });
        cakeDateIn?.focus(); return;
      }
      if (!openDays.includes(isoDayOfWeek(st.eventDate))) {
        msgEl.textContent = T.cakeErrSunday || 'Le café est fermé le dimanche. Choisissez un jour du lundi au samedi.';
        cakeDateIn?.focus(); return;
      }
      const lines = [
        fmt(T.cakeWaIntro || 'Bonjour {site} ! Je souhaite commander un gâteau :', { site: CC.siteName || 'Chat Caféiné' }),
        `• ${T.cakeWaModel || 'Gâteau'} : ${st.cake}`,
        `• ${T.cakeWaSize || 'Format'} : ${st.servings}`,
        `• ${T.cakeWaRecipe || 'Recette'} : ${st.variant || (T.cakeWaStandard || 'Standard (recette du chef)')}`,
        st.options.length ? `• ${T.cakeWaPrefs || 'Préférences'} : ${st.options.join(', ')}` : '',
        st.inscription ? `• ${T.cakeWaInscr || 'Inscription'} : « ${st.inscription} »` : '',
        `• ${T.cakeWaPickup || 'Retrait souhaité'} : ${fmtDate(st.eventDate)}${st.eventSlot ? ' (' + st.eventSlot + ')' : ''}`,
        st.request ? `• ${T.cakeWaNote || 'Précisions'} : ${st.request}` : '',
        st.name ? `• ${T.cakeWaName || 'Nom'} : ${st.name}` : '',
      ].filter(Boolean);
      window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
      cakeForm.querySelector('[data-form-done]').hidden = false;
    });

    syncCake(true);
    // Ouverture automatique depuis /galerie, /gateaux/:slug ou /menu (?model=... ou ?custom=1).
    const sp = new URLSearchParams(location.search);
    const wantCustom = sp.get('custom') === '1';
    if (sp.get('model')) openCakeConfigurator(sp.get('model'), wantCustom);
    else if (wantCustom) openCakeConfigurator('custom', true);
  }

  // ---------- Contact : envoi sur WhatsApp ----------
  const contactForm = $('[data-contact-form]');
  if (contactForm) {
    const msgEl = contactForm.querySelector('[data-form-msg]');
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      msgEl.textContent = '';
      const err = checkRequired(contactForm);
      if (err) { msgEl.textContent = err; return; }
      const lines = [
        fmt(T.contactWaHello || 'Bonjour {site} !', { site: CC.siteName || 'Chat Caféiné' }),
        `${T.waName || 'Nom'} : ${contactForm.name.value.trim()}`,
        `${T.contactWaEmail || 'E-mail'} : ${contactForm.email.value.trim()}`,
        contactForm.phone.value.trim() ? `${T.contactWaPhone || 'Téléphone'} : ${contactForm.phone.value.trim()}` : '',
        `\n${contactForm.message.value.trim()}`,
      ].filter(Boolean);
      window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
      contactForm.reset();
      contactForm.querySelector('[data-form-done]').hidden = false;
    });
  }

  // ---------- Menu : rubrique visible marquée dans la barre ----------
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
    const catParam = new URLSearchParams(location.search).get('cat');
    if (catParam) {
      const target = document.getElementById(catParam);
      if (target) { lockUntil = performance.now() + 900; mark(catParam); target.scrollIntoView({ behavior: 'smooth' }); }
    }
  }

  // ---------- Galerie interactive (shoppable + swipe tactile) ----------
  const lb = $('[data-lightbox-view]');
  const shots = $$('[data-lightbox]');
  let lbIndex = 0;
  let lbTrigger = null;
  function showShot(i) {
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
      parts.push(`<button type="button" class="btn btn--light" data-add="${esc(d.prodId)}" data-lb-add>${esc(T.addToCartLb || '+ Ajouter au panier')}</button>`);
    }
    if (d.href && d.cta) {
      parts.push(`<a class="btn ${d.prodId ? 'btn--ghost' : 'btn--light'}" href="${esc(d.href)}">${esc(d.cta)} →</a>`);
    }
    acts.innerHTML = parts.join('');
  }
  function closeLightbox() {
    if (lb && !lb.hidden) {
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(() => { if (!lb.classList.contains('is-open')) lb.hidden = true; }, 260);
      if (lbTrigger && typeof lbTrigger.focus === 'function') lbTrigger.focus();
      lbTrigger = null;
    }
  }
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

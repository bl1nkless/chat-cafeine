// Chat Caféiné — serveur du site (Node.js, sans dépendances).
// Lancement : npm start  →  http://localhost:3000
// L'admin est en réserve : désactivée par défaut, réactivable avec ADMIN=1 npm start.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const store = require('./lib/store');
const auth = require('./lib/auth');
const views = require('./lib/views');
const seo = require('./lib/seo');
const assets = require('./lib/assets');
const i18n = require('./lib/i18n');
const { HUBS } = require('./lib/hubs');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC = path.join(__dirname, 'public');
const COOKIE = 'cc_admin';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function serveCss(req, res, url) {
  const { body, hash, etag } = assets.buildCss();
  if (req.headers['if-none-match'] === etag) return send(res, 304, '', {}, req);
  const immutable = url.searchParams.get('v') === hash;
  send(res, 200, body, {
    'Content-Type': MIME['.css'],
    ETag: etag,
    'Cache-Control': immutable
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
  }, req);
}

const COMPRESSIBLE = /^text\/|application\/(json|xml|javascript|manifest\+json)|image\/svg\+xml/i;
function send(res, status, body, headers = {}, req = null) {
  const sec = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
  if (req && req.headers['x-forwarded-proto'] === 'https') {
    sec['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }
  const merged = { ...sec, ...headers };
  let payload = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ''), 'utf8');
  const ct = String(merged['Content-Type'] || '');
  const ae = req ? String(req.headers['accept-encoding'] || '') : '';
  if (status !== 304 && payload.length > 512 && COMPRESSIBLE.test(ct)) {
    merged.Vary = merged.Vary ? `${merged.Vary}, Accept-Encoding` : 'Accept-Encoding';
    if (/\bbr\b/i.test(ae)) {
      payload = zlib.brotliCompressSync(payload, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
      merged['Content-Encoding'] = 'br';
    } else if (/\bgzip\b/i.test(ae)) {
      payload = zlib.gzipSync(payload, { level: 6 });
      merged['Content-Encoding'] = 'gzip';
    }
  }
  res.writeHead(status, merged);
  if (req && req.method === 'HEAD') return res.end();
  res.end(payload);
}
function json(res, status, data, req = null) {
  send(res, status, JSON.stringify(data), {
    'Content-Type': MIME['.json'],
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  }, req);
}
function html(res, status, body, req = null, extraHeaders = {}) {
  const cache = status === 200
    ? 'private, no-cache, must-revalidate'
    : 'no-store';
  const extra = { ...(status >= 400 ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}), ...extraHeaders };
  if (status === 200) {
    const etag = '"html-' + crypto.createHash('sha1').update(String(body)).digest('hex').slice(0, 12) + '"';
    extra.ETag = etag;
    if (req && req.headers['if-none-match'] === etag) return send(res, 304, '', { ETag: etag, 'Cache-Control': cache, Vary: 'Accept-Language, Cookie' }, req);
  }
  send(res, status, body, {
    'Content-Type': MIME['.html'],
    'Cache-Control': cache,
    Vary: 'Accept-Language, Cookie',
    'X-Frame-Options': 'SAMEORIGIN',
    ...extra,
  }, req);
}

function safeDecode(str) {
  try { return decodeURIComponent(str); } catch { return null; }
}

function serveFile(req, res, root, rel, url = null) {
  const base = path.resolve(root);
  const file = path.resolve(base, rel.replace(/^\/+/, ''));
  if (!file.startsWith(base + path.sep)) return false;
  let stat;
  try { stat = fs.statSync(file); } catch { return false; }
  if (!stat.isFile()) return false;
  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const etag = '"' + stat.size.toString(36) + '-' + Math.floor(stat.mtimeMs).toString(36) + '"';
  if (req.headers['if-none-match'] === etag) { send(res, 304, '', {}, req); return true; }
  const isFont = /\/fonts\//.test(file);
  const isAsset = /\/(img|uploads)\//.test(file);
  const isScript = ext === '.js';
  const versioned = isScript && url && url.searchParams.get('v') && url.searchParams.get('v') === assets.fileHash('/' + rel.replace(/^\/+/, ''));
  const cache = isFont || versioned
    ? 'public, max-age=31536000, immutable'
    : isAsset
      ? 'public, max-age=604800, stale-while-revalidate=2592000'
      : isScript
        ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'
        : 'no-cache';
  const headers = { 'Content-Type': type, ETag: etag, 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' };
  if (ext === '.svg') headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'";
  if (COMPRESSIBLE.test(type) && stat.size > 512 && stat.size < 5e6) {
    send(res, 200, fs.readFileSync(file), headers, req);
    return true;
  }
  res.writeHead(200, headers);
  if (req.method === 'HEAD') { res.end(); return true; }
  fs.createReadStream(file).pipe(res);
  return true;
}

function readBody(req, limit = 1e6) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error('Fichier trop volumineux'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(Object.assign(new Error('JSON invalide'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function cookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
function isAdmin(req) { return !!auth.verify(cookies(req)[COOKIE]); }

// Limitation simple des envois de formulaires par IP.
const hits = new Map();
function rateLimited(req, key, max = 12, windowMs = 36e5) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const k = key + ':' + ip; const now = Date.now();
  if (hits.size > 1000) {
    for (const [hk, list] of hits) {
      const fresh = list.filter((t) => now - t < 36e5);
      if (fresh.length) hits.set(hk, fresh); else hits.delete(hk);
    }
  }
  const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(k, arr);
  return arr.length > max;
}

const clean = (v, max = 500) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const validPhone = (v) => /^[+()\d\s.-]{6,25}$/.test(v) && v.replace(/\D/g, '').length >= 9;
const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const euro = (n) => n.toFixed(2).replace('.', ',') + ' €';

const toMin = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
function parisNowParts() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { iso: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
function validatePickup(dateStr, timeStr, s = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return 'Choisissez un jour de retrait valide.';
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return 'Choisissez un créneau horaire disponible.';
  const [y, mo, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d, 12, 0));
  if (Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== dateStr) return 'Date de retrait invalide.';
  const now = parisNowParts();
  if (dateStr < now.iso) return 'La date de retrait ne peut pas être dans le passé.';
  const maxDt = new Date(Date.now() + 62 * 864e5);
  if (dt.getTime() > maxDt.getTime()) return 'Merci de choisir une date dans les 60 prochains jours.';
  const openDays = Array.isArray(s.openDays) && s.openDays.length ? s.openDays : [1, 2, 3, 4, 5, 6];
  if (!openDays.includes(dt.getUTCDay())) return 'Le café est fermé ce jour-là. Choisissez un autre jour.';
  const tMin = toMin(timeStr);
  const from = toMin(s.openFrom || '09:00'), to = toMin(s.openTo || '18:30');
  if (tMin < from || tMin > to - 15) return 'Ce créneau est en dehors des horaires d’ouverture.';
  if (dateStr === now.iso && tMin < now.min + 30) return 'Ce créneau est trop proche. Choisissez une heure ultérieure.';
  return '';
}

function validateCakeDate(dateStr, minDays = 3, s = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return 'Choisissez une date de retrait valide.';
  const [y, mo, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d, 12, 0));
  if (Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== dateStr) return 'Date de retrait invalide.';
  const now = parisNowParts();
  const [ny, nmo, nd] = now.iso.split('-').map(Number);
  const minDt = new Date(Date.UTC(ny, nmo - 1, nd + Math.max(1, Math.min(14, Number(minDays) || 3)), 12, 0));
  if (dt.getTime() < minDt.getTime()) return `Merci de prévoir au moins ${minDays} jours de préparation pour ce gâteau.`;
  const maxDt = new Date(Date.now() + 185 * 864e5);
  if (dt.getTime() > maxDt.getTime()) return 'Merci de choisir une date dans les 6 prochains mois.';
  const openDays = Array.isArray(s.openDays) && s.openDays.length ? s.openDays : [1, 2, 3, 4, 5, 6];
  if (!openDays.includes(dt.getUTCDay())) return 'Le café est fermé ce jour-là. Choisissez un jour du lundi au samedi.';
  return '';
}

// ---------- API publique ----------
async function apiPublic(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/catalog') {
    const c = store.getContent();
    return json(res, 200, c.products.filter((p) => p.visible !== false).map((p) => ({ id: p.id, name: p.name, price: p.price, image: p.image })));
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Méthode non autorisée' });
  const body = await readBody(req, 64e3);
  if (body.website) return json(res, 200, { ok: true }); // pot de miel anti-spam

  if (url.pathname === '/api/orders') {
    if (rateLimited(req, 'order')) return json(res, 429, { error: 'Trop de commandes envoyées. Réessayez plus tard ou écrivez-nous sur WhatsApp.' });
    const c = store.getContent();
    const name = clean(body.name, 80), phone = clean(body.phone, 30);
    if (!name) return json(res, 400, { error: 'Indiquez votre nom.' });
    if (!validPhone(phone)) return json(res, 400, { error: 'Indiquez un numéro de téléphone valide.' });
    const pickupDate = clean(body.pickupDate, 20), pickupTime = clean(body.pickupTime, 10);
    const pickupErr = validatePickup(pickupDate, pickupTime, c.settings);
    if (pickupErr) return json(res, 400, { error: pickupErr });
    const items = [];
    for (const it of Array.isArray(body.items) ? body.items.slice(0, 50) : []) {
      const prod = c.products.find((p) => p.id === it.id && p.visible !== false);
      const qty = Math.max(1, Math.min(50, parseInt(it.qty, 10) || 1));
      if (prod) items.push({ id: prod.id, name: prod.name, price: prod.price, qty });
    }
    if (!items.length) return json(res, 400, { error: 'Votre panier est vide.' });
    const total = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
    const order = store.add('orders', {
      name, phone, items, total,
      pickupDate, pickupTime, note: clean(body.note, 600),
    });
    return json(res, 200, { ok: true, number: order.number, total, pickupDate, pickupTime });
  }

  if (url.pathname === '/api/cakes') {
    if (rateLimited(req, 'cake')) return json(res, 429, { error: 'Trop de demandes envoyées. Réessayez plus tard.' });
    const c = store.getContent();
    const name = clean(body.name, 80), phone = clean(body.phone, 30), request = clean(body.request, 2000);
    const cake = clean(body.cake, 100);
    const servings = clean(body.servings, 40);
    const flavor = clean(body.flavor, 80);
    const inscription = clean(body.inscription, 50);
    const eventDate = clean(body.eventDate, 20);
    const eventSlot = clean(body.eventSlot, 60);
    const estimate = clean(body.estimate, 60);
    const options = Array.isArray(body.options) ? body.options.slice(0, 10).map((x) => clean(x, 60)).filter(Boolean) : [];
    const allergies = Array.isArray(body.allergies) ? body.allergies.slice(0, 10).map((x) => clean(x, 60)).filter(Boolean) : [];
    if (!name) return json(res, 400, { error: 'Indiquez votre nom.' });
    if (!validPhone(phone)) return json(res, 400, { error: 'Indiquez un numéro de téléphone valide.' });
    const cfgItem = (c.cakes?.items || []).find((x) => String(x.title || '').replace(/\s*\n\s*/g, ' ') === cake);
    const cfgSize = (c.cakes?.sizes || []).find((x) => x.label === servings);
    const reqMinDays = Math.max(Number(cfgItem?.minDays) || 3, Number(cfgSize?.minDays) || 3);
    if (eventDate) {
      const dateErr = validateCakeDate(eventDate, reqMinDays, c.settings);
      if (dateErr) return json(res, 400, { error: dateErr });
    } else if (!servings && request.length < 3) {
      return json(res, 400, { error: 'Décrivez votre demande.' });
    }
    const rec = store.add('cakes', {
      name, phone, cake, servings, flavor, options, allergies, inscription, eventDate, eventSlot, estimate, request,
    });
    return json(res, 200, { ok: true, number: rec.number });
  }

  if (url.pathname === '/api/messages') {
    if (rateLimited(req, 'msg')) return json(res, 429, { error: 'Trop de messages envoyés. Réessayez plus tard.' });
    const name = clean(body.name, 80), phone = clean(body.phone, 30), email = clean(body.email, 120), message = clean(body.message, 4000);
    if (!name) return json(res, 400, { error: 'Indiquez votre nom.' });
    if (!validEmail(email)) return json(res, 400, { error: 'Indiquez une adresse e-mail valide.' });
    if (phone && !validPhone(phone)) return json(res, 400, { error: 'Le numéro de téléphone n’est pas valide.' });
    if (message.length < 3) return json(res, 400, { error: 'Écrivez votre message.' });
    store.add('messages', { name, phone, email, message });
    return json(res, 200, { ok: true });
  }
  return json(res, 404, { error: 'Introuvable' });
}

// ---------- API admin ----------
async function apiAdmin(req, res, url) {
  const p = url.pathname.replace('/api/admin', '');
  if (p === '/login' && req.method === 'POST') {
    if (rateLimited(req, 'login', 10, 9e5)) return json(res, 429, { error: 'Слишком много попыток. Подождите 15 минут.' });
    const body = await readBody(req);
    if (!auth.checkPassword(body.password || '')) return json(res, 401, { error: 'Неверный пароль' });
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `${COOKIE}=${auth.createSession()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${auth.SESSION_DAYS * 86400}${secure}`);
    return json(res, 200, { ok: true });
  }
  if (p === '/logout') {
    res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
    return json(res, 200, { ok: true });
  }
  if (!isAdmin(req)) return json(res, 401, { error: 'Нужно войти' });
  // Protection CSRF : les requêtes qui modifient doivent venir de la même origine.
  if (req.method !== 'GET') {
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) return json(res, 403, { error: 'Origine refusée' });
  }

  if (p === '/me') {
    const counts = {};
    for (const b of store.INBOXES) counts[b] = store.list(b).filter((r) => r.status === 'new').length;
    return json(res, 200, { ok: true, defaultPassword: !!auth.getAuth().isDefault, counts });
  }
  if (p === '/content' && req.method === 'GET') return json(res, 200, store.getContent());
  if (p === '/content' && req.method === 'PUT') {
    const body = await readBody(req, 5e6);
    if (!body || typeof body !== 'object' || !body.settings || !Array.isArray(body.products)) return json(res, 400, { error: 'Неверные данные' });
    store.setContent(body);
    return json(res, 200, { ok: true });
  }
  if (p === '/reset' && req.method === 'POST') return json(res, 200, store.resetContent());
  if (p === '/upload' && req.method === 'POST') {
    const body = await readBody(req, 25e6);
    const m = /^data:image\/(webp|jpeg|png|gif|avif);base64,(.+)$/.exec(body.data || '');
    if (!m) return json(res, 400, { error: 'Поддерживаются только изображения (JPG, PNG, WebP, GIF)' });
    const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
    const base = clean(body.name, 60).toLowerCase().normalize('NFD').replace(/[^\w.-]+/g, '-').replace(/\.[a-z0-9]+$/, '').replace(/^-+|-+$/g, '') || 'image';
    const fname = `${base}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(store.UPLOADS, fname), Buffer.from(m[2], 'base64'));
    return json(res, 200, { ok: true, url: '/uploads/' + fname });
  }
  if (p === '/password' && req.method === 'POST') {
    const body = await readBody(req);
    if (!auth.checkPassword(body.current || '')) return json(res, 400, { error: 'Текущий пароль неверный' });
    if (String(body.next || '').length < 6) return json(res, 400, { error: 'Новый пароль — минимум 6 символов' });
    auth.setPassword(body.next);
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `${COOKIE}=${auth.createSession()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${auth.SESSION_DAYS * 86400}${secure}`);
    return json(res, 200, { ok: true });
  }
  const m = /^\/inbox\/(orders|cakes|messages)(?:\/([\w-]+))?$/.exec(p);
  if (m) {
    const [, box, id] = m;
    if (!id && req.method === 'GET') return json(res, 200, store.list(box));
    if (id && req.method === 'PATCH') {
      const body = await readBody(req);
      const allowed = {};
      if (['new', 'confirmed', 'ready', 'done', 'cancelled'].includes(body.status)) allowed.status = body.status;
      if (typeof body.adminNote === 'string') allowed.adminNote = clean(body.adminNote, 1000);
      const rec = store.update(box, id, allowed);
      return rec ? json(res, 200, rec) : json(res, 404, { error: 'Не найдено' });
    }
    if (id && req.method === 'DELETE') return json(res, 200, { ok: store.remove(box, id) });
  }
  return json(res, 404, { error: 'Не найдено' });
}

// ---------- SEO : robots.txt, sitemap.xml, llms.txt & manifest.webmanifest ----------
function robotsTxt(req, res, url) {
  const origin = seo.siteOrigin(url);
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
  send(res, 200, body, { 'Content-Type': MIME['.txt'], 'Cache-Control': 'public, max-age=3600, s-maxage=86400' }, req);
}
function sitemapXml(req, res, url) {
  const c = store.getContent();
  const origin = seo.siteOrigin(url);
  send(res, 200, seo.buildSitemapXml(c, origin), {
    'Content-Type': MIME['.xml'],
    'Cache-Control': 'public, max-age=3600, s-maxage=86400',
  }, req);
}
function llmsTxt(req, res, url) {
  const c = store.getContent();
  const origin = seo.siteOrigin(url);
  send(res, 200, seo.buildLlmsTxt(c, origin), {
    'Content-Type': MIME['.md'],
    'Cache-Control': 'public, max-age=3600, s-maxage=86400',
  }, req);
}
function llmsFullTxt(req, res, url) {
  const c = store.getContent();
  const origin = seo.siteOrigin(url);
  send(res, 200, seo.buildLlmsFullTxt(c, origin), {
    'Content-Type': MIME['.md'],
    'Cache-Control': 'public, max-age=3600, s-maxage=86400',
  }, req);
}
function manifestWeb(req, res) {
  const c = store.getContent();
  send(res, 200, JSON.stringify(seo.buildManifest(c)), {
    'Content-Type': MIME['.webmanifest'],
    'Cache-Control': 'public, max-age=86400, s-maxage=604800',
  }, req);
}

// ---------- Pages ----------
function page(req, res, url) {
  const det = i18n.detectLang(req, url);
  // Si ?lang=fr|ru est passé : pose le cookie 1 an et redirige proprement sans polluer l'URL.
  if (det.fromQuery) {
    const cleanUrl = new URL(url.toString());
    cleanUrl.searchParams.delete('lang');
    const target = cleanUrl.pathname + (cleanUrl.search || '');
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    return send(res, 302, '', {
      Location: target || '/',
      'Set-Cookie': `${i18n.LANG_COOKIE}=${det.lang}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`,
      'Cache-Control': 'no-store',
    }, req);
  }
  const lang = det.lang;
  const ctx = { url, lang, explicitLang: det.explicit };
  const c = i18n.localizeContent(store.getContent(), lang);
  const decoded = safeDecode(url.pathname);
  if (decoded === null) return html(res, 400, views.render('notfound', c, ctx), req);
  // Redirection 301 canonique : retire le slash final (/menu/ -> /menu) et normalise en minuscules.
  const normalized = (decoded.length > 1 ? decoded.replace(/\/+$/, '') : decoded).toLowerCase();
  if (decoded !== normalized && decoded !== '/') {
    return send(res, 301, '', { Location: encodeURI(normalized) + (url.search || ''), 'Cache-Control': 'public, max-age=86400' }, req);
  }
  const p = normalized || '/';
  const routes = {
    '/': 'home', '/menu': 'menu', '/a-propos': 'about', '/gateaux': 'cakes',
    '/contact': 'contact', '/galerie': 'gallery',
    '/mentions-legales': 'mentions', '/confidentialite': 'privacy', '/cgv': 'cgv',
  };
  if (routes[p]) return html(res, 200, views.render(routes[p], c, ctx), req);
  // 4 pages piliers SEO locales Chartres
  const hubSlug = p.slice(1);
  if (HUBS[hubSlug]) return html(res, 200, views.render('hub', c, { ...ctx, slug: hubSlug }), req);
  // 10 fiches dédiées aux gâteaux sur commande (/gateaux/:slug)
  const cakeMatch = /^\/gateaux\/([\w-]+)$/.exec(p);
  if (cakeMatch) {
    const cakeItem = (c.cakes?.items || []).find((x) => x.id === cakeMatch[1]);
    if (cakeItem) return html(res, 200, views.render('cake', c, { ...ctx, cake: cakeItem }), req);
  }
  const prod = /^\/produit\/([\w-]+)$/.exec(p);
  if (prod) {
    const item = c.products.find((x) => x.id === prod[1] && x.visible !== false);
    if (item) return html(res, 200, views.render('product', c, { ...ctx, product: item }), req);
  }
  return html(res, 404, views.render('notfound', c, ctx), req);
}

const handler = async (req, res) => {
  const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  const url = new URL(req.url, `${proto}://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/admin')) return store.ADMIN ? await apiAdmin(req, res, url) : json(res, 404, { error: 'Introuvable' }, req);
    if (url.pathname.startsWith('/api/')) return await apiPublic(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Méthode non autorisée' }, req);
    if (url.pathname === '/robots.txt') return robotsTxt(req, res, url);
    if (url.pathname === '/sitemap.xml') return sitemapXml(req, res, url);
    if (url.pathname === '/llms.txt') return llmsTxt(req, res, url);
    if (url.pathname === '/llms-full.txt') return llmsFullTxt(req, res, url);
    if (url.pathname === '/manifest.webmanifest') return manifestWeb(req, res);
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
      if (!store.ADMIN) return page(req, res, url);
      return serveFile(req, res, PUBLIC, 'admin/index.html', url) || send(res, 404, 'Not found', {}, req);
    }
    if (url.pathname === '/css/site.css') return serveCss(req, res, url);
    if (url.pathname.startsWith('/uploads/')) {
      const rel = safeDecode(url.pathname.slice(9));
      if (rel && serveFile(req, res, store.UPLOADS, rel, url)) return;
      return send(res, 404, 'Not found', {}, req);
    }
    if (/\.\w+$/.test(url.pathname)) {
      const rel = safeDecode(url.pathname);
      if (rel && serveFile(req, res, PUBLIC, rel, url)) return;
      return send(res, 404, 'Not found', {}, req);
    }
    return page(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, e.status || 500, { error: e.status ? e.message : 'Erreur serveur' }, req);
  }
};

const server = http.createServer(handler);

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`\n  ☕ Chat Caféiné — http://localhost:${PORT}`);
    if (!store.ADMIN) { console.log('  ✏️  Contenu : lib/defaults.js (admin désactivée)\n'); return; }
    const a = auth.getAuth();
    console.log(`  🔐 Admin        — http://localhost:${PORT}/admin`);
    if (a.isDefault) console.log(`     Mot de passe par défaut : « ${auth.DEFAULT_PASSWORD} » (à changer dans l'admin)\n`);
  });
}

module.exports = handler;

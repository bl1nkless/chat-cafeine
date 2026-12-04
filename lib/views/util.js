// Fonctions utilitaires communes à tous les gabarits : échappement, mise en forme, images, liens.
const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, '..', '..', 'public');
const dimCache = new Map();

// Lit les dimensions intrinsèques d'une image locale (WebP / PNG / JPEG) une seule fois pour éviter tout CLS.
function imageDims(src) {
  if (!src || !String(src).startsWith('/img/')) return null;
  if (dimCache.has(src)) return dimCache.get(src);
  let dims = null;
  try {
    const file = path.join(PUBLIC_DIR, src.replace(/^\/+/, ''));
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(64);
    const bytes = fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);
    if (bytes >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && bytes >= 30) {
        const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        dims = { width: w, height: h };
      } else if (chunk === 'VP8 ' && bytes >= 30) {
        const w = buf.readUInt16LE(26) & 0x3fff;
        const h = buf.readUInt16LE(28) & 0x3fff;
        dims = { width: w, height: h };
      } else if (chunk === 'VP8L' && bytes >= 25) {
        const b = buf.readUInt32LE(21);
        const w = (b & 0x3fff) + 1;
        const h = ((b >> 14) & 0x3fff) + 1;
        dims = { width: w, height: h };
      }
    } else if (bytes >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (bytes >= 2 && buf[0] === 0xff && buf[1] === 0xd8) {
      const full = fs.readFileSync(file);
      let off = 2;
      while (off + 8 < full.length) {
        if (full[off] !== 0xff) break;
        const marker = full[off + 1];
        const len = full.readUInt16BE(off + 2);
        if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb)) {
          dims = { height: full.readUInt16BE(off + 5), width: full.readUInt16BE(off + 7) };
          break;
        }
        off += 2 + len;
      }
    }
  } catch {}
  dimCache.set(src, dims);
  return dims;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = (s) => esc(s).replace(/\n/g, '<br>');
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const paras = (s) => String(s ?? '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${md(p).replace(/\n/g, '<br>')}</p>`).join('');
const oneLine = (s) => String(s ?? '').replace(/\s*\n\s*/g, ' ');
const price = (n) => (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';
const attr = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`)).join(' ');

const wa = (s, text) => `https://wa.me/${String(s.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(text || s.whatsappMessage || '')}`;
const tel = (p) => 'tel:' + String(p || '').replace(/[^\d+]/g, '');

// Photos Unsplash : le CDN redimensionne à la volée, on propose donc plusieurs largeurs (jusqu'à la 4K)
// et le navigateur choisit selon l'écran (Retina, 4K…). Les images locales /img/… restent telles quelles.
const isPhoto = (src) => /^https:\/\/images\.unsplash\.com\//.test(String(src || ''));
const WIDTHS = [400, 640, 960, 1280, 1920, 2560, 3840];
const photo = (src, w) => (isPhoto(src) ? `${src}${src.includes('?') ? '&' : '?'}auto=format&q=80&w=${w}` : src);
const srcset = (src) => WIDTHS.map((w) => `${photo(src, w)} ${w}w`).join(', ');

// <img> paresseuse par défaut ; { eager: true } pour les visuels au-dessus de la ligne de flottaison.
// { sizes } indique la largeur affichée (par défaut : demi-écran sur ordinateur, plein écran sur mobile).
const img = (src, alt = '', cls = '', extra = {}) => {
  if (!src) return '';
  const dims = !extra.width && !extra.height ? imageDims(src) : null;
  const resp = isPhoto(src) ? { src: photo(src, 1280), srcset: srcset(src), sizes: extra.sizes || '(max-width: 959.98px) 100vw, 50vw' } : { src };
  return `<img ${attr({
    ...resp,
    width: dims ? dims.width : undefined,
    height: dims ? dims.height : undefined,
    alt,
    class: cls || undefined,
    loading: extra.eager ? 'eager' : 'lazy',
    decoding: 'async',
    ...extra,
    sizes: resp.sizes,
    eager: undefined,
  })}>`;
};

// <picture> avec variante mobile optionnelle (même point de rupture que la CSS).
const pic = (desk, mob, alt = '', cls = '', extra = {}) => {
  if (!mob || mob === desk) return img(desk, alt, cls, extra);
  return `<picture class="${esc(cls)}"><source media="(max-width: 959.98px)" srcset="${esc(mob)}">${img(desk || mob, alt, '', extra)}</picture>`;
};

module.exports = { esc, nl, md, paras, oneLine, price, attr, wa, tel, img, pic, photo, isPhoto, imageDims };

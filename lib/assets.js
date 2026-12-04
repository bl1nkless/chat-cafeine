// Assemblage & minification CSS + empreintes (cache-busting) pour CSS/JS avec cache immuable 1 an.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PUBLIC = path.join(__dirname, '..', 'public');
const CSS_DIR = path.join(PUBLIC, 'css');

const compileU = (src) => src.replace(/(^|[\s(,:\-+*/])(-?\d*\.?\d+)u(?![\w-])/g, (m, pre, n) => `${pre}calc(${n} * var(--u))`);

// Minification CSS en une seule passe lexicale : les commentaires /* ... */ (même avec apostrophes françaises)
// sont retirés sans jamais avaler de sélecteurs, tandis que url(...) et les chaînes sont préservés intactes.
function minifyCss(css) {
  const saved = [];
  let out = css.replace(/\/\*[\s\S]*?\*\/|url\((?:"[^"]*"|'[^']*'|[^)]*)\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (m) => {
    if (m.startsWith('/*')) return '';
    saved.push(m);
    return `__CSS_KEEP_${saved.length - 1}__`;
  });
  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/\s*!important/g, '!important')
    .trim();
  return out.replace(/__CSS_KEEP_(\d+)__/g, (_, i) => saved[Number(i)]);
}

let cssCache = { key: '', body: '', hash: '', etag: '' };
function cssFiles() {
  const list = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.css')).sort().map((f) => path.join(dir, f));
  return [...list(CSS_DIR), ...list(path.join(CSS_DIR, 'pages'))];
}

function buildCss() {
  const files = cssFiles();
  const key = files.map((f) => f + ':' + fs.statSync(f).mtimeMs).join('|');
  if (key !== cssCache.key) {
    const raw = files.map((f) => compileU(fs.readFileSync(f, 'utf8'))).join('\n');
    const body = minifyCss(raw);
    const hash = crypto.createHash('sha1').update(body).digest('hex').slice(0, 10);
    cssCache = { key, body, hash, etag: `"css-${hash}"` };
  }
  return cssCache;
}

const fileHashCache = new Map();
function fileHash(rel) {
  const full = path.join(PUBLIC, rel.replace(/^\/+/, ''));
  try {
    const mtime = fs.statSync(full).mtimeMs;
    const hit = fileHashCache.get(rel);
    if (hit && hit.mtime === mtime) return hit.hash;
    const hash = crypto.createHash('sha1').update(fs.readFileSync(full)).digest('hex').slice(0, 10);
    fileHashCache.set(rel, { mtime, hash });
    return hash;
  } catch {
    return '';
  }
}

function assetVersions() {
  return {
    css: buildCss().hash,
    siteJs: fileHash('/js/site.js'),
    catJs: fileHash('/js/cat.js'),
    cake3dJs: fileHash('/js/cake3d.js'),
  };
}

module.exports = { buildCss, fileHash, assetVersions };

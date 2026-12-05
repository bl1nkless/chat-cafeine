// Page 404.
const { hero, linkBtn } = require('../ui');
const { page } = require('../chrome');
const { ui } = require('../../i18n');

module.exports = function notfound(c, { url, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const main = hero({
    kicker: t.nfKicker, title: t.nfTitle, cls: 'hero--center',
    text: t.nfText,
    actions: linkBtn('/', t.nfHome) + linkBtn('/menu', t.nfMenu, 'btn--outline'),
  });
  return page(c, { url, lang, explicitLang, name: 'notfound', title: `${t.nfSeoTitle} — ${c.settings.siteName}`, description: t.nfSeoTitle, noindex: true, main });
};

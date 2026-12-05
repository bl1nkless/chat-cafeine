// Pages réglementaires françaises : Mentions légales (LCEN), Confidentialité (RGPD / CNIL), CGV & Allergènes (INCO).
const { esc, nl, wa } = require('../util');
const { hero } = require('../ui');
const { page } = require('../chrome');
const { ui } = require('../../i18n');
const seo = require('../../seo');

function legalNav(active, lang = 'fr') {
  const t = ui(lang);
  const links = [
    { id: 'mentions', href: '/mentions-legales', label: t.legalMentions },
    { id: 'privacy', href: '/confidentialite', label: t.legalPrivacy },
    { id: 'cgv', href: '/cgv', label: t.legalCgv },
  ];
  return `<nav class="legal-tabs" aria-label="${esc(t.navLegal)}">${links.map((l) =>
    `<a href="${l.href}" class="${l.id === active ? 'is-active' : ''}"${l.id === active ? ' aria-current="page"' : ''}>${esc(l.label)}</a>`
  ).join('')}</nav>`;
}

function renderLegal(c, { url, kind, lang = 'fr', explicitLang = false }) {
  const t = ui(lang);
  const s = c.settings;
  const L = s.legal || {};
  const company = L.companyName || s.siteName;
  const legalForm = L.legalForm || '[À compléter : forme juridique — EI / SARL / SAS…]';
  const capital = L.capital || '';
  const siret = L.siret || '[À compléter : numéro SIRET]';
  const rcs = L.rcs || '[À compléter : RCS Chartres / RM]';
  const tva = L.tva || '[À compléter : n° TVA intracommunautaire ou « TVA non applicable, art. 293 B du CGI »]';
  const director = L.director || '[À compléter : nom et prénom du responsable de publication]';
  const hostName = L.hostName || '[À compléter : nom de l’hébergeur]';
  const hostAddress = L.hostAddress || '[À compléter : adresse de l’hébergeur]';
  const hostContact = L.hostContact || '[À compléter : site web / téléphone de l’hébergeur]';
  const mediatorName = L.mediatorName || '[À compléter : nom du médiateur de la consommation]';
  const mediatorUrl = L.mediatorUrl || '';
  const updated = L.updatedAt || '2026';

  let meta, body;

  if (kind === 'mentions') {
    meta = {
      kicker: 'Informations légales',
      title: 'Mentions légales',
      text: `Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN).`,
      seoTitle: `Mentions légales — ${s.siteName}`,
      seoDescription: `Mentions légales du site ${s.siteName} à ${s.city}.`,
    };
    body = `
    <article class="legal-doc">
      <section>
        <h2>1. Éditeur du site</h2>
        <p>Le présent site est édité par <strong>${esc(company)}</strong> (${esc(legalForm)}${capital ? `, au capital de ${esc(capital)}` : ''}).</p>
        <ul>
          <li><strong>Adresse :</strong> ${esc(s.address)}</li>
          <li><strong>WhatsApp (écrit uniquement) :</strong> <a href="${esc(wa(s))}" target="_blank" rel="noopener">${esc(s.phone)}</a> — merci de ne pas téléphoner</li>
          <li><strong>E-mail :</strong> <a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li>
          <li><strong>SIRET :</strong> ${esc(siret)}</li>
          <li><strong>Immatriculation :</strong> ${esc(rcs)}</li>
          <li><strong>TVA :</strong> ${esc(tva)}</li>
          <li><strong>Directeur / Directrice de la publication :</strong> ${esc(director)}</li>
        </ul>
      </section>

      <section>
        <h2>2. Hébergement</h2>
        <p>Le site est hébergé par <strong>${esc(hostName)}</strong>.</p>
        <ul>
          <li><strong>Adresse :</strong> ${esc(hostAddress)}</li>
          <li><strong>Contact :</strong> ${esc(hostContact)}</li>
        </ul>
      </section>

      <section>
        <h2>3. Propriété intellectuelle</h2>
        <p>L’ensemble des contenus présents sur ce site (textes, recettes décrites, logos, illustrations, mascotte, graphismes, structure et code) est protégé par le droit d’auteur et appartient à ${esc(s.siteName)} ou fait l’objet d’autorisations d’utilisation. Toute reproduction, représentation ou diffusion, totale ou partielle, sans autorisation préalable écrite est interdite.</p>
      </section>

      <section>
        <h2>4. Responsabilité</h2>
        <p>${esc(s.siteName)} s’efforce d’assurer l’exactitude et la mise à jour des informations publiées sur le site (carte, prix, horaires). Toutefois, la disponibilité des produits du jour est indiquée sous réserve de stocks au café.</p>
        <p>Les liens hypertextes vers des services tiers (Google Maps, WhatsApp, réseaux sociaux) engagent uniquement la responsabilité de leurs éditeurs respectifs.</p>
      </section>

      <section>
        <h2>5. Données personnelles et cookies</h2>
        <p>Les modalités de collecte et de traitement des données personnelles sont détaillées dans notre <a href="/confidentialite">Politique de confidentialité</a>.</p>
      </section>

      <p class="legal-updated">Dernière mise à jour : ${esc(updated)}.</p>
    </article>`;
  } else if (kind === 'privacy') {
    meta = {
      kicker: 'RGPD & CNIL',
      title: 'Politique de confidentialité',
      text: 'Comment nous protégeons vos données personnelles conformément au RGPD (UE 2016/679) et à la loi Informatique et Libertés.',
      seoTitle: `Politique de confidentialité — ${s.siteName}`,
      seoDescription: `Politique de confidentialité et gestion des cookies de ${s.siteName}.`,
    };
    body = `
    <article class="legal-doc">
      <section>
        <h2>1. Responsable du traitement</h2>
        <p>Le responsable du traitement des données collectées sur ce site est <strong>${esc(company)}</strong>, situé au ${esc(s.address)}.<br>
        Contact pour toute question relative à vos données : <a href="mailto:${esc(s.email)}">${esc(s.email)}</a> ou par écrit sur WhatsApp au <a href="${esc(wa(s))}" target="_blank" rel="noopener">${esc(s.phone)}</a>.</p>
      </section>

      <section>
        <h2>2. Données collectées et finalités</h2>
        <p>Nous collectons uniquement les données strictement nécessaires lorsque vous utilisez nos formulaires :</p>
        <ul>
          <li><strong>Commande à retirer au café (panier) :</strong> nom, numéro de téléphone, date et heure de retrait souhaitées, détail des produits, remarque éventuelle (allergies). <em>Finalité :</em> préparation et confirmation de votre commande (exécution de mesures précontractuelles / contrat).</li>
          <li><strong>Demande de gâteau sur mesure :</strong> nom, numéro de téléphone, description de la demande. <em>Finalité :</em> élaboration d’un devis et suivi de commande (mesures précontractuelles).</li>
          <li><strong>Formulaire de contact :</strong> nom, adresse e-mail, numéro de téléphone (facultatif), message. <em>Finalité :</em> répondre à votre question (intérêt légitime / mesures précontractuelles).</li>
        </ul>
        <p>Aucune donnée bancaire n’est collectée directement sur le site. Pour les commandes spéciales (boîtes de cinnamon rolls et gâteaux sur commande), un lien de prépaiement sécurisé d’un acompte de 50 % peut vous être envoyé par message sur WhatsApp.</p>
      </section>

      <section>
        <h2>3. Destinataires et confidentialité</h2>
        <p>Vos données sont destinées exclusivement à l’équipe de ${esc(s.siteName)} pour traiter vos commandes et messages. Elles ne sont jamais vendues ni cédées à des tiers à des fins commerciales.</p>
        <p>Elles peuvent transiter par nos prestataires techniques strictement nécessaires au fonctionnement du site (hébergement, et le cas échéant service de notification interne pour alerter le café en temps réel). Si vous choisissez volontairement de nous contacter via WhatsApp, vos échanges relèvent également de la politique de confidentialité de WhatsApp (Meta).</p>
      </section>

      <section>
        <h2>4. Durée de conservation</h2>
        <ul>
          <li><strong>Commandes et demandes de gâteaux :</strong> conservées pendant la durée de gestion de la commande puis archivées jusqu’à 12 mois maximum (sauf obligation légale ou comptable plus longue).</li>
          <li><strong>Messages de contact :</strong> conservés le temps de traiter votre demande, et au maximum 12 mois après le dernier échange.</li>
        </ul>
      </section>

      <section>
        <h2>5. Cookies et stockage local</h2>
        <p>Ce site n’utilise <strong>aucun cookie publicitaire, aucun traceur tiers et aucun outil de profilage</strong>. Les polices d’écriture sont servies directement par le site afin d’éviter toute transmission de votre adresse IP à des tiers.</p>
        <p>Nous utilisons uniquement le stockage local de votre navigateur (<code>localStorage</code>, clé <code>cc-cart-v1</code>) pour conserver le contenu de votre panier pendant votre visite, ainsi qu’un cookie strictement fonctionnel (<code>cc_lang</code>) mémorisant votre choix de langue (FR/RU). Ces stockages techniques sont exemptés de consentement préalable conformément aux recommandations de la CNIL.</p>
      </section>

      <section>
        <h2>6. Vos droits</h2>
        <p>Conformément au RGPD, vous disposez des droits suivants sur vos données personnelles : droit d’accès, de rectification, d’effacement, de limitation du traitement, d’opposition et de portabilité.</p>
        <p>Pour exercer vos droits, écrivez-nous à <a href="mailto:${esc(s.email)}">${esc(s.email)}</a>. Nous vous répondrons dans un délai maximum d’un mois.</p>
        <p>Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la <strong>CNIL</strong> : <a href="https://www.cnil.fr" target="_blank" rel="noopener">www.cnil.fr</a>.</p>
      </section>

      <p class="legal-updated">Dernière mise à jour : ${esc(updated)}.</p>
    </article>`;
  } else {
    meta = {
      kicker: 'Conditions & Information consommateurs',
      title: 'CGV & Allergènes',
      text: 'Conditions générales de commande en retrait au café, informations sur les allergènes (INCO) et médiation.',
      seoTitle: `CGV & Allergènes — ${s.siteName}`,
      seoDescription: `Conditions générales de vente, retrait au café et informations allergènes de ${s.siteName} à ${s.city}.`,
    };
    body = `
    <article class="legal-doc">
      <section>
        <h2>1. Objet et prix</h2>
        <p>Les présentes Conditions Générales de Vente (CGV) régissent les demandes de commandes de pâtisseries, cinnamon rolls, boissons et gâteaux sur mesure effectuées auprès de <strong>${esc(company)}</strong> (${esc(s.address)}).</p>
        <p>Les prix indiqués sur le site sont exprimés en euros toutes taxes comprises (TTC). ${esc(s.siteName)} se réserve le droit de modifier ses tarifs à tout moment ; les produits sont facturés sur la base du tarif en vigueur au moment de la validation de la commande.</p>
      </section>

      <section>
        <h2>2. Commande, retrait au café et règlement</h2>
        <ul>
          <li><strong>Retrait uniquement :</strong> ${esc(s.pickupTitle)} (${esc(s.pickupNote)}).</li>
          <li><strong>Confirmation sur WhatsApp :</strong> toute commande préparée sur le site est transmise par écrit sur WhatsApp (<a href="${esc(wa(s))}" target="_blank" rel="noopener">${esc(s.phone)}</a> — merci de ne pas téléphoner) et confirmée par notre équipe selon les disponibilités.</li>
          <li><strong>Boîtes de cinnamon rolls sur mesure :</strong> disponibles dès 4 pièces, commandées au moins 48 h à l’avance, avec un acompte de 50 %.</li>
          <li><strong>Règlement :</strong> aucun paiement n’est effectué directement sur le site. Pour les achats du jour, le règlement se fait au comptoir lors du retrait ; pour les commandes spéciales (gâteaux et boîtes), un acompte de 50 % est réglé via un lien de prépaiement envoyé sur WhatsApp, le solde étant réglé au retrait.</li>
          <li><strong>Horaires de retrait :</strong> ${nl(s.hours)}</li>
        </ul>
      </section>

      <section>
        <h2>3. Gâteaux sur commande &amp; tourtes maison</h2>
        <p>Les gâteaux sur commande sont confectionnés maison en trois formats — <strong>Moyen</strong> (6–8 parts, min. 3 jours), <strong>Grand</strong> (10–12 parts, min. 4 jours) et <strong>Très grand</strong> (15–20 parts, min. 5 jours). Le tarif exact dépend du gâteau choisi et du format ; il vous est communiqué par écrit sur WhatsApp avant validation définitive par un acompte de 50 %.</p>
      </section>

      <section>
        <h2>4. Droit de rétractation</h2>
        <p>Conformément à l’article <strong>L. 221-28 (4° et 3°) du Code de la consommation</strong>, le droit de rétractation ne s’applique pas aux denrées alimentaires périssables susceptibles de se détériorer rapidement, ni aux gâteaux confectionnés sur mesure selon les spécifications du consommateur.</p>
        <p>Pour toute modification ou annulation, merci de nous prévenir au plus tôt par écrit sur WhatsApp au <a href="${esc(wa(s))}" target="_blank" rel="noopener">${esc(s.phone)}</a>.</p>
      </section>

      <section id="allergenes">
        <h2>5. Informations sur les allergènes (Règlement UE INCO n° 1169/2011)</h2>
        <p>Nos pâtisseries, cinnamon rolls et gâteaux sont préparés de façon artisanale dans notre cuisine à ${esc(s.city)} à partir de produits frais (farine de blé, vrai beurre, lait, œufs, fruits à coque…).</p>
        <p>Les principaux allergènes présents dans chaque création sont précisés sur sa fiche produit. <strong>Attention :</strong> en raison d’une fabrication artisanale dans un atelier unique, <strong>tous nos produits sont susceptibles de contenir des traces éventuelles</strong> des allergènes suivants : <em>céréales contenant du gluten, lait, œufs, fruits à coque (amandes, noisettes, pistaches, noix), arachides, soja et graines de sésame</em>.</p>
        <p>En cas d’allergie sévère ou d’intolérance, n’hésitez pas à nous interroger au comptoir ou à le préciser avant votre commande : la liste détaillée des allergènes est tenue à disposition au café conformément à la réglementation en vigueur.</p>
      </section>

      <section>
        <h2>6. Service client et médiation de la consommation</h2>
        <p>Pour toute question ou réclamation, contactez-nous d’abord directement à <a href="mailto:${esc(s.email)}">${esc(s.email)}</a> ou par écrit sur WhatsApp au <a href="${esc(wa(s))}" target="_blank" rel="noopener">${esc(s.phone)}</a> afin que nous trouvions une solution amiable.</p>
        <p>Conformément aux articles L. 612-1 et suivants du Code de la consommation, en cas de litige non résolu, le consommateur a le droit de recourir gratuitement à un médiateur de la consommation : <strong>${esc(mediatorName)}</strong>${mediatorUrl ? ` (<a href="${esc(mediatorUrl)}" target="_blank" rel="noopener">${esc(mediatorUrl)}</a>)` : ''}.</p>
      </section>

      <p class="legal-updated">Dernière mise à jour : ${esc(updated)}.</p>
    </article>`;
  }

  const main = `
  ${hero({ kicker: meta.kicker, title: meta.title, text: meta.text, cls: 'hero--center' })}
  <section class="sec sec--flush">
    <div class="legal-wrap">
      ${legalNav(kind, lang)}
      ${t.legalRuBanner ? `<p class="note" style="margin-bottom:18px"><span>${esc(t.legalRuBanner)}</span></p>` : ''}
      ${body}
    </div>
  </section>`;

  const origin = seo.siteOrigin(url);
  const legalPath = kind === 'mentions' ? '/mentions-legales' : kind === 'privacy' ? '/confidentialite' : '/cgv';
  return page(c, {
    url,
    lang,
    explicitLang,
    name: 'legal',
    title: meta.seoTitle,
    description: meta.seoDescription,
    jsonLd: seo.legalGraph(c, origin, meta.title, legalPath),
    main,
  });
}

module.exports = {
  mentions: (c, ctx) => renderLegal(c, { ...ctx, kind: 'mentions' }),
  privacy: (c, ctx) => renderLegal(c, { ...ctx, kind: 'privacy' }),
  cgv: (c, ctx) => renderLegal(c, { ...ctx, kind: 'cgv' }),
};

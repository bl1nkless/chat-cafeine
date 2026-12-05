// Système bilingue FR / RU (détection automatique selon l'appareil + sélecteur manuel).
const RU = require('./content-ru');
const { HUBS, CAKE_DETAILS } = require('./hubs');

const LANG_COOKIE = 'cc_lang';
const SUPPORTED = ['fr', 'ru'];

function parseCookies(header) {
  const out = {};
  String(header || '').split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > 0) {
      const k = part.slice(0, i).trim();
      const v = part.slice(i + 1).trim();
      try { out[k] = decodeURIComponent(v); } catch { out[k] = v; }
    }
  });
  return out;
}

// Parse Accept-Language avec priorités (q-values) : si l'appareil préfère le russe au français -> 'ru', sinon 'fr'.
function langFromAcceptHeader(header) {
  const raw = String(header || '').trim();
  if (!raw) return 'fr';
  const prefs = raw.split(',').map((item, idx) => {
    const [tagPart, ...params] = item.trim().split(';');
    const tag = (tagPart || '').trim().toLowerCase();
    let q = 1;
    for (const p of params) {
      const m = /^q\s*=\s*([0-9.]+)/i.exec(p.trim());
      if (m) q = Number(m[1]);
    }
    return { base: tag.split('-')[0], q: Number.isFinite(q) ? q : 0, idx };
  }).filter((x) => x.q > 0).sort((a, b) => (b.q - a.q) || (a.idx - b.idx));

  for (const p of prefs) {
    if (p.base === 'ru') return 'ru';
    if (p.base === 'fr') return 'fr';
  }
  return 'fr';
}

function detectLang(req, url) {
  const q = url && url.searchParams ? String(url.searchParams.get('lang') || '').toLowerCase() : '';
  if (SUPPORTED.includes(q)) return { lang: q, fromQuery: true, explicit: true };
  const ck = parseCookies(req && req.headers ? req.headers.cookie : '')[LANG_COOKIE];
  if (SUPPORTED.includes(ck)) return { lang: ck, fromQuery: false, explicit: true };
  return { lang: langFromAcceptHeader(req && req.headers ? req.headers['accept-language'] : ''), fromQuery: false, explicit: false };
}

const UI = {
  fr: {
    skip: 'Aller au contenu',
    homeAria: 'accueil',
    navMain: 'Navigation principale',
    navFooter: 'Pied de page',
    navSpecialties: 'Nos spécialités',
    navLegal: 'Liens légaux',
    navMenu: 'Menu principal',
    langLabel: 'Choisir la langue',
    orderBtn: 'Commander',
    addBtn: 'Ajouter',
    addAria: 'Ajouter au panier',
    removeOne: 'Retirer un',
    addOne: 'Ajouter un',
    cartTitle: 'Votre panier',
    cartAria: 'Panier',
    cartEmpty: 'Votre panier est vide pour le moment.',
    cartBrowse: 'Découvrir notre menu',
    cartTotal: 'Total',
    cartNameLabel: 'Votre prénom / nom',
    cartNamePlaceholder: 'Ex. : Camille (facultatif)',
    cartDateLabel: 'Jour du retrait',
    cartTimeLabel: 'Heure',
    cartNoteLabel: 'Remarque',
    cartNotePlaceholder: 'Allergies, message, précisions…',
    cartSubmit: 'Commander sur WhatsApp',
    cartDoneTitle: 'Votre message WhatsApp est prêt !',
    cartReopenWa: 'Rouvrir WhatsApp',
    cartView: 'Voir le panier',
    close: 'Fermer',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    waWrittenOnly: 'WhatsApp (par écrit uniquement)',
    waWrittenShort: 'par écrit uniquement',
    waOrder: 'Commander sur WhatsApp',
    rgpdText: 'En envoyant ce message, vous acceptez notre',
    rgpdLink: 'politique de confidentialité',
    legalMentions: 'Mentions légales',
    legalPrivacy: 'Confidentialité (RGPD)',
    legalCgv: 'CGV & Allergènes',
    siloRolls: 'Cinnamon rolls',
    siloTourtes: 'Tourtes maison',
    siloPatisserie: 'Pâtisserie ukrainienne',
    siloDrinks: 'Cafés & matcha',
    siloCakes: 'Gâteaux sur commande',
    // Home
    homeCakesKicker: 'Dès 6 parts, min. 3 jours',
    homeCakesTitle: 'Gâteaux sur commande',
    homeCakesText: '10 créations maison de tradition pâtissière, en 3 formats simples (Moyen, Grand, Très grand).',
    homeCakesLink: (n) => `Voir les ${n} gâteaux`,
    homeCakeCta: 'Commander →',
    homeCakeAria: (name) => `Commander : ${name}`,
    homeAddrLabel: 'Adresse',
    homeHoursLabel: 'Horaires',
    homeOrdersLabel: 'Commandes',
    // Quickbar
    quickAria: 'Accès rapide à la carte',
    quickRolls: 'Cinnamon Rolls',
    quickTourtes: 'Tourtes maison',
    quickCakes: 'Gâteaux sur commande',
    quickDrinks: 'Boissons signature',
    // About
    aboutFindUs: 'Nous trouver',
    aboutMetaButter: 'Fait maison au vrai beurre',
    aboutCloseTitle: 'Envie de goûter ?',
    aboutCloseText: 'Passez au 24 rue Noël Ballay du lundi au samedi, ou parcourez nos pâtisseries du jour.',
    aboutCloseMenu: 'Voir le menu',
    aboutCloseCakes: 'Gâteaux sur commande',
    aboutCloseContact: 'Horaires & accès',
    // Menu
    menuCatsAria: 'Rubriques du menu',
    menuRollsLink: 'Voir les boîtes sur mesure →',
    menuTourtesLink: 'Formats Ø 25 & Ø 29 cm →',
    menuCakesTitle: 'Envie d’un gâteau entier sur commande ?',
    menuCakesSub: '10 recettes maison (Napoléon, Gâteau Kiev, Médovik…) en 3 formats simples, au moins 3 jours à l’avance.',
    menuCakesBtn: 'Voir les 10 gâteaux',
    menuDrinksLink: 'Découvrir nos boissons signature →',
    menuAllergensStrong: 'Allergènes (règlement INCO) :',
    menuAllergensText: 'les principaux allergènes figurent sur chaque fiche produit. Tous nos produits sont préparés dans un atelier utilisant gluten, lait, œufs, fruits à coque, soja et sésame.',
    menuAllergensLink: 'Voir la liste complète',
    // Product
    crumbHome: 'Accueil',
    crumbMenu: 'Menu',
    crumbCakes: 'Gâteaux sur commande',
    crumbAria: 'Fil d’Ariane',
    oneLess: 'Un de moins',
    oneMore: 'Un de plus',
    orderWholeCake: 'Commander en grand gâteau (3 formats) →',
    allergensFooterPre: 'Fabrication artisanale : voir nos',
    allergensFooterLink: 'informations complètes sur les allergènes',
    fullMenu: 'Tout le menu',
    // Cakes (redesigned 1-screen standard + optional customization!)
    cakesHeroModels: 'Voir les 10 gâteaux',
    cakesHeroCustom: 'Gâteau sur mesure',
    cakesSeeRecipe: 'Voir la recette',
    cakesChooseAria: (name) => `Commander : ${name}`,
    cakesCustomBannerTitle: 'Une envie particulière ou un événement ?',
    cakesCustomBannerText: 'Choisissez un modèle, sa taille (Moyen, Grand ou Très grand) et ajoutez vos préférences : inscription offerte, variante de goût, moins sucré ou allergies.',
    cakesCustomBannerBtn: 'Personnaliser un gâteau',
    cakesStepsNoteHtml: '<strong>Délais &amp; acompte :</strong> 3 formats simples — <strong>Moyen</strong> (6–8 parts, min. 3 j), <strong>Grand</strong> (10–12 parts, min. 4 j), <strong>Très grand</strong> (15–20 parts, min. 5 j). Tarif exact communiqué par écrit sur WhatsApp et validé par un <strong>acompte de 50&nbsp;%</strong>. Retrait au 24 rue Noël Ballay uniquement.',
    sheetStandardPrefix: 'Recette standard :',
    sheetChangeCake: 'Changer',
    sheetBaseLabel: 'Quel gâteau souhaitez-vous ?',
    sheetCustomModel: 'Autre création sur mesure',
    sheetCustomNote: 'Décrivez votre envie dans les options ci-dessous',
    sheetSizeLabel: 'Choisissez le format',
    sheetMinDays: (d) => `Min. ${d} jours`,
    sheetDateLabel: 'Date de retrait au café',
    sheetSlotLabel: 'Créneau',
    sheetOptSummary: 'Personnaliser ce gâteau',
    sheetOptBadge: 'facultatif',
    sheetOptHint: 'Variante, moins sucré, inscription offerte, allergies…',
    sheetVariantLabel: 'Variante pour ce gâteau',
    sheetVariantDefault: 'Recette standard (recommandée)',
    sheetTasteLabel: 'À votre goût',
    sheetInscrLabel: 'Inscription offerte',
    sheetInscrPlaceholder: 'Ex. : Joyeux anniversaire Léa !',
    sheetNamePlaceholder: 'Ex. : Marie (facultatif)',
    sheetAllergensHint: 'Atelier artisanal : traces possibles de gluten, lait, œufs, fruits à coque et soja.',
    sheetAllergensLink: 'Allergènes',
    sheetFooterNote: 'Tarif exact confirmé par écrit sur WhatsApp, acompte 50\u00A0%, retrait au café.',
    // Cake detail page (/gateaux/:slug)
    cakeDetailKicker: 'Gâteau sur commande à Chartres',
    cakeDetailBack: 'Tous les gâteaux',
    cakeDetailQuickLabel: 'Format standard',
    cakeDetailOrderWa: 'Commander la recette standard sur WhatsApp',
    cakeDetailCustomize: 'Personnaliser ce gâteau',
    cakeDetailWaNote: 'Merci de nous écrire uniquement sur WhatsApp (pas d’appels). Tarif exact communiqué par message, acompte de 50\u00A0%.',
    cakeDetailSizesTitle: '3 formats simples & délais',
    cakeDetailMinAdvance: (d) => `minimum <strong>${d} jours</strong> à l’avance`,
    cakeDetailInfoTitle: 'Variantes & informations pratiques',
    cakeDetailVariantsDt: 'Déclinaisons',
    cakeDetailCustomDt: 'Personnalisation',
    cakeDetailCustomDd: 'Recette standard par défaut ; inscription offerte (jusqu’à 40 caractères), moins sucré ou plus de crème sur demande.',
    cakeDetailDepositDt: 'Acompte',
    cakeDetailDepositDd: '50\u00A0% via lien de prépaiement envoyé sur WhatsApp, solde au retrait.',
    cakeDetailAllergensDt: 'Allergènes',
    cakeDetailIncoLink: 'Détails INCO',
    cakeDetailOthersTitle: 'Autres gâteaux maison sur commande',
    cakeDetailOthersLink: (n) => `Voir les ${n} gâteaux`,
    cakeDetailDiscover: 'Découvrir →',
    // Contact
    openMaps: 'Ouvrir dans Google Maps',
    // Gallery
    galSeeProduct: 'Voir la fiche',
    galCustomBadge: 'Sur mesure',
    galCustomCta: 'Commander ce gâteau',
    galZoomAria: (cap) => `Agrandir : ${cap}`,
    galViewerAria: 'Visionneuse photo',
    galPrev: 'Précédent',
    galNext: 'Suivant',
    // Hubs
    hubViewMenu: 'Voir la carte & tarifs',
    hubAllMenu: 'Toute la carte',
    hubCakesKicker: '3 formats simples dès 6 parts',
    hubCakesTitle: 'Nos 10 gâteaux entiers sur commande',
    hubCakesText: 'Commandez directement la recette standard en format Moyen, Grand ou Très grand, ou personnalisez selon vos envies.',
    hubCakesLink: 'Voir les 10 gâteaux',
    hubSeeCard: 'Voir la fiche →',
    hubAlso: 'À découvrir aussi',
    hubOtherAria: 'Autres spécialités',
    hubGallery: 'Galerie',
    // 404
    nfKicker: 'Erreur 404',
    nfTitle: 'Oups, page introuvable',
    nfText: 'Cette page s’est sauvée comme un chat curieux… Retournez à l’accueil ou découvrez notre menu.',
    nfHome: 'Accueil',
    nfMenu: 'Notre menu',
    nfSeoTitle: 'Page introuvable',
    // Legal
    legalRuBanner: '',
    // Status
    statusOpenUntil: (t) => `Ouvert jusqu’à ${t}`,
    statusClosedAt: (t) => `Fermé, ouvre à ${t}`,
    statusClosedDay: (day, t) => `Fermé, ouvre ${day} à ${t}`,
    statusClosed: 'Fermé',
    tomorrow: 'demain',
    days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  },

  ru: {
    skip: 'Перейти к содержимому',
    homeAria: 'главная',
    navMain: 'Основная навигация',
    navFooter: 'Меню в подвале',
    navSpecialties: 'Наши направления',
    navLegal: 'Правовая информация',
    navMenu: 'Главное меню',
    langLabel: 'Выбор языка',
    orderBtn: 'Заказать',
    addBtn: 'Добавить',
    addAria: 'Добавить в корзину',
    removeOne: 'Убрать один',
    addOne: 'Добавить один',
    cartTitle: 'Ваша корзина',
    cartAria: 'Корзина',
    cartEmpty: 'В корзине пока пусто.',
    cartBrowse: 'Открыть меню',
    cartTotal: 'Итого',
    cartNameLabel: 'Ваше имя',
    cartNamePlaceholder: 'Например: Анна (необязательно)',
    cartDateLabel: 'День самовывоза',
    cartTimeLabel: 'Время',
    cartNoteLabel: 'Комментарий',
    cartNotePlaceholder: 'Аллергии, размер пирога, пожелания…',
    cartSubmit: 'Заказать в WhatsApp',
    cartDoneTitle: 'Сообщение для WhatsApp готово!',
    cartReopenWa: 'Открыть WhatsApp ещё раз',
    cartView: 'Корзина',
    close: 'Закрыть',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    waWrittenOnly: 'WhatsApp (только сообщения)',
    waWrittenShort: 'только сообщения',
    waOrder: 'Заказать в WhatsApp',
    rgpdText: 'Отправляя сообщение, вы принимаете нашу',
    rgpdLink: 'политику конфиденциальности',
    legalMentions: 'Правовая информация',
    legalPrivacy: 'Конфиденциальность (RGPD)',
    legalCgv: 'Условия и аллергены',
    siloRolls: 'Синнабоны',
    siloTourtes: 'Домашние пироги',
    siloPatisserie: 'Украинские торты',
    siloDrinks: 'Кофе и матча',
    siloCakes: 'Торты на заказ',
    // Home
    homeCakesKicker: 'От 6 порций, от 3 дней',
    homeCakesTitle: 'Торты на заказ',
    homeCakesText: '10 домашних тортов по семейным рецептам в 3 понятных размерах: Средний, Большой и Огромный.',
    homeCakesLink: (n) => `Все ${n} тортов`,
    homeCakeCta: 'Заказать →',
    homeCakeAria: (name) => `Заказать: ${name}`,
    homeAddrLabel: 'Адрес',
    homeHoursLabel: 'Часы работы',
    homeOrdersLabel: 'Заказы',
    // Quickbar
    quickAria: 'Быстрый переход по меню',
    quickRolls: 'Синнабоны',
    quickTourtes: 'Домашние пироги',
    quickCakes: 'Торты на заказ',
    quickDrinks: 'Авторские напитки',
    // About
    aboutFindUs: 'Как найти',
    aboutMetaButter: 'Домашняя выпечка на сливочном масле',
    aboutCloseTitle: 'Хотите попробовать?',
    aboutCloseText: 'Загляните на 24 rue Noël Ballay с понедельника по субботу или выберите десерты в меню.',
    aboutCloseMenu: 'Смотреть меню',
    aboutCloseCakes: 'Торты на заказ',
    aboutCloseContact: 'Часы работы и адрес',
    // Menu
    menuCatsAria: 'Разделы меню',
    menuRollsLink: 'Коробки синнабонов на заказ →',
    menuTourtesLink: 'Размеры Ø 25 и Ø 29 см →',
    menuCakesTitle: 'Нужен целый торт на заказ?',
    menuCakesSub: '10 домашних рецептов (Наполеон, Киевский, Медовик…) в 3 понятных размерах, минимум за 3 дня.',
    menuCakesBtn: 'Смотреть 10 тортов',
    menuDrinksLink: 'Подробнее об авторских напитках →',
    menuAllergensStrong: 'Аллергены (регламент INCO):',
    menuAllergensText: 'основные аллергены указаны в карточке каждого десерта. Вся выпечка готовится на кухне, где используются глютен, молоко, яйца, орехи, соя и кунжут.',
    menuAllergensLink: 'Полная информация',
    // Product
    crumbHome: 'Главная',
    crumbMenu: 'Меню',
    crumbCakes: 'Торты на заказ',
    crumbAria: 'Навигация',
    oneLess: 'Уменьшить',
    oneMore: 'Увеличить',
    orderWholeCake: 'Заказать целым тортом (3 размера) →',
    allergensFooterPre: 'Домашняя кухня: подробнее в разделе',
    allergensFooterLink: 'информация об аллергенах',
    fullMenu: 'Всё меню',
    // Cakes
    cakesHeroModels: 'Выбрать торт',
    cakesHeroCustom: 'Свой торт на заказ',
    cakesSeeRecipe: 'О торте',
    cakesChooseAria: (name) => `Заказать: ${name}`,
    cakesCustomBannerTitle: 'Особый повод или свой вариант торта?',
    cakesCustomBannerText: 'Выберите любой торт, один из 3 размеров (Средний, Большой или Огромный) и при желании добавьте бесплатную надпись или пожелания по вкусу.',
    cakesCustomBannerBtn: 'Собрать свой торт',
    cakesStepsNoteHtml: '<strong>Сроки и предоплата:</strong> 3 понятных размера — <strong>Средний</strong> (6–8 порций, от 3 дней), <strong>Большой</strong> (10–12 порций, от 4 дней), <strong>Огромный</strong> (15–20 порций, от 5 дней). Точную цену подтверждаем письменно в WhatsApp с <strong>предоплатой 50&nbsp;%</strong>. Самовывоз: 24 rue Noël Ballay.',
    sheetStandardPrefix: 'Стандартная начинка:',
    sheetChangeCake: 'Другой торт',
    sheetBaseLabel: 'Какой торт вы хотите?',
    sheetCustomModel: 'Индивидуальный торт',
    sheetCustomNote: 'Опишите ваши пожелания в настройках ниже',
    sheetSizeLabel: 'Выберите размер',
    sheetMinDays: (d) => `От ${d} дней`,
    sheetDateLabel: 'Дата самовывоза в кафе',
    sheetSlotLabel: 'Время',
    sheetOptSummary: 'Настроить торт по желанию',
    sheetOptBadge: 'необязательно',
    sheetOptHint: 'Вариант вкуса, меньше сахара, бесплатная надпись, аллергии…',
    sheetVariantLabel: 'Вариант для этого торта',
    sheetVariantDefault: 'Стандартный рецепт (рекомендуем)',
    sheetTasteLabel: 'Пожелания по вкусу',
    sheetInscrLabel: 'Бесплатная надпись',
    sheetInscrPlaceholder: 'Например: С днём рождения, Анна!',
    sheetNamePlaceholder: 'Например: Анна (необязательно)',
    sheetAllergensHint: 'Домашняя кухня: возможны следы глютена, молока, яиц, орехов и сои.',
    sheetAllergensLink: 'Аллергены',
    sheetFooterNote: 'Точную цену подтвердим в WhatsApp, предоплата 50\u00A0%, самовывоз в кафе.',
    // Cake detail page
    cakeDetailKicker: 'Торт на заказ в Шартре',
    cakeDetailBack: 'Все торты',
    cakeDetailQuickLabel: 'Стандартный размер',
    cakeDetailOrderWa: 'Заказать стандартный торт в WhatsApp',
    cakeDetailCustomize: 'Настроить этот торт',
    cakeDetailWaNote: 'Пишите нам только в WhatsApp (без звонков). Точную стоимость назовём в сообщении, предоплата 50\u00A0%.',
    cakeDetailSizesTitle: '3 стандартных размера и сроки',
    cakeDetailMinAdvance: (d) => `минимум за <strong>${d} ${d === 1 ? 'день' : (d >= 2 && d <= 4 ? 'дня' : 'дней')}</strong>`,
    cakeDetailInfoTitle: 'Варианты и полезная информация',
    cakeDetailVariantsDt: 'Варианты',
    cakeDetailCustomDt: 'Настройка',
    cakeDetailCustomDd: 'По умолчанию готовим стандартную фирменную начинку. По желанию: бесплатная надпись (до 40 символов), меньше сахара или больше крема.',
    cakeDetailDepositDt: 'Предоплата',
    cakeDetailDepositDd: '50\u00A0% по ссылке в WhatsApp, остаток при получении в кафе.',
    cakeDetailAllergensDt: 'Аллергены',
    cakeDetailIncoLink: 'Подробнее (INCO)',
    cakeDetailOthersTitle: 'Другие домашние торты на заказ',
    cakeDetailOthersLink: (n) => `Все ${n} тортов`,
    cakeDetailDiscover: 'Подробнее →',
    // Contact
    openMaps: 'Открыть в Google Maps',
    // Gallery
    galSeeProduct: 'Подробнее',
    galCustomBadge: 'На заказ',
    galCustomCta: 'Заказать этот торт',
    galZoomAria: (cap) => `Увеличить: ${cap}`,
    galViewerAria: 'Просмотр фото',
    galPrev: 'Назад',
    galNext: 'Вперёд',
    // Hubs
    hubViewMenu: 'Меню и цены',
    hubAllMenu: 'Всё меню',
    hubCakesKicker: '3 простых размера от 6 порций',
    hubCakesTitle: '10 домашних тортов на заказ',
    hubCakesText: 'Закажите стандартный рецепт в размере Средний, Большой или Огромный — или добавьте свои пожелания.',
    hubCakesLink: 'Смотреть 10 тортов',
    hubSeeCard: 'О торте →',
    hubAlso: 'Смотрите также',
    hubOtherAria: 'Другие разделы',
    hubGallery: 'Галерея',
    // 404
    nfKicker: 'Ошибка 404',
    nfTitle: 'Ой, страница не найдена',
    nfText: 'Эта страница убежала, как любопытный кот… Вернитесь на главную или загляните в меню.',
    nfHome: 'На главную',
    nfMenu: 'Наше меню',
    nfSeoTitle: 'Страница не найдена',
    // Legal
    legalRuBanner: 'Правовые документы кафе во Франции (LCEN, RGPD, INCO) публикуются на французском языке как юридически обязывающая версия.',
    // Status
    statusOpenUntil: (t) => `Открыто до ${t}`,
    statusClosedAt: (t) => `Закрыто, откроется в ${t}`,
    statusClosedDay: (day, t) => `Закрыто, откроется ${day} в ${t}`,
    statusClosed: 'Закрыто',
    tomorrow: 'завтра',
    days: ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'],
  },
};

function ui(lang = 'fr') {
  return UI[lang === 'ru' ? 'ru' : 'fr'];
}

// Sous-ensemble léger envoyé au navigateur (window.CC.i18n) pour site.js & cat.js.
function clientUi(lang = 'fr') {
  const isRu = lang === 'ru';
  if (!isRu) {
    return {
      lang: 'fr',
      locale: 'fr-FR',
      cartLabel: 'Panier',
      addedBtn: 'Ajouté au panier ✓',
      addedToast: 'ajouté au panier',
      viewCart: 'Voir le panier',
      inCartPre: 'Déjà',
      inCartMid: 'dans votre panier',
      addToCartLb: '+ Ajouter au panier',
      removeOne: 'Retirer un',
      addOne: 'Ajouter un',
      closedDayOpt: 'Fermé ce jour-là',
      noSlotTodayOpt: 'Plus de créneau aujourd’hui',
      errChooseTime: 'Choisissez un jour ouvert et un créneau horaire disponible.',
      errRequired: 'Merci de remplir tous les champs obligatoires.',
      errEmail: 'Adresse e-mail invalide.',
      errPhone: 'Numéro de téléphone invalide ou incomplet.',
      errEmptyCart: 'Votre panier est vide.',
      waCartIntro: 'Bonjour {site} ! Je souhaite passer une commande :',
      waTotal: 'Total',
      waPickup: 'Retrait',
      waAt: 'à',
      waName: 'Nom',
      waNote: 'Remarque',
      cartDonePrefix: 'Total :',
      cartDonePickup: 'Retrait prévu le',
      cartDoneTail: 'Envoyez le message dans WhatsApp et nous vous confirmons très vite !',
      // Cake sheet dynamic strings
      cakeErrDate: 'Choisissez la date souhaitée pour le retrait.',
      cakeErrMinDays: 'Pour ce format, merci de prévoir au moins {d} jours (à partir du {date}).',
      cakeErrSunday: 'Le café est fermé le dimanche. Choisissez un jour du lundi au samedi.',
      cakeLeadTime: 'Préparation maison : min. {d} jours (retrait du lundi au samedi).',
      cakeStandardTag: 'Recette standard :',
      cakeDefaultVariant: 'Recette standard (recommandée)',
      cakeInscrCount: '({n}/40)',
      cakePriceWa: 'Tarif sur WhatsApp',
      cakeWaIntro: 'Bonjour {site} ! Je souhaite commander un gâteau :',
      cakeWaModel: 'Gâteau',
      cakeWaSize: 'Format',
      cakeWaRecipe: 'Recette',
      cakeWaStandard: 'Standard (recette du chef)',
      cakeWaPrefs: 'Préférences',
      cakeWaInscr: 'Inscription',
      cakeWaPickup: 'Retrait souhaité',
      cakeWaNote: 'Précisions',
      cakeWaName: 'Nom',
      // Contact WA
      contactWaHello: 'Bonjour {site} !',
      contactWaEmail: 'E-mail',
      contactWaPhone: 'Téléphone',
      // Status
      days: UI.fr.days,
      tomorrow: UI.fr.tomorrow,
      openUntil: 'Ouvert jusqu’à',
      closedAt: 'Fermé, ouvre à',
      closedDay: 'Fermé, ouvre',
      closedAtWord: 'à',
      closed: 'Fermé',
      timeSep: 'h',
    };
  }
  return {
    lang: 'ru',
    locale: 'ru-RU',
    cartLabel: 'Корзина',
    addedBtn: 'Добавлено в корзину ✓',
    addedToast: 'добавлено в корзину',
    viewCart: 'Открыть корзину',
    inCartPre: 'В корзине уже',
    inCartMid: 'шт.',
    addToCartLb: '+ В корзину',
    removeOne: 'Убрать один',
    addOne: 'Добавить один',
    closedDayOpt: 'В этот день кафе закрыто',
    noSlotTodayOpt: 'На сегодня слотов уже нет',
    errChooseTime: 'Выберите рабочий день и доступное время.',
    errRequired: 'Пожалуйста, заполните все обязательные поля.',
    errEmail: 'Некорректный e-mail.',
    errPhone: 'Некорректный номер телефона.',
    errEmptyCart: 'Ваша корзина пуста.',
    waCartIntro: 'Здравствуйте, {site}! Хочу оформить заказ:',
    waTotal: 'Итого',
    waPickup: 'Самовывоз',
    waAt: 'в',
    waName: 'Имя',
    waNote: 'Комментарий',
    cartDonePrefix: 'Итого:',
    cartDonePickup: 'Самовывоз:',
    cartDoneTail: 'Отправьте сообщение в WhatsApp, и мы быстро подтвердим ваш заказ!',
    // Cake sheet dynamic strings
    cakeErrDate: 'Выберите желаемую дату самовывоза.',
    cakeErrMinDays: 'Для этого размера нужно минимум {d} дн. (доступно с {date}).',
    cakeErrSunday: 'В воскресенье кафе закрыто. Выберите день с понедельника по субботу.',
    cakeLeadTime: 'Домашнее приготовление: минимум за {d} дн. (самовывоз пн–сб).',
    cakeStandardTag: 'Стандартная начинка:',
    cakeDefaultVariant: 'Стандартный рецепт (рекомендуем)',
    cakeInscrCount: '({n}/40)',
    cakePriceWa: 'Цена в WhatsApp',
    cakeWaIntro: 'Здравствуйте, {site}! Хочу заказать торт:',
    cakeWaModel: 'Торт',
    cakeWaSize: 'Размер',
    cakeWaRecipe: 'Начинка',
    cakeWaStandard: 'Стандартная (фирменный рецепт)',
    cakeWaPrefs: 'Пожелания',
    cakeWaInscr: 'Надпись',
    cakeWaPickup: 'Дата самовывоза',
    cakeWaNote: 'Комментарий',
    cakeWaName: 'Имя',
    // Contact WA
    contactWaHello: 'Здравствуйте, {site}!',
    contactWaEmail: 'E-mail',
    contactWaPhone: 'Телефон',
    // Status
    days: UI.ru.days,
    tomorrow: UI.ru.tomorrow,
    openUntil: 'Открыто до',
    closedAt: 'Закрыто, откроется в',
    closedDay: 'Закрыто, откроется',
    closedAtWord: 'в',
    closed: 'Закрыто',
    timeSep: ':',
  };
}

function localizeContent(content, lang = 'fr') {
  if (lang !== 'ru') return content;
  const products = (content.products || []).map((p) => {
    const tr = RU.products[p.id];
    if (!tr) return p;
    const out = { ...p, ...tr };
    if (tr.ingredients && Array.isArray(p.ingredients)) {
      out.ingredients = p.ingredients.map((orig, i) => ({ ...orig, ...(tr.ingredients[i] || {}) }));
    }
    if (tr.layers && p.layers) {
      out.layers = {
        ...p.layers,
        kicker: tr.layers.kicker || p.layers.kicker,
        title: tr.layers.title || p.layers.title,
        items: (p.layers.items || []).map((orig, i) => ({ ...orig, ...(tr.layers.items?.[i] || {}) })),
      };
    }
    return out;
  });

  const categories = (content.categories || []).map((cat) => ({
    ...cat,
    ...(RU.categories[cat.id] || {}),
  }));

  const aboutValues = (content.about?.values || []).map((v, i) => ({
    ...v,
    ...(RU.about.values[i] || {}),
  }));

  const cakeItems = (content.cakes?.items || []).map((it) => ({
    ...it,
    ...(RU.cakes.items[it.id] || {}),
  }));

  const cakeSteps = (content.cakes?.steps || []).map((st, i) => ({
    ...st,
    ...(RU.cakes.steps[i] || {}),
  }));

  const galleryImages = (content.gallery?.images || []).map((imgObj, i) => ({
    ...imgObj,
    ...(RU.gallery.captions[i] || {}),
  }));

  return {
    ...content,
    settings: { ...content.settings, ...RU.settings },
    home: { ...content.home, ...RU.home },
    about: { ...content.about, ...RU.about, values: aboutValues },
    menu: { ...content.menu, ...RU.menu },
    categories,
    products,
    product: { ...content.product, ...RU.product },
    cakes: {
      ...content.cakes,
      ...RU.cakes,
      items: cakeItems,
      steps: cakeSteps,
    },
    contact: { ...content.contact, ...RU.contact },
    gallery: { ...content.gallery, ...RU.gallery, images: galleryImages },
  };
}

function localizeHub(slug, lang = 'fr') {
  const base = HUBS[slug];
  if (!base) return null;
  if (lang !== 'ru' || !RU.hubs[slug]) return base;
  return { ...base, ...RU.hubs[slug] };
}

function localizeCakeDetail(id, lang = 'fr') {
  const base = CAKE_DETAILS[id] || {};
  if (lang !== 'ru' || !RU.cakeDetails[id]) return base;
  return { ...base, ...RU.cakeDetails[id] };
}

module.exports = {
  LANG_COOKIE,
  SUPPORTED,
  detectLang,
  ui,
  clientUi,
  localizeContent,
  localizeHub,
  localizeCakeDetail,
};

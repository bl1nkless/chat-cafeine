// Illustrations SVG éditoriales grand format, conçues sur mesure pour Chat Caféiné (dégradés chauds, reflets, ombres douces, vapeur animée).

const ILLUSTRATIONS = {
  // 1. Cinnamon roll artisanal sur assiette céramique avec glaçage coulant, éclats et vapeur chaude
  cinnamonRoll: `<svg class="ill ill--roll" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="ill-roll-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3b1f12" stop-opacity=".22"/>
        <stop offset="72%" stop-color="#3b1f12" stop-opacity=".08"/>
        <stop offset="100%" stop-color="#3b1f12" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ill-roll-plate" x1="28" y1="112" x2="152" y2="152" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fffaf3"/>
        <stop offset="55%" stop-color="#f0e1ce"/>
        <stop offset="100%" stop-color="#d7be9f"/>
      </linearGradient>
      <radialGradient id="ill-roll-dough" cx="42%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#f2cf9a"/>
        <stop offset="52%" stop-color="#d59452"/>
        <stop offset="100%" stop-color="#965624"/>
      </radialGradient>
      <radialGradient id="ill-roll-glaze" cx="38%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="68%" stop-color="#fbf1e4"/>
        <stop offset="100%" stop-color="#e4ceb2"/>
      </radialGradient>
      <linearGradient id="ill-roll-caramel" x1="56" y1="68" x2="128" y2="124" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#d4833b"/>
        <stop offset="100%" stop-color="#8b4518"/>
      </linearGradient>
    </defs>
    <ellipse cx="90" cy="148" rx="68" ry="16" fill="url(#ill-roll-shadow)"/>
    <!-- Assiette céramique -->
    <ellipse cx="90" cy="134" rx="64" ry="20" fill="url(#ill-roll-plate)" stroke="#3b1f12" stroke-width="1.8"/>
    <ellipse cx="90" cy="133" rx="48" ry="12.5" stroke="#c8ab89" stroke-width="1.2" opacity=".7"/>
    <!-- Corps du cinnamon roll -->
    <path d="M40 109c0-26 22-45 50-45s50 19 50 45c0 17-14 29-50 29s-50-12-50-29Z" fill="url(#ill-roll-dough)" stroke="#3b1f12" stroke-width="2" stroke-linejoin="round"/>
    <!-- Spirale de cannelle dorée -->
    <path d="M52 94c7-16 25-24 44-21 17 2.5 29 14 27 27-2 12-16 19-32 17-14-2-23-10-20-19 2.5-8 12-12 22-10 8 1.5 12 6 10 11-2 4-8 6-13 4" stroke="#6f3614" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M56 108c11 10 38 14 58 6" stroke="#7f4019" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    <!-- Glaçage fondant qui coule organiquement -->
    <path d="M48 92c5-18 22-29 42-29s38 11 42 28c1.5 6-2 14-6 14-4.5 0-5.5-7-10-6.5-5 .5-5 15-11 15-5.5 0-6-9.5-12-9.5s-6.5 14-12.5 14c-6 0-6.5-11-12-11.5-5-.5-7 7-11.5 5.5-5-1.5-10-9-9-20Z" fill="url(#ill-roll-glaze)" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Filet de caramel brillant -->
    <path d="M62 79c8-8 25-11 40-7 9 2.5 16 8 19 15" stroke="url(#ill-roll-caramel)" stroke-width="3" stroke-linecap="round" opacity=".85"/>
    <path d="M68 92c9-5 24-6 36-1" stroke="url(#ill-roll-caramel)" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
    <!-- Reflets brillants & grains de vanille/cannelle -->
    <path d="M69 72c6-4 15-6 24-5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
    <circle cx="80" cy="83" r="1.4" fill="#6f3614" opacity=".65"/>
    <circle cx="96" cy="77" r="1.2" fill="#6f3614" opacity=".6"/>
    <circle cx="107" cy="88" r="1.5" fill="#6f3614" opacity=".55"/>
    <circle cx="72" cy="95" r="1.2" fill="#6f3614" opacity=".55"/>
    <circle cx="88" cy="96" r="1.1" fill="#6f3614" opacity=".5"/>
    <!-- Vapeur chaude animée -->
    <g class="ill__steam" stroke="#b47a4b" stroke-width="1.9" stroke-linecap="round">
      <path d="M72 52c-5-8 5-15 0-24" opacity=".75"/>
      <path d="M90 46c-5-9 5-16 0-26" opacity=".9"/>
      <path d="M108 53c-4-7 4-14 0-22" opacity=".65"/>
    </g>
    <!-- Petits éclats décoratifs -->
    <path d="M142 54l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5Z" fill="#d59452" opacity=".75"/>
    <circle cx="36" cy="72" r="2.6" fill="#d59452" opacity=".55"/>
  </svg>`,

  // 2. Bol céramique de pâtissier + fouet cuivre + pâte onctueuse (Fait maison / Confirmation & atelier)
  whiskBowl: `<svg class="ill ill--bowl" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="ill-bowl-sh" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3b1f12" stop-opacity=".2"/>
        <stop offset="100%" stop-color="#3b1f12" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ill-bowl-cer" x1="34" y1="88" x2="144" y2="146" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f4e4d0"/>
        <stop offset="52%" stop-color="#dfb991"/>
        <stop offset="100%" stop-color="#b57c4b"/>
      </linearGradient>
      <linearGradient id="ill-bowl-cream" x1="42" y1="82" x2="132" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fffdf8"/>
        <stop offset="100%" stop-color="#f3dfc1"/>
      </linearGradient>
      <linearGradient id="ill-bowl-handle" x1="118" y1="26" x2="148" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#c98952"/>
        <stop offset="100%" stop-color="#6c391b"/>
      </linearGradient>
    </defs>
    <ellipse cx="88" cy="150" rx="56" ry="12" fill="url(#ill-bowl-sh)"/>
    <!-- Fouet pâtissier incliné -->
    <g class="ill__float">
      <path d="M139 30l-34 38" stroke="url(#ill-bowl-handle)" stroke-width="9" stroke-linecap="round"/>
      <path d="M139 30l-34 38" stroke="#3b1f12" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M105 68c-10 4-22 14-26 26 9 6 24 4 32-8 5-7 3-14-6-18Z" stroke="#3b1f12" stroke-width="1.8" fill="#f9efe2" fill-opacity=".4"/>
      <path d="M104 69c-4 9-12 20-21 26M105 70c1 9-4 19-12 25M103 69c-11 2-20 11-24 21" stroke="#6f3c1d" stroke-width="1.4" stroke-linecap="round"/>
    </g>
    <!-- Pâte crémeuse qui dépasse du bol -->
    <path d="M36 92c12-10 34-12 52-10 22 2 40 4 54 10-12 10-32 14-54 14s-40-4-52-14Z" fill="url(#ill-bowl-cream)" stroke="#3b1f12" stroke-width="1.8"/>
    <path d="M52 87c11-4 28-5 42-2" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
    <!-- Corps du bol en céramique -->
    <path d="M32 92h114c0 34-24 54-57 54S32 126 32 92Z" fill="url(#ill-bowl-cer)" stroke="#3b1f12" stroke-width="2" stroke-linejoin="round"/>
    <!-- Bande décorative artisanale sur le bol -->
    <path d="M37 110c16 6 35 9 52 9s36-3 52-9" stroke="#fff7ec" stroke-width="4" stroke-linecap="round" opacity=".65"/>
    <path d="M40 118c15 5 33 7 49 7s34-2 49-7" stroke="#7c4724" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>
    <!-- Pied du bol -->
    <path d="M62 145h54l-4 7H66l-4-7Z" fill="#9c6336" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Petites touches de farine / beurre -->
    <circle cx="44" cy="68" r="4" fill="#fffdf8" stroke="#c8ab89" stroke-width="1.2"/>
    <circle cx="56" cy="57" r="2.5" fill="#dfb991" opacity=".8"/>
    <circle cx="144" cy="76" r="3" fill="#fffdf8" stroke="#c8ab89" stroke-width="1.2"/>
  </svg>`,

  // 3. Tasse de café signature en grès avec latte art cœur & vapeur (Vrai beurre & qualité / Boissons)
  coffeeCup: `<svg class="ill ill--cup" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="ill-cup-sh" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3b1f12" stop-opacity=".2"/>
        <stop offset="100%" stop-color="#3b1f12" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ill-cup-body" x1="36" y1="80" x2="128" y2="140" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fffaf3"/>
        <stop offset="60%" stop-color="#eedbc3"/>
        <stop offset="100%" stop-color="#c9a57e"/>
      </linearGradient>
      <radialGradient id="ill-cup-coffee" cx="46%" cy="46%" r="58%">
        <stop offset="0%" stop-color="#c78348"/>
        <stop offset="65%" stop-color="#7c431f"/>
        <stop offset="100%" stop-color="#45210e"/>
      </radialGradient>
    </defs>
    <ellipse cx="88" cy="150" rx="64" ry="13" fill="url(#ill-cup-sh)"/>
    <!-- Soucoupe -->
    <ellipse cx="88" cy="140" rx="60" ry="15" fill="#f2e3d0" stroke="#3b1f12" stroke-width="1.8"/>
    <ellipse cx="88" cy="139" rx="38" ry="8" stroke="#bda080" stroke-width="1.2" opacity=".7"/>
    <!-- Anse -->
    <path d="M126 93c14 0 22 7 22 18s-9 19-24 19" stroke="#3b1f12" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M126 93c14 0 22 7 22 18s-9 19-24 19" stroke="#f4e5d2" stroke-width="4.8" stroke-linecap="round"/>
    <!-- Tasse -->
    <path d="M40 84h90v18c0 24-18 39-45 39S40 126 40 102V84Z" fill="url(#ill-cup-body)" stroke="#3b1f12" stroke-width="2" stroke-linejoin="round"/>
    <!-- Surface café + latte art cœur -->
    <ellipse cx="85" cy="84" rx="45" ry="14" fill="url(#ill-cup-coffee)" stroke="#3b1f12" stroke-width="1.8"/>
    <path d="M85 91c-6-4.2-12-8.2-10.5-12 1-2.6 4.8-3.2 7.5-1.2 1.4 1 2.4 2.2 3 3.4.6-1.2 1.6-2.4 3-3.4 2.7-2 6.5-1.4 7.5 1.2 1.5 3.8-4.5 7.8-10.5 12Z" fill="#fff9f0" opacity=".94"/>
    <!-- Reflet céramique -->
    <path d="M51 100c0 12 4 21 11 27" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>
    <!-- Grains de café posés sur la soucoupe -->
    <g transform="translate(130 132) rotate(22)">
      <ellipse cx="0" cy="0" rx="8" ry="5.5" fill="#6b3719" stroke="#3b1f12" stroke-width="1.5"/>
      <path d="M-6 0c3-2 9 2 12 0" stroke="#e4c39c" stroke-width="1.2" stroke-linecap="round"/>
    </g>
    <g transform="translate(41 135) rotate(-18)">
      <ellipse cx="0" cy="0" rx="7" ry="4.8" fill="#5a2c13" stroke="#3b1f12" stroke-width="1.5"/>
      <path d="M-5 0c2.5 1.5 7.5-1.5 10 0" stroke="#e4c39c" stroke-width="1.1" stroke-linecap="round"/>
    </g>
    <!-- Vapeur aromatique animée -->
    <g class="ill__steam" stroke="#b47a4b" stroke-width="2" stroke-linecap="round">
      <path d="M68 62c-5-8 5-16 0-25" opacity=".75"/>
      <path d="M86 58c-5-10 5-18 0-28" opacity=".95"/>
      <path d="M104 63c-4-8 4-15 0-23" opacity=".68"/>
    </g>
  </svg>`,

  // 4. Rameau botanique & cœur chaleureux du café (Ambiance chaleureuse)
  botanicalCafe: `<svg class="ill ill--cafe" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="ill-cafe-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f2cf9a" stop-opacity=".6"/>
        <stop offset="100%" stop-color="#f2cf9a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ill-cafe-leaf1" x1="36" y1="74" x2="90" y2="128" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#a4b67c"/>
        <stop offset="100%" stop-color="#5d7341"/>
      </linearGradient>
      <linearGradient id="ill-cafe-leaf2" x1="146" y1="68" x2="96" y2="128" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#d79b5c"/>
        <stop offset="100%" stop-color="#9e5a29"/>
      </linearGradient>
      <radialGradient id="ill-cafe-heart" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#e78a7c"/>
        <stop offset="100%" stop-color="#a83e3b"/>
      </radialGradient>
    </defs>
    <circle cx="90" cy="92" r="64" fill="url(#ill-cafe-glow)"/>
    <!-- Rameaux botaniques -->
    <path d="M90 148c-2-28-14-56-38-76" stroke="#3b1f12" stroke-width="2" stroke-linecap="round"/>
    <path d="M90 148c2-30 16-58 40-76" stroke="#3b1f12" stroke-width="2" stroke-linecap="round"/>
    <!-- Feuilles gauche -->
    <path d="M72 114c-20-4-34-16-36-34 18-2 32 10 36 34Z" fill="url(#ill-cafe-leaf1)" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M62 88c-14-12-18-26-12-40 16 4 22 20 12 40Z" fill="url(#ill-cafe-leaf1)" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Feuilles droite -->
    <path d="M108 114c20-4 34-16 36-34-18-2-32 10-36 34Z" fill="url(#ill-cafe-leaf2)" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M118 88c14-12 18-26 12-40-16 4-22 20-12 40Z" fill="url(#ill-cafe-leaf2)" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Cœur artisanal au centre -->
    <g class="ill__float">
      <path d="M90 112c-16-11-31-22-28-37 2-10 13-15 21-8 3.5 3 5.5 6.5 7 10 1.5-3.5 3.5-7 7-10 8-7 19-2 21 8 3 15-12 26-28 37Z" fill="url(#ill-cafe-heart)" stroke="#3b1f12" stroke-width="2" stroke-linejoin="round"/>
      <path d="M74 75c1-5 6-7 10-4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
    </g>
    <!-- Baies de caféier & étoiles -->
    <circle cx="90" cy="44" r="4" fill="#d59452" stroke="#3b1f12" stroke-width="1.4"/>
    <circle cx="77" cy="49" r="2.8" fill="#b8424a"/>
    <circle cx="103" cy="49" r="2.8" fill="#b8424a"/>
  </svg>`,

  // 5. Enveloppe & petit mot WhatsApp scellé à la cire (Étape 1 — Écrivez-nous sur WhatsApp)
  whatsappNote: `<svg class="ill ill--note" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="ill-note-sh" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3b1f12" stop-opacity=".18"/>
        <stop offset="100%" stop-color="#3b1f12" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ill-note-card" x1="34" y1="44" x2="146" y2="132" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fffdf8"/>
        <stop offset="100%" stop-color="#f0dfc8"/>
      </linearGradient>
      <radialGradient id="ill-note-seal" cx="38%" cy="34%" r="65%">
        <stop offset="0%" stop-color="#39a262"/>
        <stop offset="100%" stop-color="#196638"/>
      </radialGradient>
    </defs>
    <ellipse cx="90" cy="146" rx="56" ry="12" fill="url(#ill-note-sh)"/>
    <!-- Bulle / carte de commande pâtissière -->
    <g class="ill__float">
      <path d="M36 60c0-11 9-20 20-20h68c11 0 20 9 20 20v48c0 11-9 20-20 20H76l-24 17 5-17h-1c-11 0-20-9-20-20V60Z" fill="url(#ill-note-card)" stroke="#3b1f12" stroke-width="2" stroke-linejoin="round"/>
      <!-- Lignes manuscrites du gâteau -->
      <path d="M56 66h46M56 80h66M56 94h38" stroke="#b47a4b" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
      <!-- Petit tampon / sceau vert WhatsApp -->
      <circle cx="128" cy="116" r="22" fill="url(#ill-note-seal)" stroke="#3b1f12" stroke-width="2"/>
      <circle cx="128" cy="116" r="16.5" stroke="#fff8ef" stroke-width="1.2" stroke-dasharray="2.5 2.5" opacity=".7"/>
      <path d="M121 116.5l4.8 4.8 9.7-10.3" stroke="#fff8ef" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- Petites étoiles dorées -->
    <path d="M36 42l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z" fill="#d59452"/>
    <circle cx="148" cy="48" r="3" fill="#d59452" opacity=".7"/>
  </svg>`,

  // 6. Gâteau artisanal sur pied en porcelaine avec glaçage coulant & baies (Étape 3 & fallback 3D)
  tieredCake: `<svg class="ill ill--cake" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="ill-cake-sh" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3b1f12" stop-opacity=".22"/>
        <stop offset="100%" stop-color="#3b1f12" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ill-cake-stand" x1="40" y1="126" x2="140" y2="156" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fffdf8"/>
        <stop offset="60%" stop-color="#eddcc6"/>
        <stop offset="100%" stop-color="#cbb092"/>
      </linearGradient>
      <linearGradient id="ill-cake-sponge" x1="44" y1="76" x2="136" y2="124" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f3d2a4"/>
        <stop offset="50%" stop-color="#d79b5c"/>
        <stop offset="100%" stop-color="#9e5d2c"/>
      </linearGradient>
      <linearGradient id="ill-cake-ganache" x1="44" y1="62" x2="136" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#7c4727"/>
        <stop offset="100%" stop-color="#3d1e0e"/>
      </linearGradient>
      <radialGradient id="ill-cake-berry" cx="35%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#eb6d6b"/>
        <stop offset="100%" stop-color="#96232e"/>
      </radialGradient>
    </defs>
    <ellipse cx="90" cy="154" rx="54" ry="11" fill="url(#ill-cake-sh)"/>
    <!-- Présentoir sur pied en porcelaine -->
    <path d="M74 134h32l4 15c0 3-8 6-20 6s-20-3-20-6l4-15Z" fill="url(#ill-cake-stand)" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <ellipse cx="90" cy="129" rx="58" ry="12" fill="url(#ill-cake-stand)" stroke="#3b1f12" stroke-width="1.8"/>
    <!-- Corps du gâteau (couches biscuit + crème) -->
    <path d="M46 78h88v45c0 6-20 11-44 11s-44-5-44-11V78Z" fill="url(#ill-cake-sponge)" stroke="#3b1f12" stroke-width="2" stroke-linejoin="round"/>
    <!-- Couche de crème mascarpone au milieu -->
    <path d="M47 102c14 5 29 7 43 7s29-2 43-7v9c-14 5-29 7-43 7s-29-2-43-7v-9Z" fill="#fff8ee" stroke="#3b1f12" stroke-width="1.4"/>
    <!-- Glaçage chocolat coulant -->
    <path d="M46 78c0-7 20-12 44-12s44 5 44 12v11c-4 2-7 12-12 12s-6-10-12-9-6 15-12 15-7-12-13-12-6 13-12 13-7-11-12-11-7 7-11 4c-3-2-4-8-4-13Z" fill="url(#ill-cake-ganache)" stroke="#3b1f12" stroke-width="1.8" stroke-linejoin="round"/>
    <ellipse cx="90" cy="76" rx="43" ry="10.5" fill="#6b3a1e" stroke="#3b1f12" stroke-width="1.6"/>
    <!-- Rosettes de crème pochée -->
    <g fill="#fff8ef" stroke="#3b1f12" stroke-width="1.5">
      <circle cx="62" cy="73" r="8"/>
      <circle cx="118" cy="73" r="8"/>
      <circle cx="77" cy="68" r="8.5"/>
      <circle cx="103" cy="68" r="8.5"/>
    </g>
    <!-- Baies fraîches & feuille de menthe au sommet -->
    <path d="M90 61c8-10 20-12 24-4-8 6-18 8-24 4Z" fill="#7d9458" stroke="#3b1f12" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M90 61c-8-10-20-12-24-4 8 6 18 8 24 4Z" fill="#92aa6a" stroke="#3b1f12" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="90" cy="56" r="10" fill="url(#ill-cake-berry)" stroke="#3b1f12" stroke-width="1.8"/>
    <circle cx="79" cy="63" r="7.5" fill="url(#ill-cake-berry)" stroke="#3b1f12" stroke-width="1.6"/>
    <circle cx="101" cy="63" r="7.5" fill="url(#ill-cake-berry)" stroke="#3b1f12" stroke-width="1.6"/>
    <!-- Reflets brillants sur les baies -->
    <circle cx="87" cy="52.5" r="2.2" fill="#fff" opacity=".85"/>
    <circle cx="77" cy="60.5" r="1.6" fill="#fff" opacity=".8"/>
    <circle cx="99" cy="60.5" r="1.6" fill="#fff" opacity=".8"/>
    <!-- Scintillements dorés -->
    <path d="M32 54l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#d59452"/>
    <path d="M148 48l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" fill="#d59452" opacity=".8"/>
  </svg>`,

  // 7. Ornement éditorial fin (grain de café & feuilles entre sections)
  ornament: `<svg class="ill-orn" viewBox="0 0 240 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M12 14h78M150 14h78" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".32"/>
    <path d="M104 14c-6-6-13-7-17-2 5 5 12 6 17 2ZM136 14c6-6 13-7 17-2-5 5-12 6-17 2Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" opacity=".6"/>
    <ellipse cx="120" cy="14" rx="9" ry="6" fill="#b47a4b" fill-opacity=".22" stroke="currentColor" stroke-width="1.4"/>
    <path d="M113 14c4-2.4 10 2.4 14 0" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`,
};

const illustration = (name) => ILLUSTRATIONS[name] || '';

module.exports = { ILLUSTRATIONS, illustration };

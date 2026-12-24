/*
 * Полуреалистичные SVG-персонажи игры.
 * Разметка вставляется в группы #victim и #socrates из game.js.
 * Классы .leg-back/.leg-front/.arm-back/.arm-front и вложенные
 * .hip/.knee/.foot/.shoulder/.elbow используются для анимации.
 */
window.GAME_CHARACTERS = {
  victim: `
    <defs>
      <linearGradient id="athSkinGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#edc09b"/>
        <stop offset="0.55" stop-color="#dba67e"/>
        <stop offset="1" stop-color="#b97d57"/>
      </linearGradient>
      <linearGradient id="athTunicGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#5f8fab"/>
        <stop offset="0.55" stop-color="#3f708c"/>
        <stop offset="1" stop-color="#294f68"/>
      </linearGradient>
      <linearGradient id="athCloakGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e7b775"/>
        <stop offset="0.55" stop-color="#cb9158"/>
        <stop offset="1" stop-color="#a16a3d"/>
      </linearGradient>
      <linearGradient id="athHairGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6f4930"/>
        <stop offset="0.55" stop-color="#4a301f"/>
        <stop offset="1" stop-color="#302013"/>
      </linearGradient>
    </defs>

    <!-- Развевающийся плащ -->
    <path class="ath-cloak" d="M -12 -111 C -28 -112 -44 -95 -52 -68 C -43 -66 -34 -60 -26 -50 C -22 -66 -14 -86 -3 -101 Z" fill="url(#athCloakGrad)" stroke="#7d5433" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M -21 -103 C -32 -92 -39 -80 -44 -68" fill="none" stroke="#f2d09b" stroke-width="1.4" opacity="0.65"/>
    <path d="M -12 -108 C -21 -94 -26 -77 -28 -63" fill="none" stroke="#8d5e36" stroke-width="1.2" opacity="0.65"/>
    <path d="M -35 -89 C -41 -82 -46 -76 -50 -71" fill="none" stroke="#8d5e36" stroke-width="1" opacity="0.45"/>

    <!-- Дальняя рука -->
    <g transform="translate(-15,-110)">
      <g class="arm-back shoulder">
        <path d="M -4.5 0 C -6 6 -5.5 16 -3.5 23 L 3.5 23 C 5.5 16 6 6 4.5 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
        <g transform="translate(0,23)">
          <g class="arm-back elbow">
            <path d="M -4 0 C -5.5 6 -5 15 -3.5 21 L 3.5 21 C 5 15 5.5 6 4 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
            <ellipse cx="0" cy="24" rx="3.8" ry="4.8" fill="#dba57c" stroke="#6f4b37" stroke-width="0.9"/>
            <path d="M -2 26 L -1 29 M 1 26 L 2 29" fill="none" stroke="#8f5c40" stroke-width="0.9" stroke-linecap="round"/>
          </g>
        </g>
      </g>
    </g>

    <!-- Дальняя нога -->
    <g transform="translate(-8,-68)">
      <g class="leg-back hip">
        <path d="M -7 0 C -8 11 -8 24 -6 32 L 6 32 C 8 22 8 11 7 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
        <path d="M 1 4 C 2 13 1 24 0 32" fill="none" stroke="#b67d59" stroke-width="1.1" opacity="0.5"/>
        <g transform="translate(0,32)">
          <g class="leg-back knee">
            <path d="M -5 0 C -7 9 -6 20 -4 28 L 4 28 C 6 20 7 9 5 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
            <path d="M 1 5 C 2 12 1 21 0 27" fill="none" stroke="#b67d59" stroke-width="1" opacity="0.55"/>
            <path d="M -5 19 Q 0 22 5 19 M -4.5 24 Q 0 27 4.5 24" fill="none" stroke="#805435" stroke-width="1.9" stroke-linecap="round"/>
            <g transform="translate(0,28)">
              <g class="leg-back foot">
                <path d="M -5 0 C -7 2 -6 6 -3 8 L 12 8 C 16 7 17 4 14 2 L 4 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1" stroke-linejoin="round"/>
                <path d="M -6 7 C 0 10 9 10 15 8 L 15 10 C 8 12 -2 11 -6 9 Z" fill="#7c4e31"/>
                <path d="M 2 1 L 8 6 M 6 1 L 11 5" fill="none" stroke="#9a6c47" stroke-width="1.5" stroke-linecap="round"/>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>

    <!-- Короткий хитон -->
    <path d="M -13 -112 C -4 -118 8 -118 16 -111 L 20 -92 L 18 -72 L 24 -44 C 14 -39 -3 -38 -17 -44 L -14 -70 L -20 -92 Z" fill="url(#athTunicGrad)" stroke="#203e52" stroke-width="1.45" stroke-linejoin="round"/>
    <path d="M -12 -110 C -3 -102 8 -84 19 -72" fill="none" stroke="#7ca6c0" stroke-width="1.8" opacity="0.45"/>
    <path d="M -3 -107 C -1 -92 0 -72 1 -44" fill="none" stroke="#285168" stroke-width="1.2" opacity="0.8"/>
    <path d="M 8 -106 C 11 -87 12 -66 14 -44" fill="none" stroke="#285168" stroke-width="1.2" opacity="0.8"/>
    <path d="M -5 -99 C 4 -96 11 -97 18 -101" fill="none" stroke="#8db0c5" stroke-width="1.4" opacity="0.5"/>
    <path d="M -4 -86 C 3 -84 11 -85 18 -89" fill="none" stroke="#d8b56a" stroke-width="3"/>
    <path d="M 15 -88 C 17 -90 19 -89 20 -86 C 19 -83 17 -82 15 -84 Z" fill="#d8b56a" stroke="#9d7d47" stroke-width="0.8"/>
    <path d="M -14 -45 C -3 -41 10 -41 23 -46" fill="none" stroke="#8eb0c4" stroke-width="1.4" opacity="0.55"/>
    <path d="M 8 -111 C 10 -112 12 -111 13 -109 C 12 -107 10 -106 8 -107 Z" fill="#d6b166" stroke="#8f723e" stroke-width="0.8"/>
    <!-- маленькая сумочка на поясе -->
    <g transform="translate(16,-75) rotate(8)">
      <path d="M -5 0 L 5 0 L 6 12 Q 0 16 -6 12 Z" fill="#8f5d38" stroke="#5e3d25" stroke-width="1"/>
      <path d="M -5 3 Q 0 6 5 3" fill="none" stroke="#c8925d" stroke-width="1"/>
      <path d="M 0 0 L 0 4" fill="none" stroke="#5e3d25" stroke-width="1"/>
    </g>

    <!-- Ближняя нога -->
    <g transform="translate(9,-68)">
      <g class="leg-front hip">
        <path d="M -7 0 C -8 11 -8 24 -6 32 L 6 32 C 8 22 8 11 7 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
        <path d="M 1 4 C 2 13 1 24 0 32" fill="none" stroke="#b67d59" stroke-width="1.1" opacity="0.5"/>
        <g transform="translate(0,32)">
          <g class="leg-front knee">
            <path d="M -5 0 C -7 9 -6 20 -4 28 L 4 28 C 6 20 7 9 5 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
            <path d="M 1 5 C 2 12 1 21 0 27" fill="none" stroke="#b67d59" stroke-width="1" opacity="0.55"/>
            <path d="M -5 19 Q 0 22 5 19 M -4.5 24 Q 0 27 4.5 24" fill="none" stroke="#805435" stroke-width="1.9" stroke-linecap="round"/>
            <g transform="translate(0,28)">
              <g class="leg-front foot">
                <path d="M -5 0 C -7 2 -6 6 -3 8 L 12 8 C 16 7 17 4 14 2 L 4 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1" stroke-linejoin="round"/>
                <path d="M -6 7 C 0 10 9 10 15 8 L 15 10 C 8 12 -2 11 -6 9 Z" fill="#7c4e31"/>
                <path d="M 2 1 L 8 6 M 6 1 L 11 5" fill="none" stroke="#9a6c47" stroke-width="1.5" stroke-linecap="round"/>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>

    <!-- Ближняя рука -->
    <g transform="translate(15,-109)">
      <g class="arm-front shoulder">
        <path d="M -4.5 0 C -6 6 -5.5 16 -3.5 23 L 3.5 23 C 5.5 16 6 6 4.5 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
        <g transform="translate(0,23)">
          <g class="arm-front elbow">
            <path d="M -4 0 C -5.5 6 -5 15 -3.5 21 L 3.5 21 C 5 15 5.5 6 4 0 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.1"/>
            <ellipse cx="0" cy="24" rx="3.8" ry="4.8" fill="#dba57c" stroke="#6f4b37" stroke-width="0.9"/>
            <path d="M -2 26 L -1 29 M 1 26 L 2 29" fill="none" stroke="#8f5c40" stroke-width="0.9" stroke-linecap="round"/>
          </g>
        </g>
      </g>
    </g>
    <!-- короткий рукав хитона -->
    <path d="M 9 -115 C 13 -120 20 -118 22 -111 C 23 -105 20 -101 15 -99 C 11 -102 9 -108 9 -115 Z" fill="url(#athTunicGrad)" stroke="#203e52" stroke-width="1.2"/>
    <path d="M 12 -104 C 14 -108 16 -111 19 -113" fill="none" stroke="#7ca6c0" stroke-width="1.1" opacity="0.6"/>

    <!-- Шея -->
    <path d="M -1 -124 L 10 -123 L 10 -111 L -1 -114 Z" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="0.9"/>

    <!-- Голова: испуганный молодой афинянин -->
    <g transform="rotate(-3 4 -116)">
      <ellipse cx="4" cy="-134" rx="12.5" ry="14.5" fill="url(#athSkinGrad)" stroke="#6f4b37" stroke-width="1.2"/>
      <path d="M -5 -139 C -2 -146 6 -149 12 -146" fill="none" stroke="#f5d1ad" stroke-width="1.2" opacity="0.7"/>
      <!-- волосы -->
      <path d="M -10 -143 C -9 -155 11 -157 17 -145 C 12 -151 5 -149 0 -143 C -3 -140 -8 -140 -10 -143 Z" fill="url(#athHairGrad)" stroke="#3b281b" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M -10 -143 C -15 -139 -15 -132 -11 -129 C -9 -132 -8 -136 -7 -140 Z" fill="url(#athHairGrad)" stroke="#3b281b" stroke-width="0.9"/>
      <path d="M 12 -148 C 15 -152 18 -151 19 -147 C 17 -148 15 -146 13 -144 Z" fill="url(#athHairGrad)" stroke="#3b281b" stroke-width="0.8"/>
      <path d="M -3 -145 C 1 -149 6 -150 10 -148" fill="none" stroke="#9a6d4c" stroke-width="1.1" opacity="0.7"/>
      <!-- ухо -->
      <ellipse cx="-6.5" cy="-133" rx="2.6" ry="4.3" fill="#d59b72" stroke="#6f4b37" stroke-width="0.9"/>
      <path d="M -7.5 -134 C -6 -135 -5 -134 -5 -132" fill="none" stroke="#aa7452" stroke-width="0.7"/>
      <!-- поднятая бровь -->
      <path d="M 5 -142 C 8.5 -145 12 -144.5 14.5 -141" fill="none" stroke="#3b281b" stroke-width="1.8" stroke-linecap="round"/>
      <!-- глаз -->
      <ellipse cx="10" cy="-137" rx="3.3" ry="3.9" fill="#fffaf0" stroke="#6f4b37" stroke-width="0.9"/>
      <circle cx="11.1" cy="-137" r="1.45" fill="#2c1d14"/>
      <path d="M 6.8 -139.5 C 9 -141.5 12 -141 14 -139" fill="none" stroke="#8a5b3e" stroke-width="0.7" opacity="0.8"/>
      <!-- нос -->
      <path d="M 14 -136 C 17.5 -134 18.5 -130.5 16.5 -128.5" fill="none" stroke="#a56f4e" stroke-width="1.6" stroke-linecap="round"/>
      <!-- открытый рот -->
      <ellipse cx="12" cy="-124" rx="2.5" ry="3.4" fill="#4b2a1e" stroke="#6f4b37" stroke-width="0.9"/>
      <path d="M 10.5 -126.5 C 11.5 -126.7 12.5 -126.5 13.3 -125.8" fill="none" stroke="#b07a59" stroke-width="0.8" stroke-linecap="round"/>
      <!-- щека и румянец -->
      <path d="M 5 -130 C 6 -127.5 8 -126.5 9.5 -127.5" fill="none" stroke="#b17955" stroke-width="1" opacity="0.7"/>
      <!-- пот -->
      <path d="M 0 -147 C -3 -142 -3 -138 0 -138 C 2 -138 2 -142 0 -147 Z" fill="#95c7db" stroke="#5f95ab" stroke-width="0.7"/>
    </g>
  `,

  socrates: `
    <defs>
      <linearGradient id="socSkinGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f4cba7"/>
        <stop offset="0.55" stop-color="#e4af86"/>
        <stop offset="1" stop-color="#c58b64"/>
      </linearGradient>
      <linearGradient id="socRobeGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#faf3e6"/>
        <stop offset="0.55" stop-color="#ebdec8"/>
        <stop offset="1" stop-color="#ceb897"/>
      </linearGradient>
      <linearGradient id="socChitonGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f2e6d2"/>
        <stop offset="0.55" stop-color="#e2d1b6"/>
        <stop offset="1" stop-color="#c8b08c"/>
      </linearGradient>
      <linearGradient id="socRobeShadow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#d8c6a8"/>
        <stop offset="0.6" stop-color="#beaa88"/>
        <stop offset="1" stop-color="#a48e6e"/>
      </linearGradient>
      <linearGradient id="socHairGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fbf7ee"/>
        <stop offset="0.55" stop-color="#e9e1d4"/>
        <stop offset="1" stop-color="#c7beb0"/>
      </linearGradient>
    </defs>

    <!-- Длинный край гиматия, развевающийся сзади -->
    <path class="soc-himation-tail" d="M -16 -111 C -30 -104 -40 -88 -46 -66 C -40 -70 -33 -66 -28 -58 C -25 -48 -21 -39 -16 -32 C -16 -49 -12 -67 -6 -84 Z" fill="url(#socRobeShadow)" stroke="#7d6447" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M -25 -96 C -32 -86 -38 -76 -41 -68" fill="none" stroke="#eee0c8" stroke-width="1.3" opacity="0.65"/>
    <path d="M -18 -79 C -23 -68 -24 -55 -23 -47" fill="none" stroke="#8f7a5c" stroke-width="0.9" opacity="0.55"/>

    <!-- Дальняя рука -->
    <g transform="translate(-17,-111)">
      <g class="arm-back shoulder">
        <path d="M -4.5 0 C -6 6 -5.5 16 -3.5 23 L 3.5 23 C 5.5 16 6 6 4.5 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
        <g transform="translate(0,23)">
          <g class="arm-back elbow">
            <path d="M -4 0 C -5.5 6 -5 15 -3.5 21 L 3.5 21 C 5 15 5.5 6 4 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
            <ellipse cx="0" cy="24" rx="3.8" ry="4.8" fill="#e1a67b" stroke="#6f4e3a" stroke-width="0.9"/>
            <path d="M -2 26 L -1 29 M 1 26 L 2 29" fill="none" stroke="#8c5b3f" stroke-width="0.9" stroke-linecap="round"/>
          </g>
        </g>
      </g>
    </g>

    <!-- Дальняя нога -->
    <g transform="translate(-8,-68)">
      <g class="leg-back hip">
        <path d="M -7 0 C -8 11 -8 24 -6 32 L 6 32 C 8 22 8 11 7 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
        <path d="M 1 4 C 2 13 1 24 0 32" fill="none" stroke="#b27b59" stroke-width="1.1" opacity="0.5"/>
        <g transform="translate(0,32)">
          <g class="leg-back knee">
            <path d="M -5 0 C -7 9 -6 20 -4 28 L 4 28 C 6 20 7 9 5 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
            <path d="M 1 5 C 2 12 1 21 0 27" fill="none" stroke="#b27b59" stroke-width="1" opacity="0.55"/>
            <path d="M -5 19 Q 0 22 5 19 M -4.5 24 Q 0 27 4.5 24" fill="none" stroke="#805435" stroke-width="1.9" stroke-linecap="round"/>
            <g transform="translate(0,28)">
              <g class="leg-back foot">
                <path d="M -5 0 C -7 2 -6 6 -3 8 L 12 8 C 16 7 17 4 14 2 L 4 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1" stroke-linejoin="round"/>
                <path d="M -6 7 C 0 10 9 10 15 8 L 15 10 C 8 12 -2 11 -6 9 Z" fill="#7c4e31"/>
                <path d="M 2 1 L 8 6 M 6 1 L 11 5" fill="none" stroke="#9a6c47" stroke-width="1.5" stroke-linecap="round"/>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>

    <!-- Хитон -->
    <path d="M -15 -113 C -6 -119 8 -119 17 -112 L 21 -94 L 19 -72 L 24 -46 C 15 -41 -2 -40 -16 -46 L -14 -72 L -21 -94 Z" fill="url(#socChitonGrad)" stroke="#7d6447" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M -11 -108 C -3 -100 8 -84 19 -72" fill="none" stroke="#c3ad8b" stroke-width="1.5" opacity="0.75"/>
    <path d="M -8 -92 C -6 -78 -4 -62 -2 -45" fill="none" stroke="#c3ad8b" stroke-width="1.2" opacity="0.65"/>
    <path d="M 9 -98 C 12 -82 13 -64 15 -46" fill="none" stroke="#c3ad8b" stroke-width="1.2" opacity="0.65"/>
    <path d="M -15 -47 C -4 -43 11 -43 22 -48" fill="none" stroke="#b4966d" stroke-width="1.4"/>

    <!-- Гиматий на плечах и груди -->
    <path d="M -20 -111 C -13 -117 5 -119 16 -112 C 23 -106 27 -97 26 -88 C 25 -79 19 -73 11 -71 L -7 -73 C -18 -76 -24 -85 -24 -95 C -24 -103 -23 -108 -20 -111 Z" fill="url(#socRobeGrad)" stroke="#7d6447" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M -19 -108 C -7 -104 7 -92 19 -78" fill="none" stroke="#d7c2a0" stroke-width="1.9"/>
    <path d="M -17 -98 C -8 -92 1 -80 5 -68" fill="none" stroke="#c9b28f" stroke-width="1.3" opacity="0.8"/>
    <path d="M 15 -104 C 20 -94 21 -83 18 -73" fill="none" stroke="#c9b28f" stroke-width="1.3" opacity="0.8"/>
    <path d="M -22 -109 C -14 -115 2 -117 15 -111" fill="none" stroke="#fff7e8" stroke-width="2.2" opacity="0.7"/>
    <path d="M -21 -73 C -7 -68 9 -68 22 -74" fill="none" stroke="#9d8563" stroke-width="1.2" opacity="0.8"/>
    <path d="M -19 -88 C -10 -82 0 -72 7 -65" fill="none" stroke="#bca481" stroke-width="1.2" opacity="0.6"/>

    <!-- Ближняя нога -->
    <g transform="translate(9,-68)">
      <g class="leg-front hip">
        <path d="M -7 0 C -8 11 -8 24 -6 32 L 6 32 C 8 22 8 11 7 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
        <path d="M 1 4 C 2 13 1 24 0 32" fill="none" stroke="#b27b59" stroke-width="1.1" opacity="0.5"/>
        <g transform="translate(0,32)">
          <g class="leg-front knee">
            <path d="M -5 0 C -7 9 -6 20 -4 28 L 4 28 C 6 20 7 9 5 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
            <path d="M 1 5 C 2 12 1 21 0 27" fill="none" stroke="#b27b59" stroke-width="1" opacity="0.55"/>
            <path d="M -5 19 Q 0 22 5 19 M -4.5 24 Q 0 27 4.5 24" fill="none" stroke="#805435" stroke-width="1.9" stroke-linecap="round"/>
            <g transform="translate(0,28)">
              <g class="leg-front foot">
                <path d="M -5 0 C -7 2 -6 6 -3 8 L 12 8 C 16 7 17 4 14 2 L 4 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1" stroke-linejoin="round"/>
                <path d="M -6 7 C 0 10 9 10 15 8 L 15 10 C 8 12 -2 11 -6 9 Z" fill="#7c4e31"/>
                <path d="M 2 1 L 8 6 M 6 1 L 11 5" fill="none" stroke="#9a6c47" stroke-width="1.5" stroke-linecap="round"/>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>

    <!-- Ближняя рука -->
    <g transform="translate(15,-110)">
      <g class="arm-front shoulder">
        <path d="M -4.5 0 C -6 6 -5.5 16 -3.5 23 L 3.5 23 C 5.5 16 6 6 4.5 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
        <g transform="translate(0,23)">
          <g class="arm-front elbow">
            <path d="M -4 0 C -5.5 6 -5 15 -3.5 21 L 3.5 21 C 5 15 5.5 6 4 0 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.1"/>
            <ellipse cx="0" cy="24" rx="3.8" ry="4.8" fill="#e1a67b" stroke="#6f4e3a" stroke-width="0.9"/>
            <path d="M -2 26 L -1 29 M 1 26 L 2 29" fill="none" stroke="#8c5b3f" stroke-width="0.9" stroke-linecap="round"/>
          </g>
        </g>
      </g>
    </g>
    <!-- короткий рукав хитона -->
    <path d="M 9 -116 C 13 -121 20 -119 22 -112 C 23 -106 20 -101 15 -99 C 11 -102 9 -109 9 -116 Z" fill="url(#socChitonGrad)" stroke="#7d6447" stroke-width="1.2"/>
    <path d="M 12 -104 C 14 -108 16 -111 19 -113" fill="none" stroke="#c3ad8b" stroke-width="1.1" opacity="0.6"/>

    <!-- Шея -->
    <path d="M 1 -124 L 10 -123 L 10 -112 L 1 -114 Z" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="0.9"/>

    <!-- Голова Сократа -->
    <g>
      <ellipse cx="4" cy="-136" rx="12.5" ry="14.5" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1.2"/>
      <!-- блик на лысине -->
      <path d="M -4 -148.5 C 0 -150.5 7 -150.5 10 -147.5" fill="none" stroke="#d19a74" stroke-width="1.2" opacity="0.7"/>
      <!-- седые волосы сбоку и сзади -->
      <path d="M -8 -146 C -16 -142 -19 -134 -16 -127 C -13 -129 -11 -133 -10 -138 C -9 -141 -7 -144 -4 -146 Z" fill="url(#socHairGrad)" stroke="#a69c8c" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M -13 -134 C -19 -132 -21 -127 -18 -123 C -15 -125 -13 -129 -12 -133 Z" fill="url(#socHairGrad)" stroke="#a69c8c" stroke-width="0.8"/>
      <path d="M -15 -140 C -20 -138 -22 -134 -20 -130" fill="none" stroke="#d8d0c2" stroke-width="1" opacity="0.8"/>
      <path d="M -5 -142 C -8 -140 -9 -137 -8 -134" fill="none" stroke="#d8d0c2" stroke-width="0.9" opacity="0.7"/>
      <!-- ухо -->
      <ellipse cx="-6.5" cy="-135" rx="2.6" ry="4.4" fill="#dfa57a" stroke="#6f4e3a" stroke-width="0.9"/>
      <path d="M -7.5 -136 C -6 -137 -5 -136 -5 -134" fill="none" stroke="#aa7452" stroke-width="0.7"/>
      <!-- морщины -->
      <path d="M 1 -146 C 4 -147 8 -147 11 -145" fill="none" stroke="#b47e59" stroke-width="0.8" opacity="0.7"/>
      <path d="M 2 -142.5 C 4.5 -143.5 7 -143.5 9.5 -142.5" fill="none" stroke="#b47e59" stroke-width="0.7" opacity="0.6"/>
      <!-- бровь -->
      <path d="M 3 -140 C 6 -143 10 -142.5 13 -139.5" fill="none" stroke="#f4eee2" stroke-width="2.2" stroke-linecap="round"/>
      <!-- глаз -->
      <path d="M 5.5 -137.5 C 7.5 -140 11 -140 13.5 -137.5 C 11 -135.5 8 -135.5 5.5 -137.5 Z" fill="#fff8ed" stroke="#6f4e3a" stroke-width="0.9"/>
      <circle cx="10.8" cy="-137.4" r="1.4" fill="#3b2a1e"/>
      <path d="M 6 -138.5 C 8.5 -141 11.5 -141 14 -138.5" fill="none" stroke="#a87654" stroke-width="0.7" opacity="0.7"/>
      <!-- нос -->
      <path d="M 13 -138 C 17 -136 20 -132 18.5 -129 C 17.5 -127.5 15 -127.5 13 -128.5" fill="url(#socSkinGrad)" stroke="#6f4e3a" stroke-width="1" stroke-linejoin="round"/>
      <!-- щека -->
      <path d="M 5 -128.5 C 8 -126.5 11 -126.5 13 -129" fill="none" stroke="#b07a58" stroke-width="1" opacity="0.8"/>
      <!-- усы и борода -->
      <path d="M 14.5 -129.5 C 12 -127.5 9 -127.5 7 -129.5" fill="none" stroke="#f3ede1" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M -8 -133 C -14 -125 -15 -116 -11 -108 C -8 -103 -4 -102 -1 -97 C 2 -101 5 -103 9 -103 C 13 -103 17 -107 20 -112 C 24 -118 25 -125 22 -132 C 19 -127 15 -129 12 -133 C 9 -129 5 -129 2 -133 C -2 -129 -5 -129 -8 -133 Z" fill="url(#socHairGrad)" stroke="#a69c8c" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M 11 -126.5 C 12 -125.8 13.5 -125.8 14.5 -126.5" fill="none" stroke="#6f5040" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M -5 -110 C -2 -106 2 -104 6 -105" fill="none" stroke="#b8ae9d" stroke-width="0.9"/>
      <path d="M 4 -109 C 8 -106 12 -106 16 -109" fill="none" stroke="#b8ae9d" stroke-width="0.9"/>
      <path d="M 12 -101 C 14 -104 18 -105 21 -103" fill="none" stroke="#b8ae9d" stroke-width="0.8"/>
      <path d="M 13 -118 C 14 -113 14 -108 12 -104" fill="none" stroke="#f7f2e7" stroke-width="1.1" opacity="0.8"/>
      <path d="M -2 -112 C 1 -108 4 -106 7 -105" fill="none" stroke="#f7f2e7" stroke-width="0.9" opacity="0.7"/>
      <path d="M -4 -102 C 2 -98 9 -98 15 -102" fill="none" stroke="#958c7d" stroke-width="1" opacity="0.45"/>
    </g>
  `,
};

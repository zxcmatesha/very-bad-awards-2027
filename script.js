// VERY BAD AWARDS 2027 — номинации и локальное голосование
// Голоса сохраняются в браузере. Для общего голосования позже подключим Supabase.

const nominations = [
  {
    title: "ГЕНИЙ ГОДА 2027",
    main: true,
    icon: "crown",
    description: "За интеллект, игровые решения и самые выдающиеся выступления в течение года.",
    candidates: ["Gh0ste1337", "Meloy", "царь", "faDICK", "MateSh", "howmadeit"]
  },
  {
    title: "ХАЙЛАЙТ ГОДА",
    icon: "highlight",
    description: "За самый яркий и зрелищный игровой момент, который хочется пересматривать.",
    candidates: [],
    emptyMessage: "Видео и номинанты появятся здесь позже."
  },
  {
    title: "НТ ГОДА",
    icon: "nt",
    description: "За самый обидный момент, когда победа была почти в руках, но игрок проиграл ситуацию.",
    candidates: [],
    emptyMessage: "Номинантов добавим позже."
  },
  {
    title: "ЛОУТАБ ГОДА",
    icon: "lowtab",
    description: "За игрока, который чаще всего оказывался в самом низу таблицы результатов.",
    candidates: ["Hotl", "faDICK", "NEKKI4", "Meloy", "Ekoz"]
  },
  {
    title: "НЕСТАБИЛЬНОСТЬ ГОДА",
    icon: "unstable",
    description: "За самые непредсказуемые результаты: от великолепной игры до полного провала.",
    candidates: ["Gh0ste1337", "царь", "faDICK", "MateSh"]
  },
  {
    title: "ЭДИТ ГОДА",
    icon: "edit",
    description: "За лучший монтаж, самый стильный эдит и запоминающийся ролик по CS2.",
    candidates: [],
    videos: [
      {
        title: "ЭДИТ #1",
        fileName: "0520 (1).mp4",
        src: "https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0520%20%281%29.mp4"
      },
      {
        title: "ЭДИТ #2",
        fileName: "0527(2).mp4",
        src: "https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0527%282%29.mp4"
      },
      {
        title: "ЭДИТ #3",
        fileName: "0826 (1).mp4",
        src: "https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0826%20%281%29.mp4"
      },
      {
        title: "ЭДИТ #4",
        fileName: "0920(1).mp4",
        src: "https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-videos1/edits/0920%281%29.mp4"
      }
    ]
  },
  {
    title: "АВП ГОДА",
    icon: "awp",
    description: "За лучшую игру с AWP, точность и самые впечатляющие снайперские раунды.",
    candidates: ["Gh0ste1337", "howmadeit", "ЦАРЬ"]
  },
  {
    title: "АК-47 ГОДА",
    icon: "ak",
    description: "За лучшую игру с калашом, контроль стрельбы и красивые фраги.",
    candidates: ["ЦАРЬ", "howmadeit", "MateSh", "hotl"]
  },
  {
    title: "ДИГЛ ГОДА",
    icon: "deagle",
    description: "За самые эффектные выстрелы, хедшоты и красивые моменты с Desert Eagle.",
    candidates: ["Meloy", "faDICK", "MateSh"]
  },
  {
    title: "ТУРНИР ГОДА",
    icon: "trophy",
    description: "За самый интересный, запоминающийся и значимый турнир года.",
    candidates: ["Astryx CUP", "ARXMAJOR", "SVINIE-KOPITOCHKI-MAJOR"]
  },
  {
    title: "ПРОРЫВ ГОДА",
    icon: "rocket",
    description: "За игрока, который сильнее всех прогрессировал и неожиданно вышел на новый уровень.",
    candidates: ["Meloy", "Ekoz", "царь", "Hotl", "NEKKI4"]
  },
  {
    title: "ПАРА ГОДА",
    icon: "heart",
    description: "За самую сыгранную, эффективную и запоминающуюся пару игроков.",
    candidates: ["АЛИСА + faDICK", "АЛИСА + Meloy", "АЛИСА + howmadeit"]
  }
];

const nominationGrid = document.getElementById("nominationGrid");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const candidateList = document.getElementById("candidateList");
const closeModalButton = document.getElementById("closeModal");
const voteStatus = document.getElementById("voteStatus");

// Новое имя ключа не даст старым тестовым голосам попасть в другие номинации.
const VOTE_STORAGE_KEY = "veryBadVotes2027_final";

function loadVotes() {
  try {
    const savedVotes = localStorage.getItem(VOTE_STORAGE_KEY);
    return savedVotes ? JSON.parse(savedVotes) : {};
  } catch (error) {
    console.warn("Не удалось прочитать сохранённые голоса:", error);
    return {};
  }
}

let votes = loadVotes();

function setModalDescription(index, hint = "") {
  if (!modalDescription) return;
  const nomination = nominations[index];
  const explanation = nomination?.description || "";
  modalDescription.textContent = [explanation, hint].filter(Boolean).join(" ");
}

function saveVotes() {
  try {
    localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(votes));
  } catch (error) {
    alert("Браузер не смог сохранить голос. Проверь настройки хранения данных.");
    console.error("Не удалось сохранить голос:", error);
  }
}

function createCrown() {
  return `
    <div class="main-crown" aria-hidden="true">
      <svg viewBox="0 0 300 180">
        <defs>
          <linearGradient id="crownGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff0bd"/>
            <stop offset="32%" stop-color="#ffb05a"/>
            <stop offset="67%" stop-color="#ff681f"/>
            <stop offset="100%" stop-color="#8f260b"/>
          </linearGradient>
          <linearGradient id="crownEdge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ffca87" stop-opacity="0.2"/>
            <stop offset="50%" stop-color="#fff0bd"/>
            <stop offset="100%" stop-color="#ff8b38" stop-opacity="0.25"/>
          </linearGradient>
          <filter id="crownGlow">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="150" cy="145" rx="112" ry="15"
          fill="none" stroke="#ff9b4b" stroke-opacity="0.48" stroke-width="1.5"/>
        <path d="M45 125 L25 40 L95 83 L150 15 L205 83 L275 40 L255 125 Z"
          fill="url(#crownGradient)" stroke="#ffd18a" stroke-width="3" filter="url(#crownGlow)"/>
        <path d="M45 125 H255 L240 150 H60 Z"
          fill="#c94c16" stroke="#ffb45c" stroke-width="3"/>
        <path d="M58 132 H242 M68 141 H232"
          stroke="url(#crownEdge)" stroke-width="2" fill="none"/>
        <path d="M45 40 L95 83 L150 15 L205 83 L255 40"
          fill="none" stroke="#fff0bd" stroke-opacity="0.65" stroke-width="2"/>
        <circle cx="25" cy="37" r="7" fill="#ffe2a5"/>
        <circle cx="150" cy="15" r="8" fill="#fff0bd"/>
        <circle cx="275" cy="37" r="7" fill="#ffe2a5"/>
      </svg>
    </div>
  `;
}

function createNominationIcon(iconName) {
  const commonDefs = `
    <defs>
      <linearGradient id="metal-${iconName}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="32%" stop-color="#c6c8cf"/>
        <stop offset="68%" stop-color="#777b85"/>
        <stop offset="100%" stop-color="#343740"/>
      </linearGradient>
      <linearGradient id="orange-${iconName}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff0c8"/>
        <stop offset="35%" stop-color="#ffb45c"/>
        <stop offset="72%" stop-color="#f47722"/>
        <stop offset="100%" stop-color="#8d3c13"/>
      </linearGradient>
      <linearGradient id="wood-${iconName}" x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#ffd39b"/>
        <stop offset="28%" stop-color="#bd783e"/>
        <stop offset="65%" stop-color="#8e4d27"/>
        <stop offset="100%" stop-color="#482719"/>
      </linearGradient>
      <radialGradient id="shine-${iconName}" cx="32%" cy="22%" r="78%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".85"/>
        <stop offset="42%" stop-color="#ffffff" stop-opacity=".14"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <filter id="shadow-${iconName}" x="-35%" y="-35%" width="170%" height="180%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur"/>
        <feOffset dy="7" dx="2" result="offset"/>
        <feColorMatrix in="offset" type="matrix" values="0 0 0 0 0.02 0 0 0 0 0.02 0 0 0 0 0.03 0 0 0 .65 0" result="shade"/>
        <feMerge><feMergeNode in="shade"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>`;

  const drawings = {
    highlight: `<g filter="url(#shadow-highlight)">
      <path d="M22 104 L61 69 L88 88 L145 30 L131 28 L132 14 L181 13 L178 62 L163 61 L164 45 L91 116 L63 96 L32 126 Z" fill="#252932" opacity=".8" transform="translate(0 6)"/>
      <path d="M22 104 L61 69 L88 88 L145 30 L131 28 L132 14 L181 13 L178 62 L163 61 L164 45 L91 116 L63 96 L32 126 Z" fill="url(#metal-highlight)" stroke="#f2f3f5" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M28 101 L62 75 L88 93 L145 37" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/>
      <path d="M22 104 L61 69 L88 88 L145 30 L131 28 L132 14 L181 13 L178 62 L163 61 L164 45 L91 116 L63 96 L32 126 Z" fill="url(#shine-highlight)"/>
    </g>`,

    nt: `<g filter="url(#shadow-nt)" transform="rotate(7 108 76)">
      <!-- tilted, disappointed face -->
      <path d="M52 31 Q107 2 157 39 Q184 61 168 111 Q150 145 99 143 Q45 137 34 88 Q27 52 52 31Z" fill="#252832" transform="translate(0 7)"/>
      <path d="M52 25 Q107 -4 157 33 Q184 55 168 105 Q150 139 99 137 Q45 131 34 82 Q27 46 52 25Z" fill="url(#metal-nt)" stroke="#f4f4f6" stroke-width="2.5"/>
      <path d="M49 49 Q63 36 83 48 M119 47 Q139 34 155 48" stroke="#343741" stroke-width="9" stroke-linecap="round" fill="none"/>
      <ellipse cx="72" cy="66" rx="6" ry="10" fill="#24262d"/><ellipse cx="137" cy="65" rx="6" ry="10" fill="#24262d"/>
      <path d="M69 111 Q103 80 140 111" fill="none" stroke="#252832" stroke-width="8" stroke-linecap="round"/>
      <path d="M81 118 Q104 99 127 118" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M151 87 Q164 100 154 116 Q144 107 151 87Z" fill="url(#orange-nt)" stroke="#ffd5ad" stroke-width="1.5"/>
      <path d="M57 30 Q91 8 130 23" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M49 49 Q63 36 83 48 M119 47 Q139 34 155 48" stroke="url(#shine-nt)" stroke-width="3" fill="none"/>
    </g>`,

    lowtab: `<g filter="url(#shadow-lowtab)">
      <path d="M25 42 H60 V119 H25 Z M72 61 H107 V119 H72 Z M119 83 H154 V119 H119 Z" fill="#222630" transform="translate(0 7)"/>
      <path d="M25 42 H60 V119 H25 Z M72 61 H107 V119 H72 Z" fill="url(#metal-lowtab)" stroke="#e4e6eb" stroke-width="2"/>
      <path d="M119 83 H154 V119 H119 Z" fill="url(#orange-lowtab)" stroke="#ffc17a" stroke-width="2"/>
      <path d="M30 47 H54 M77 66 H101 M124 88 H148" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>
      <path d="M35 21 L77 39 L118 61 L164 91 L144 91 M164 91 L160 70" fill="none" stroke="#272b34" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 5)"/>
      <path d="M35 21 L77 39 L118 61 L164 91 L144 91 M164 91 L160 70" fill="none" stroke="url(#orange-lowtab)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,

    unstable: `<g filter="url(#shadow-unstable)">
      <!-- Лист бумаги, слегка повёрнутый на столе -->
      <path d="M37 20 L174 17 L195 119 L55 135 Z" fill="#171a21" transform="translate(0 6)"/>
      <path d="M37 14 L174 11 L195 113 L55 129 Z" fill="#c9cbd0" stroke="#f1f1f3" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M174 11 L180 39 L195 39 Z" fill="#858994" stroke="#f1f1f3" stroke-width="1.5"/>
      <path d="M50 39 L165 36 M54 54 L169 51 M58 111 L181 108" stroke="#8d929c" stroke-opacity=".36" stroke-width="1.5"/>
      <!-- Скомканный след ручки: много раз водим по одному месту -->
      <g transform="translate(113 76) rotate(-8)">
        <path d="M-48 -8 C-36 -39 7 -39 29 -15 C50 9 10 39 -22 22 C-51 6 -29 -28 6 -20 C41 -11 36 28 1 32 C-34 36 -53 3 -23 -16 C5 -35 43 -7 25 17 C7 39 -34 17 -17 -7 C0 -30 34 -9 17 10 C1 29 -22 12 -9 -5 C5 -22 26 -6 12 7 C1 17 -9 8 -2 0"
          fill="none" stroke="#252932" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" transform="translate(1 7)"/>
        <path d="M-48 -8 C-36 -39 7 -39 29 -15 C50 9 10 39 -22 22 C-51 6 -29 -28 6 -20 C41 -11 36 28 1 32 C-34 36 -53 3 -23 -16 C5 -35 43 -7 25 17 C7 39 -34 17 -17 -7 C0 -30 34 -9 17 10 C1 29 -22 12 -9 -5 C5 -22 26 -6 12 7"
          fill="none" stroke="#292d36" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-44 -9 C-31 -34 8 -35 26 -13 C42 7 9 32 -20 20 C-43 5 -25 -23 5 -17 C34 -9 31 24 2 27 C-27 30 -45 2 -20 -13 C4 -29 36 -6 21 14 C6 31 -28 14 -14 -5 C0 -23 27 -6 14 8"
          fill="none" stroke="url(#orange-unstable)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>
        <path d="M-31 -3 C-20 -20 8 -19 16 -4 C24 10 2 20 -13 12 C-25 5 -15 -10 1 -8 C16 -6 15 10 2 13"
          fill="none" stroke="#151820" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <!-- Ручка, которой только что испортили лист -->
      <g transform="translate(164 100) rotate(34)">
        <path d="M0 0 L12 -8 L47 -64 Q51 -70 57 -65 L61 -61 L26 -4 L12 8 Z" fill="#252a34" stroke="#d5d8df" stroke-width="2"/>
        <path d="M47 -64 L57 -78 L66 -72 L61 -61" fill="url(#orange-unstable)" stroke="#ffd0a0" stroke-width="1.5"/>
        <path d="M4 1 L12 8 L-1 15 Z" fill="#151820"/>
        <path d="M19 -12 L48 -59" stroke="#fff" stroke-opacity=".65" stroke-width="2.3" stroke-linecap="round"/>
      </g>
    </g>`,

    edit: `<g filter="url(#shadow-edit)">
      <!-- iconic cheeky troll face, sculpted silver with dark carved grin -->
      <path d="M39 42 Q45 12 91 15 Q142 9 175 39 Q199 62 184 104 Q171 139 117 145 Q59 149 31 112 Q11 83 39 42Z" fill="#20232b" transform="translate(0 7)"/>
      <path d="M39 35 Q45 5 91 8 Q142 2 175 32 Q199 55 184 97 Q171 132 117 138 Q59 142 31 105 Q11 76 39 35Z" fill="url(#metal-edit)" stroke="#f5f5f6" stroke-width="2.8"/>
      <path d="M43 49 Q65 25 88 47 Q69 41 59 61" fill="none" stroke="#24262e" stroke-width="9" stroke-linecap="round"/>
      <path d="M115 46 Q145 22 169 48 Q149 40 136 61" fill="none" stroke="#24262e" stroke-width="9" stroke-linecap="round"/>
      <path d="M48 68 Q66 52 86 69 Q68 66 57 81" fill="none" stroke="#20232b" stroke-width="7" stroke-linecap="round"/>
      <path d="M119 67 Q143 51 164 68 Q146 65 130 81" fill="none" stroke="#20232b" stroke-width="7" stroke-linecap="round"/>
      <path d="M57 88 Q100 58 160 85 Q175 96 160 113 Q124 139 73 119 Q48 109 57 88Z" fill="#20232b" stroke="#101116" stroke-width="4"/>
      <path d="M65 89 Q105 73 154 87 Q143 98 126 100 Q92 101 65 89Z" fill="#f5f5f6" stroke="#aeb1b9" stroke-width="2"/>
      <path d="M69 108 Q111 122 153 103 Q146 125 112 129 Q82 128 69 108Z" fill="#f5f5f6" stroke="#aeb1b9" stroke-width="2"/>
      <path d="M84 88 L88 100 M103 84 L105 100 M123 84 L121 100 M142 86 L137 99 M84 111 L88 122 M105 115 L106 127 M127 112 L125 124" stroke="#8e929c" stroke-width="2.3"/>
      <path d="M45 77 Q28 66 34 53 M174 77 Q194 67 190 50" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
      <path d="M43 34 Q73 7 110 16 Q157 9 178 39" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="4" stroke-linecap="round"/>
    </g>`,

    awp: `<g filter="url(#shadow-awp)" transform="rotate(-3 110 76)">
      <!-- AWP: long barrel, prominent scope, bolt handle and heavy stock -->
      <path d="M14 83 L21 65 L54 58 L73 62 L88 56 L150 57 L169 62 L210 62 L210 77 L168 77 L151 83 L87 83 L68 91 L40 100 L17 96 Z" fill="#20232b" transform="translate(0 7)"/>
      <path d="M14 76 L21 58 L54 51 L73 55 L88 49 L150 50 L169 55 L210 55 L210 70 L168 70 L151 76 L87 76 L68 84 L40 93 L17 89 Z" fill="url(#metal-awp)" stroke="#f3f4f6" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M15 58 L42 47 L67 51 L75 62 L65 78 L38 88 L18 83Z" fill="url(#orange-awp)" stroke="#ffd09b" stroke-width="2"/>
      <path d="M78 48 L83 36 Q88 30 98 30 H139 Q149 30 153 39 L153 50 Z" fill="#262a33" stroke="#f2f3f5" stroke-width="2.5"/>
      <path d="M86 29 H145 Q153 29 153 38 V44 H82 V37 Q82 29 86 29Z" fill="url(#orange-awp)" stroke="#ffe0bd" stroke-width="2"/>
      <path d="M92 25 H143 M96 21 H139" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>
      <path d="M103 44 V52 M137 44 V52" stroke="#bfc2c9" stroke-width="5"/>
      <path d="M150 59 H209 V66 H150Z" fill="url(#metal-awp)" stroke="#fff" stroke-width="1.5"/>
      <path d="M209 58 H220 V67 H209Z" fill="url(#orange-awp)" stroke="#ffd09b" stroke-width="1.5"/>
      <path d="M104 76 L111 104 L128 104 L135 76Z" fill="url(#metal-awp)" stroke="#e9eaee" stroke-width="2"/>
      <path d="M103 82 Q95 87 101 94" fill="none" stroke="#252832" stroke-width="5"/>
      <path d="M105 87 H116 L120 91" fill="none" stroke="#ffbf7d" stroke-width="3" stroke-linecap="round"/>
      <path d="M23 63 L42 55 L62 59 M158 56 H204" stroke="#fff" stroke-opacity=".72" stroke-width="2.5" fill="none"/>
    </g>`,

    ak: `<g filter="url(#shadow-ak)" transform="rotate(-3 110 75)">
      <!-- AK-47: wooden buttstock, receiver, gas tube and curved magazine -->
      <path d="M9 74 L18 61 L55 58 L72 65 L83 58 L137 58 L151 62 L207 62 L207 74 L153 74 L138 81 L86 81 L72 89 L54 83 L18 86 L9 80Z" fill="#20232b" transform="translate(0 7)"/>
      <path d="M9 67 L18 54 L55 51 L72 58 L83 51 L137 51 L151 55 L207 55 L207 67 L153 67 L138 74 L86 74 L72 82 L54 76 L18 79 L9 73Z" fill="url(#orange-ak)" stroke="#f4c18a" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M9 57 L18 51 L50 49 L64 56 L54 68 L18 71 L8 66Z" fill="url(#wood-ak)" stroke="#f0c08b" stroke-width="2"/>
      <path d="M81 53 L135 53 L148 59 L147 71 L85 71 L76 64Z" fill="url(#orange-ak)" stroke="#ffe0b4" stroke-width="1.5"/>
      <path d="M150 58 H210 V64 H150Z" fill="url(#metal-ak)" stroke="#fff" stroke-width="1.5"/>
      <path d="M208 57 H219 V65 H208Z" fill="url(#metal-ak)" stroke="#fff" stroke-width="1.2"/>
      <path d="M82 72 L93 87 L111 88 L108 119 Q105 128 94 122 L78 85Z" fill="url(#wood-ak)" stroke="#e7b27c" stroke-width="2.2"/>
      <path d="M118 73 Q131 77 136 90 L132 121 Q127 132 116 126 L108 91 Q108 79 118 73Z" fill="url(#metal-ak)" stroke="#f1f1f3" stroke-width="2.3"/>
      <path d="M114 82 Q121 91 120 102" stroke="#292b32" stroke-width="3" fill="none"/>
      <path d="M81 50 L84 42 H141 L145 50" fill="url(#metal-ak)" stroke="#f5f5f6" stroke-width="1.8"/>
      <path d="M83 43 H142" stroke="#fff" stroke-opacity=".72" stroke-width="2.3"/>
      <path d="M28 56 L50 54 M91 56 H135 M156 59 H203" stroke="#fff5e7" stroke-opacity=".65" stroke-width="2" fill="none"/>
    </g>`,

    deagle: `<g filter="url(#shadow-deagle)" transform="rotate(-4 110 77)">
      <!-- Desert Eagle: oversized squared slide and steep grip -->
      <path d="M27 50 H165 L185 59 L185 76 H119 L113 89 L98 130 L68 130 L80 88 H42 L27 76Z" fill="#20232b" transform="translate(0 7)"/>
      <path d="M27 43 H165 L185 52 L185 69 H119 L113 82 L98 123 L68 123 L80 81 H42 L27 69Z" fill="url(#metal-deagle)" stroke="#f4f5f6" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M34 47 H159 L173 54 H34Z" fill="#fff" opacity=".56"/>
      <path d="M157 47 H184 V61 H157Z" fill="url(#orange-deagle)" stroke="#ffd5a7" stroke-width="1.8"/>
      <path d="M80 81 H115 L109 91 H79Z" fill="#252832" stroke="#d5d7dc" stroke-width="1.8"/>
      <path d="M91 82 Q119 81 120 101 Q115 115 99 112" fill="none" stroke="#272a32" stroke-width="6"/>
      <path d="M68 83 L97 85 L85 119 L70 116Z" fill="url(#wood-deagle)" stroke="#e9b77f" stroke-width="2"/>
      <path d="M71 91 L89 96 M68 102 L85 107" stroke="#ffe0b7" stroke-opacity=".45" stroke-width="2"/>
      <path d="M39 57 H68 M74 57 H116" stroke="#fff" stroke-opacity=".68" stroke-width="2.5"/>
      <path d="M47 40 H62 V45 H47Z M151 39 H166 V44 H151Z" fill="url(#metal-deagle)" stroke="#fff" stroke-width="1.5"/>
      <circle cx="145" cy="60" r="3" fill="#252832"/>
    </g>`,

    trophy: `<g filter="url(#shadow-trophy)">
      <path d="M66 26 H134 V64 Q134 101 100 109 Q66 101 66 64 Z" fill="#272a32" transform="translate(0 7)"/>
      <path d="M66 20 H134 V58 Q134 95 100 103 Q66 95 66 58 Z" fill="url(#orange-trophy)" stroke="#ffe0aa" stroke-width="2.5"/>
      <path d="M66 30 H43 V48 Q43 79 75 82 M134 30 H157 V48 Q157 79 125 82" fill="none" stroke="url(#orange-trophy)" stroke-width="11" stroke-linecap="round"/>
      <path d="M91 102 V119 H109 V102 M68 122 H132 V135 H68 Z" fill="url(#metal-trophy)" stroke="#fff" stroke-width="2"/>
      <path d="M100 35 L107 48 L122 50 L111 61 L114 77 L100 69 L86 77 L89 61 L78 50 L93 48 Z" fill="#fff1ca" stroke="#ffd58e" stroke-width="1.5"/>
      <path d="M73 27 H126" stroke="#fff" stroke-opacity=".65" stroke-width="4"/>
    </g>`,

    rocket: `<g filter="url(#shadow-rocket)" transform="rotate(37 100 75)">
      <path d="M100 12 Q141 45 131 93 L100 124 L69 93 Q59 45 100 12 Z" fill="#292d36" transform="translate(0 6)"/>
      <path d="M100 7 Q141 40 131 88 L100 119 L69 88 Q59 40 100 7 Z" fill="url(#metal-rocket)" stroke="#fff" stroke-width="2.5"/>
      <circle cx="100" cy="57" r="16" fill="#222630" stroke="url(#orange-rocket)" stroke-width="8"/><circle cx="100" cy="57" r="8" fill="#5a6573"/>
      <path d="M69 79 L39 107 L72 105 L84 94 M131 79 L161 107 L128 105 L116 94" fill="url(#orange-rocket)" stroke="#ffd19b" stroke-width="2"/>
      <path d="M91 118 L100 147 L109 118 Z" fill="url(#orange-rocket)"/><path d="M100 125 L100 151" stroke="#ff6d22" stroke-width="8" stroke-linecap="round"/>
      <path d="M92 24 Q100 14 108 24" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>
    </g>`,

    heart: `<g filter="url(#shadow-heart)">
      <path d="M100 133 L33 72 Q6 40 37 19 Q68 0 100 35 Q132 0 163 19 Q194 40 167 72 Z" fill="#262a33" transform="translate(0 7)"/>
      <path d="M100 126 L33 65 Q6 33 37 12 Q68 -7 100 28 Q132 -7 163 12 Q194 33 167 65 Z" fill="url(#orange-heart)" stroke="#ffd0a0" stroke-width="2.5"/>
      <path d="M100 28 Q68 -7 37 12 Q6 33 33 65 L100 126 Z" fill="url(#shine-heart)"/>
      <path d="M42 25 Q69 2 94 32" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>
    </g>`
  };

  const svg = drawings[iconName] || drawings.highlight;
  return `<div class="nomination-art nomination-art-${iconName}" aria-hidden="true"><svg viewBox="0 0 220 150" role="presentation">${commonDefs}${svg}</svg></div>`;
}

function getNominationEntryCount(nomination) {
  return nomination.candidates.length + (Array.isArray(nomination.videos) ? nomination.videos.length : 0);
}

function renderNominations() {
  if (!nominationGrid) {
    console.error("Не найден элемент #nominationGrid в index.html");
    return;
  }

  nominationGrid.innerHTML = "";

  nominations.forEach((nomination, index) => {
    const card = document.createElement("article");
    card.className = nomination.main ? "nomination-card main-nomination" : "nomination-card";
    const number = String(index + 1).padStart(2, "0");
    const entryCount = getNominationEntryCount(nomination);
    const hasCandidates = entryCount > 0;
    const hasVideos = Array.isArray(nomination.videos) && nomination.videos.length > 0;

    card.innerHTML = `
      <div class="nomination-number">${number} / NOMINATION</div>
      <div class="nomination-visual">${nomination.main ? createCrown() : createNominationIcon(nomination.icon)}</div>
      <div class="nomination-copy">
        ${nomination.main ? '<div class="main-label">ГЛАВНАЯ НОМИНАЦИЯ</div>' : ''}
        <h2></h2>
        <div class="nomination-bottom">
          <span class="nomination-count"></span>
          <button class="nomination-button" type="button"></button>
        </div>
      </div>
    `;

    card.querySelector("h2").textContent = nomination.title;
    card.querySelector(".nomination-count").textContent = hasVideos
      ? `${nomination.videos.length} ВИДЕО-НОМИНАНТА`
      : hasCandidates
        ? `${nomination.candidates.length} КАНДИДАТОВ`
        : "НОМИНАНТЫ СКОРО";
    card.querySelector(".nomination-button").textContent = hasVideos
      ? "СМОТРЕТЬ ЭДИТЫ →"
      : hasCandidates
        ? "СМОТРЕТЬ НОМИНАНТОВ →"
        : "СКОРО →";

    card.addEventListener("click", () => openNomination(index));
    card.style.animationDelay = `${Math.min(index * 55, 550)}ms`;
    card.classList.add("nomination-enter");
    nominationGrid.appendChild(card);
  });
}

function getCandidatePhotoName(candidate) {
  // Gh0ste1337 -> gh0ste1337.jpg; faDICK -> fadick.jpg;
  // АЛИСА + faDICK -> алиса-fadick.jpg
  const rawName = String(candidate || '').trim();
  if (!rawName) return null;

  const fileName = rawName
    .normalize('NFKC')
    .toLocaleLowerCase('ru-RU')
    .replace(/\s*\+\s*/g, '-')
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '');

  return fileName || null;
}

// Фотографии из Supabase Storage. Ключ — ник в нижнем регистре.
// Для faDICK объект в Storage лежит по пути players/faDICK.jpg.
const SUPABASE_PLAYER_PHOTOS = {
  fadick: "https://wnmlclnmojxoozsbjjil.supabase.co/storage/v1/object/public/nominee-photos/players/faDICK.jpg"
};

function getCandidatePhotoPaths(candidate) {
  const fileName = getCandidatePhotoName(candidate);
  if (!fileName) return [];

  const normalized = fileName.toLowerCase();

  const aliases = {
    fadick: "fadick",
    nekki4: "nekki4",
    "царь": "tsar",
    tsar: "tsar"
  };

  const safeName = encodeURIComponent(aliases[normalized] || fileName);

  const supabasePhoto = SUPABASE_PLAYER_PHOTOS[normalized];

  const localPhotos = [
    `./${safeName}.jpg`,
    `./${safeName}.JPG`,
    `./${safeName}.jpeg`,
    `./${safeName}.JPEG`,
    `./${safeName}.png`,
    `./${safeName}.PNG`
  ];

  return [...(supabasePhoto ? [supabasePhoto] : []), ...localPhotos];
}
function getSavedPhotoKey(candidate) {
  const fileName = getCandidatePhotoName(candidate);
  return fileName ? `veryBadAwardsPhoto2027:${fileName}` : null;
}

function createPersonSilhouette(candidate = "") {
  const normalized = String(candidate || "").trim().toLocaleLowerCase("ru-RU");
  const common = `
    <defs>
      <linearGradient id="avatarSkin" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#c6c7cc"/>
        <stop offset="100%" stop-color="#777b85"/>
      </linearGradient>
      <linearGradient id="avatarShirt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#373b45"/>
        <stop offset="100%" stop-color="#101319"/>
      </linearGradient>
      <linearGradient id="whiteHair" x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="48%" stop-color="#dce0e7"/>
        <stop offset="100%" stop-color="#8d949f"/>
      </linearGradient>
    </defs>`;

  const body = `
    <path d="M17 139 C20 108 34 95 48 91 L72 91 C88 96 102 110 104 139 Z"
      fill="url(#avatarShirt)" stroke="#626873" stroke-width="2"/>
    <path d="M47 91 L60 108 L73 91" fill="none" stroke="#ff8740" stroke-opacity=".55" stroke-width="2.5"/>
    <path d="M47 77 H73 V99 Q60 111 47 99 Z" fill="#777b84"/>`;

  if (normalized === "hotl") {
    return `<svg viewBox="0 0 120 140" focusable="false" aria-hidden="true">${common}${body}
      <ellipse cx="60" cy="57" rx="25" ry="31" fill="url(#avatarSkin)" stroke="#d8dbe0" stroke-width="1.5"/>
      <path d="M36 52 C29 42 30 28 41 25 C40 13 52 12 59 25 C65 7 79 11 80 25 C93 20 97 36 86 50 L82 42 C75 47 69 44 64 37 C57 47 49 47 43 42 Z"
        fill="url(#whiteHair)" stroke="#f7f8fb" stroke-width="2" stroke-linejoin="round"/>
      <path d="M43 32 Q47 23 53 31 M61 28 Q68 16 73 29 M77 33 Q84 27 87 36"
        fill="none" stroke="#ffffff" stroke-opacity=".9" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M48 61 Q52 58 56 61 M65 61 Q69 58 73 61" stroke="#30343c" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <path d="M56 75 Q61 78 66 74" stroke="#3d4149" stroke-width="2" stroke-linecap="round" fill="none"/>
      <path d="M35 55 Q31 66 39 74 M85 55 Q89 66 81 74" stroke="#aeb3bd" stroke-width="3" fill="none"/>
    </svg>`;
  }

  if (normalized === "ekoz") {
    return `<svg viewBox="0 0 120 140" focusable="false" aria-hidden="true">${common}${body}
      <ellipse cx="60" cy="59" rx="25" ry="31" fill="url(#avatarSkin)" stroke="#bfc3cc" stroke-width="1.5"/>
      <path d="M35 62 C25 45 30 26 44 25 C43 11 58 12 61 24 C70 8 84 17 82 29 C97 27 97 47 86 58 L83 46 C75 52 69 47 64 40 C57 49 48 50 40 45 Z"
        fill="#11141b" stroke="#626976" stroke-width="2"/>
      <g fill="#171b23" stroke="#727987" stroke-width="2">
        <circle cx="39" cy="38" r="11"/><circle cx="51" cy="25" r="11"/><circle cx="65" cy="22" r="11"/>
        <circle cx="78" cy="27" r="11"/><circle cx="87" cy="40" r="10"/><circle cx="35" cy="51" r="9"/>
      </g>
      <g fill="none" stroke="#a4aab5" stroke-opacity=".7" stroke-width="2" stroke-linecap="round">
        <path d="M43 31 Q47 25 51 31 M58 19 Q63 14 68 21 M74 23 Q79 19 83 26 M83 39 Q89 35 91 42"/>
      </g>
      <path d="M48 63 Q52 60 56 63 M65 63 Q69 60 73 63" stroke="#30343c" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <path d="M56 76 Q61 78 66 75" stroke="#3d4149" stroke-width="2" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  if (normalized === "howmadeit") {
    return `<svg viewBox="0 0 120 140" focusable="false" aria-hidden="true">${common}${body}
      <!-- длинные волосы сзади закрывают затылок и плечи -->
      <path d="M31 58 C22 29 38 10 61 12 C88 8 101 31 91 62 L101 127 L82 134 L73 99 L47 101 L35 134 L17 126 L28 82 Z"
        fill="#10131a" stroke="#626a77" stroke-width="2" stroke-linejoin="round"/>
      <path d="M60 26 C45 26 37 39 38 57 L42 80 C46 91 54 94 60 94 C69 94 77 87 80 76 L82 54 C82 37 72 26 60 26Z"
        fill="url(#avatarSkin)" stroke="#bfc3cc" stroke-width="1.2"/>
      <!-- длинная тяжёлая чёлка: лицо видно лишь немного -->
      <path d="M31 55 C25 28 42 13 62 14 C86 11 99 32 91 59 C84 52 80 43 77 34 C74 55 68 67 60 77 C57 59 55 48 53 37 C47 55 41 67 34 76 Z"
        fill="#0c0f15" stroke="#555e6b" stroke-width="2" stroke-linejoin="round"/>
      <path d="M31 56 C24 75 28 103 20 125 M88 53 C99 76 94 105 102 125"
        fill="none" stroke="#171c25" stroke-width="12" stroke-linecap="round"/>
      <path d="M37 33 C43 24 48 21 55 21 M68 20 Q81 21 86 35 M35 68 Q34 91 31 111 M86 68 Q89 91 92 111"
        fill="none" stroke="#6e7785" stroke-opacity=".62" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M51 79 Q55 76 58 78" stroke="#30343c" stroke-width="2.3" stroke-linecap="round" fill="none"/>
      <path d="M61 84 Q65 87 69 84" stroke="#3d4149" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  // Остальным участникам оставляем нейтральный силуэт.
  return `
    <svg viewBox="0 0 120 140" focusable="false" aria-hidden="true">
      <circle cx="60" cy="42" r="25" fill="#090a0e" />
      <path d="M16 132c2-29 19-48 44-48s42 19 44 48H16Z" fill="#090a0e" />
      <path d="M34 95c8-8 16-12 26-12s18 4 26 12" fill="none" stroke="#ff7445" stroke-opacity=".42" stroke-width="2" />
    </svg>
  `;
}
function createCandidateAvatar(candidate, nomination) {
  const avatar = document.createElement('div');
  avatar.className = 'candidate-avatar';
  avatar.setAttribute('aria-label', `Фотография кандидата ${candidate}`);

  // Для номинации «Пара года» показываем именно двух людей: мужчину и женщину.
  if (nomination.title === 'ПАРА ГОДА') {
    avatar.classList.add('candidate-avatar-couple');
    avatar.innerHTML = `
      <svg viewBox="0 0 160 140" role="img" aria-label="Мужчина и женщина вместе" focusable="false">
        <defs>
          <linearGradient id="coupleBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#34251f"/><stop offset="1" stop-color="#111319"/></linearGradient>
          <linearGradient id="coupleSkin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1c5a5"/><stop offset="1" stop-color="#b8795b"/></linearGradient>
        </defs>
        <rect width="160" height="140" rx="10" fill="url(#coupleBg)"/>
        <circle cx="80" cy="62" r="54" fill="#ff8b45" opacity=".08"/>
        <!-- мужчина -->
        <path d="M12 140 Q15 96 43 91 L67 91 Q83 101 84 140Z" fill="#171b24" stroke="#f18a49" stroke-width="2"/>
        <rect x="43" y="77" width="22" height="22" rx="8" fill="url(#coupleSkin)"/>
        <ellipse cx="54" cy="57" rx="23" ry="29" fill="url(#coupleSkin)"/>
        <path d="M31 55 Q25 23 49 22 Q72 16 77 43 L72 48 Q65 36 58 34 Q47 46 32 43Z" fill="#241811" stroke="#100d0b" stroke-width="2"/>
        <path d="M43 60h5 M61 60h5 M49 74q5 4 10 0" stroke="#493027" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <!-- женщина -->
        <path d="M77 140 Q80 99 108 92 L132 92 Q153 101 157 140Z" fill="#211820" stroke="#f18a49" stroke-width="2"/>
        <path d="M91 50 Q88 18 115 18 Q146 17 145 54 L151 118 Q136 132 130 102 L104 102 Q96 128 81 118Z" fill="#8a542b" stroke="#d99a5c" stroke-width="2"/>
        <rect x="105" y="78" width="22" height="21" rx="8" fill="url(#coupleSkin)"/>
        <ellipse cx="116" cy="57" rx="21" ry="28" fill="url(#coupleSkin)"/>
        <path d="M95 53 Q92 22 116 21 Q141 20 139 53 L132 43 Q119 49 101 42Z" fill="#8a542b" stroke="#d99a5c" stroke-width="2"/>
        <path d="M105 59h4 M123 59h4 M111 73q5 4 10 0" stroke="#493027" stroke-width="2.3" stroke-linecap="round" fill="none"/>
        <path d="M73 105 Q80 97 87 105" stroke="#ffad70" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`;
    return avatar;
  }

  // Персональные 2D-портреты: кадр отдалён, чтобы в миниатюре были видны волосы и голова целиком.
  const rosterAvatarKey = String(candidate || '').trim().toLocaleLowerCase('ru-RU');
  const rosterAvatarFiles = {
    'matesh': 'matesh', 'fadick': 'fadick', 'howmadeit': 'howmadeit',
    'gh0ste1337': 'gh0ste1337', 'meloy': 'meloy', 'царь': 'tsar',
    'hotl': 'hotl', 'ekoz': 'ekoz', 'nekki4': 'nekki4', 'алиса': 'alisa'
  };
  if (rosterAvatarFiles[rosterAvatarKey]) {
    avatar.classList.add('candidate-avatar-photo', 'roster-2d-avatar');
    const rosterImg = document.createElement('img');
    rosterImg.className = 'candidate-photo';
    rosterImg.alt = `2D-портрет ${candidate}`;
    rosterImg.decoding = 'async';
    // Важно: CSS скрывает фото до добавления photo-loaded.
    // Показываем его только после успешной загрузки файла.
    rosterImg.addEventListener('load', () => {
      avatar.classList.add('photo-loaded');
      avatar.classList.remove('candidate-photo-missing');
    }, { once: true });
    rosterImg.addEventListener('error', () => {
      avatar.classList.remove('candidate-avatar-photo', 'roster-2d-avatar', 'photo-loaded');
      avatar.classList.add('candidate-photo-missing');
      avatar.replaceChildren();
      avatar.innerHTML = createPersonSilhouette(candidate);
      avatar.title = `Не удалось загрузить портрет ${candidate}. Проверь папку images/avatars.`;
    }, { once: true });
    rosterImg.src = `./images/avatars/${rosterAvatarFiles[rosterAvatarKey]}.jpg`;
    avatar.replaceChildren(rosterImg);
    return avatar;
  }

  // Для игроков с заданной причёской используем специальные SVG-аватары без фотографии.
  const placeholderHair = String(candidate || '').trim().toLocaleLowerCase('ru-RU');
  if (['hotl', 'ekoz', 'howmadeit'].includes(placeholderHair)) {
    avatar.classList.add('candidate-avatar-hair', `candidate-avatar-hair-${placeholderHair}`);
    avatar.innerHTML = createPersonSilhouette(candidate);
    avatar.title = placeholderHair === 'hotl'
      ? 'Специальный аватар: короткие белые волосы, слегка приподнятые вверх.'
      : placeholderHair === 'ekoz'
        ? 'Специальный аватар: объёмные чёрные кудри.'
        : 'Специальный аватар: длинные тёмные волосы и чёлка в стиле emo.';
    return avatar;
  }

  // ASTRYX CUP получает отдельную заметную эмблему турнира.
  if (nomination.title === 'ТУРНИР ГОДА' && String(candidate).toLocaleLowerCase('ru-RU').includes('astr')) {
    avatar.classList.add('candidate-avatar-trophy', 'candidate-avatar-astryx');
    avatar.innerHTML = `
      <svg viewBox="0 0 140 140" role="img" aria-label="ASTRYX CUP" focusable="false">
        <defs><linearGradient id="astryxGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2c4"/><stop offset=".48" stop-color="#f2a34d"/><stop offset="1" stop-color="#8d4a20"/></linearGradient></defs>
        <path d="M43 20h54v32q0 32-27 40Q43 84 43 52Z" fill="url(#astryxGold)" stroke="#ffe1a5" stroke-width="3"/>
        <path d="M43 30H25v15q0 25 27 28 M97 30h18v15q0 25-27 28" fill="none" stroke="#e99a43" stroke-width="8" stroke-linecap="round"/>
        <path d="M70 91v15 M48 110h44v8H48Z" fill="url(#astryxGold)" stroke="#ffe1a5" stroke-width="2"/>
        <path d="m70 29 6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z" fill="#fff7dd"/>
        <text x="70" y="133" text-anchor="middle" fill="#ffc27b" font-size="10" font-weight="900" letter-spacing="2">ASTRYX CUP</text>
      </svg>`;
    return avatar;
  }

  // Для остальных турниров оставляем кубок вместо человеческого силуэта.
  if (nomination.title === 'ТУРНИР ГОДА') {
    avatar.classList.add('candidate-avatar-trophy');
    avatar.innerHTML = `
      <svg viewBox="0 0 120 140" focusable="false">
        <defs>
          <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff0bf"/>
            <stop offset="48%" stop-color="#d9a441"/>
            <stop offset="100%" stop-color="#805317"/>
          </linearGradient>
        </defs>
        <path d="M34 22h52v30c0 25-11 38-26 38S34 77 34 52V22Z"
          fill="url(#trophyGold)" stroke="#ffe0a0" stroke-width="3"/>
        <path d="M34 31H18v14c0 19 10 29 27 30M86 31h16v14c0 19-10 29-27 30"
          fill="none" stroke="#d9a441" stroke-width="8" stroke-linecap="round"/>
        <path d="M60 90v17M39 112h42v9H39z"
          fill="url(#trophyGold)" stroke="#ffe0a0" stroke-width="2"/>
        <path d="m60 36 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2 5-10Z"
          fill="#fff1c8" opacity=".95"/>
      </svg>
    `;
    return avatar;
  }

  avatar.innerHTML = createPersonSilhouette();
  const fileName = getCandidatePhotoName(candidate);
  const folderPhotoPaths = getCandidatePhotoPaths(candidate);
  const savedPhotoKey = getSavedPhotoKey(candidate);
  let savedPhoto = null;
  try { savedPhoto = savedPhotoKey ? localStorage.getItem(savedPhotoKey) : null; }
  catch (error) { console.warn('Локальное хранилище фото недоступно:', error); }

  const photo = document.createElement('img');
  photo.className = 'candidate-photo';
  photo.alt = `Фото ${candidate}`;
  photo.decoding = 'async';

  let sourceIndex = 0;
  // Фотографии только для просмотра: посетители больше не могут загружать или менять их.
  const photoSources = [savedPhoto, ...folderPhotoPaths].filter(Boolean);

  function loadNextPhotoSource() {
    if (sourceIndex >= photoSources.length) {
      avatar.classList.remove('candidate-avatar-photo', 'photo-loaded');
      avatar.classList.add('candidate-photo-missing');
      avatar.title = `Фото ${candidate} не найдено. Проверь папку images или ссылку Supabase.`;
      return;
    }
    const source = photoSources[sourceIndex++];
    photo.src = source;
  }

  photo.addEventListener('load', () => {
    avatar.classList.add('candidate-avatar-photo', 'photo-loaded');
    avatar.classList.remove('candidate-photo-missing');
    avatar.title = `Фото ${candidate}. PNG сохраняет прозрачный фон; JPG — без прозрачности.`;
  });

  photo.addEventListener('error', () => {
    // Если сохранённая в браузере копия испортилась, пробуем файл из images.
    if (sourceIndex === 1 && savedPhoto && savedPhotoKey) {
      try { localStorage.removeItem(savedPhotoKey); } catch (error) { /* storage может быть недоступен */ }
    }
    loadNextPhotoSource();
  });

  avatar.appendChild(photo);
  loadNextPhotoSource();

  return avatar;
}

function renderVideoCandidates(index) {
  const nomination = nominations[index];
  const alreadyVoted = Object.prototype.hasOwnProperty.call(votes, index);
  const selectedVideo = alreadyVoted ? votes[index] : null;

  candidateList.innerHTML = "";

  nomination.videos.forEach((videoItem, videoIndex) => {
    const card = document.createElement("article");
    const isSelected = selectedVideo === videoItem.title;
    card.className = isSelected
      ? "candidate candidate-video candidate-voted"
      : alreadyVoted
        ? "candidate candidate-video candidate-not-selected"
        : "candidate candidate-video";

    const frame = document.createElement("div");
    frame.className = "edit-video-frame";

    const player = document.createElement("video");
    player.className = "edit-video-player";
    player.controls = true;
    player.playsInline = true;
    player.preload = "metadata";
    player.setAttribute("controlslist", "nodownload");
    player.setAttribute("aria-label", `Видео ${videoItem.title}`);

    const source = document.createElement("source");
    source.src = videoItem.src;
    source.type = "video/mp4";
    player.appendChild(source);

    const errorMessage = document.createElement("p");
    errorMessage.className = "edit-video-error";
    errorMessage.textContent = "Видео не загрузилось. Проверь, что Bucket nominee-videos1 открыт для чтения и файл доступен.";

    player.addEventListener("play", () => {
      candidateList.querySelectorAll(".edit-video-player").forEach((otherPlayer) => {
        if (otherPlayer !== player) otherPlayer.pause();
      });
    });

    player.addEventListener("error", () => {
      errorMessage.classList.add("visible");
    });

    player.addEventListener("loadedmetadata", () => {
      errorMessage.classList.remove("visible");
    });

    frame.append(player, errorMessage);

    const name = document.createElement("span");
    name.className = "candidate-name";
    name.textContent = videoItem.title;

    const fileLabel = document.createElement("span");
    fileLabel.className = "edit-video-filename";
    fileLabel.textContent = videoItem.fileName;

    const voteButton = document.createElement("button");
    voteButton.className = "vote-button";
    voteButton.type = "button";

    if (isSelected) {
      voteButton.classList.add("vote-button-selected");
      voteButton.textContent = "✓ ПРОГОЛОСОВАНО · ОТМЕНИТЬ";
      voteButton.setAttribute("aria-label", `Отменить голос за ${videoItem.title}`);
    } else if (alreadyVoted) {
      voteButton.classList.add("vote-button-muted");
      voteButton.textContent = "НЕ ВЫБРАН";
      voteButton.disabled = true;
    } else {
      voteButton.textContent = "ГОЛОСОВАТЬ";
    }

    voteButton.addEventListener("click", () => {
      if (votes[index] === videoItem.title) {
        delete votes[index];
      } else {
        if (Object.prototype.hasOwnProperty.call(votes, index)) return;
        votes[index] = videoItem.title;
      }
      saveVotes();
      renderCandidates(index);
      updateVoteStatus();
    });

    card.append(frame, name, fileLabel, voteButton);
    card.style.animationDelay = `${Math.min(videoIndex * 65, 325)}ms`;
    card.classList.add("candidate-enter");
    candidateList.appendChild(card);
  });

  setModalDescription(index, alreadyVoted
    ? "Оранжевая карточка — твой выбор. Нажми «Отменить», чтобы проголосовать заново."
    : "Смотри эдиты прямо здесь и голосуй за лучший. У каждого видео есть пауза, звук и полный экран.");
}

function renderCandidates(index) {
  const nomination = nominations[index];
  const alreadyVoted = Object.prototype.hasOwnProperty.call(votes, index);
  const selectedCandidate = alreadyVoted ? votes[index] : null;

  candidateList.innerHTML = "";

  if (Array.isArray(nomination.videos) && nomination.videos.length > 0) {
    renderVideoCandidates(index);
    return;
  }

  if (nomination.candidates.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-candidates";
    emptyState.textContent = nomination.emptyMessage || "Номинанты появятся позже.";
    candidateList.appendChild(emptyState);

    setModalDescription(index, nomination.emptyMessage || "Эта номинация пока готовится.");
    return;
  }

  nomination.candidates.forEach((candidate, candidateIndex) => {
    const card = document.createElement("div");
    const isThisVote = selectedCandidate === candidate;
    card.className = isThisVote
      ? "candidate candidate-voted"
      : alreadyVoted
        ? "candidate candidate-not-selected"
        : "candidate";

    const avatar = createCandidateAvatar(candidate, nomination);

    const name = document.createElement("span");
    name.className = "candidate-name";
    name.textContent = candidate;

    const voteButton = document.createElement("button");
    voteButton.className = "vote-button";
    voteButton.type = "button";

    if (isThisVote) {
      voteButton.classList.add("vote-button-selected");
      voteButton.textContent = "✓ ПРОГОЛОСОВАНО · ОТМЕНИТЬ";
      voteButton.disabled = false;
      voteButton.setAttribute("aria-label", `Отменить голос за ${candidate}`);
    } else if (alreadyVoted) {
      voteButton.classList.add("vote-button-muted");
      voteButton.textContent = "НЕ ВЫБРАН";
      voteButton.disabled = true;
    } else {
      voteButton.textContent = "ГОЛОСОВАТЬ";
      voteButton.disabled = false;
    }

    voteButton.addEventListener("click", () => {
      // Повторное нажатие на выбранного кандидата отменяет голос.
      if (votes[index] === candidate) {
        delete votes[index];
        saveVotes();
        renderCandidates(index);
        updateVoteStatus();
        return;
      }

      // В одной номинации можно выбрать только одного кандидата.
      if (Object.prototype.hasOwnProperty.call(votes, index)) return;

      votes[index] = candidate;
      saveVotes();
      renderCandidates(index);
      updateVoteStatus();
    });

    card.append(avatar, name, voteButton);
    card.style.animationDelay = `${Math.min(candidateIndex * 65, 325)}ms`;
    card.classList.add("candidate-enter");
    candidateList.appendChild(card);
  });

  setModalDescription(index, alreadyVoted
    ? "Оранжевая карточка — твой выбор. Нажми на неё ещё раз, чтобы отменить голос."
    : "Выбери одного кандидата. После выбора его карточка станет оранжевой; голос можно будет отменить.");
}

function openNomination(index) {
  if (!modal || !modalTitle || !candidateList) {
    console.error("Не найдены элементы модального окна в index.html");
    return;
  }

  modalTitle.textContent = nominations[index].title;
  renderCandidates(index);
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function updateVoteStatus() {
  if (!voteStatus) return;

  const count = Object.keys(votes).length;
  const availableCount = nominations.filter((item) => getNominationEntryCount(item) > 0).length;

  voteStatus.textContent = count === 0
    ? "Ты ещё не проголосовал ни в одной номинации."
    : `Ты проголосовал в ${count} из ${availableCount} доступных номинаций.`;
}

if (closeModalButton) {
  closeModalButton.addEventListener("click", closeModal);
}

if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

function setupSmoothNavigation() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const selector = link.getAttribute("href");
      const target = selector ? document.querySelector(selector) : null;
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });

      // Сохраняем адрес раздела, не вызывая резкого перехода.
      if (window.history && window.history.pushState) {
        try { window.history.pushState(null, "", selector); }
        catch (error) { /* На локальном file:// браузер может запретить смену истории. */ }
      }
    });
  });
}

function setupScrollReveal() {
  const revealItems = document.querySelectorAll(
    ".nomination-card, .section-label, .nominations > h2, .description, .voting-info"
  );

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => {
    item.classList.add("reveal-on-scroll");
    observer.observe(item);
  });
}

renderNominations();
updateVoteStatus();
setupSmoothNavigation();
setupScrollReveal();


// ==========================================
// VERY BAD AWARDS 2027 — COUNTDOWN TIMER
// Дедлайн: 14 декабря 2026, 17:00 МСК
// ==========================================

(function () {
  const deadline = new Date("2026-12-14T17:00:00+03:00").getTime();

  const widget = document.createElement("div");
  widget.id = "vba-countdown";

  widget.innerHTML = `
    <div class="vba-timer-title">⏳ ДО ЗАКРЫТИЯ</div>
    <div class="vba-timer-subtitle">VERY BAD AWARDS 2027</div>

    <div class="vba-timer-grid">
      <div><span id="vba-days">00</span><small>ДНЕЙ</small></div>
      <div><span id="vba-hours">00</span><small>ЧАСОВ</small></div>
      <div><span id="vba-minutes">00</span><small>МИНУТ</small></div>
      <div><span id="vba-seconds">00</span><small>СЕКУНД</small></div>
    </div>

    <div class="vba-timer-footer">14.12.2026 • 17:00 МСК</div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    #vba-countdown {
      position: fixed;
      right: 20px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 99999;
      width: 185px;
      padding: 16px;
      box-sizing: border-box;
      background: rgba(13, 13, 16, .97);
      border: 1px solid rgba(255, 139, 43, .7);
      border-radius: 12px;
      box-shadow: 0 0 25px rgba(255, 115, 25, .2);
      color: white;
      font-family: Arial, sans-serif;
      text-align: center;
      backdrop-filter: blur(12px);
    }

    .vba-timer-title {
      color: #ff963d;
      font-size: 13px;
      font-weight: 900;
      letter-spacing: 1px;
    }

    .vba-timer-subtitle {
      color: #888;
      font-size: 9px;
      margin: 6px 0 13px;
      letter-spacing: 1px;
    }

    .vba-timer-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .vba-timer-grid div {
      background: #202026;
      border: 1px solid #343037;
      border-radius: 7px;
      padding: 9px 3px;
    }

    .vba-timer-grid span {
      display: block;
      color: #ff9a42;
      font-size: 24px;
      font-weight: 900;
      font-variant-numeric: tabular-nums;
    }

    .vba-timer-grid small {
      display: block;
      color: #999;
      font-size: 9px;
      margin-top: 3px;
    }

    .vba-timer-footer {
      color: #777;
      font-size: 9px;
      margin-top: 12px;
    }

    @media (max-width: 700px) {
      #vba-countdown {
        right: 8px;
        top: auto;
        bottom: 12px;
        transform: none;
        width: 155px;
        padding: 10px;
      }
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(widget);

  function updateTimer() {
    const diff = deadline - Date.now();

    if (diff <= 0) {
      widget.innerHTML = `
        <div style="color:#ff963d;font-weight:900;">
          ГОЛОСОВАНИЕ ЗАВЕРШЕНО
        </div>
      `;
      clearInterval(timerInterval);
      return;
    }

    const values = {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000)
    };

    Object.entries(values).forEach(([key, value]) => {
      const element = document.getElementById(`vba-${key}`);
      if (element) {
        element.textContent = String(value).padStart(2, "0");
      }
    });
  }

  updateTimer();
  const timerInterval = setInterval(updateTimer, 1000);
})();


/* ==========================================
   VERY BAD AWARDS 2027 — GAME 2048
   ========================================== */

(function () {
  const style = document.createElement("style");
  style.textContent = `
    #vba-2048 {
      max-width: 650px;
      margin: 70px auto 50px;
      padding: 28px 20px;
      background: #111116;
      border: 1px solid #39333a;
      border-radius: 18px;
      color: white;
      text-align: center;
      font-family: Arial, sans-serif;
    }

    #vba-2048 h2 {
      color: #ff963d;
      font-size: 30px;
      margin: 0 0 8px;
    }

    #vba-2048 p { color: #999; }

    .vba2048-info {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin: 18px 0;
    }

    .vba2048-score {
      background: #25232a;
      padding: 10px 20px;
      border-radius: 9px;
      color: #ffad60;
      font-weight: bold;
    }

    #vba2048-board {
      width: min(100%, 420px);
      aspect-ratio: 1;
      margin: auto;
      padding: 9px;
      box-sizing: border-box;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 9px;
      background: #28252c;
      border-radius: 12px;
      touch-action: none;
    }

    .vba2048-cell {
      display: flex;
      justify-content: center;
      align-items: center;
      background: #403b42;
      border-radius: 8px;
      font-size: clamp(20px, 6vw, 34px);
      font-weight: 900;
      color: #fff;
    }

    .vba2048-cell[data-value="2"] { background:#eee4da;color:#554b43; }
    .vba2048-cell[data-value="4"] { background:#ede0c8;color:#554b43; }
    .vba2048-cell[data-value="8"] { background:#f2b179; }
    .vba2048-cell[data-value="16"] { background:#f59563; }
    .vba2048-cell[data-value="32"] { background:#f67c5f; }
    .vba2048-cell[data-value="64"] { background:#ed5e3b; }
    .vba2048-cell[data-value="128"] { background:#edcf72;color:#443b2c; }
    .vba2048-cell[data-value="256"] { background:#edc850;color:#443b2c; }
    .vba2048-cell[data-value="512"] { background:#edc53f;color:#443b2c; }
    .vba2048-cell[data-value="1024"] { background:#edbd28;color:#443b2c; }
    .vba2048-cell[data-value="2048"] { background:#ff963d;color:#fff; }

    #vba2048-new {
      margin-top: 20px;
      padding: 13px 25px;
      border: 0;
      border-radius: 8px;
      background: #ff963d;
      color: #17110b;
      font-weight: 900;
      cursor: pointer;
      font-size: 15px;
    }

    #vba2048-message {
      min-height: 22px;
      color: #ffad60;
      margin-top: 14px;
      font-weight: bold;
    }
  `;

  document.head.appendChild(style);

  const game = document.createElement("section");
  game.id = "vba-2048";
  game.innerHTML = `
    <h2>2048</h2>
    <p>Немного отдохни от голосования 🎮</p>
    <div class="vba2048-info">
      <div class="vba2048-score">СЧЁТ: <span id="vba2048-score">0</span></div>
      <div class="vba2048-score">РЕКОРД: <span id="vba2048-best">0</span></div>
    </div>
    <div id="vba2048-board"></div>
    <div id="vba2048-message">Используй стрелки на клавиатуре</div>
    <button id="vba2048-new">НОВАЯ ИГРА</button>
  `;

  document.body.appendChild(game);

  const boardEl = game.querySelector("#vba2048-board");
  const scoreEl = game.querySelector("#vba2048-score");
  const bestEl = game.querySelector("#vba2048-best");
  const messageEl = game.querySelector("#vba2048-message");

  let board, score, won, over;
  let best = Number(localStorage.getItem("vba2048Best") || 0);

  function render() {
    boardEl.innerHTML = "";
    board.flat().forEach(value => {
      const cell = document.createElement("div");
      cell.className = "vba2048-cell";
      cell.textContent = value || "";
      if (value) cell.dataset.value = value;
      boardEl.appendChild(cell);
    });
    scoreEl.textContent = score;
    bestEl.textContent = best;
  }

  function addTile() {
    const empty = [];
    board.forEach((row, y) => row.forEach((v, x) => {
      if (!v) empty.push([y, x]);
    }));
    if (!empty.length) return;
    const [y, x] = empty[Math.floor(Math.random() * empty.length)];
    board[y][x] = Math.random() < 0.9 ? 2 : 4;
  }

  function newGame() {
    board = Array.from({length:4}, () => [0,0,0,0]);
    score = 0;
    won = false;
    over = false;
    messageEl.textContent = "Используй стрелки на клавиатуре";
    addTile();
    addTile();
    render();
  }

  function move(direction) {
    if (over) return;

    const old = JSON.stringify(board);
    let gained = 0;

    for (let i = 0; i < 4; i++) {
      let line = direction === "left" || direction === "right"
        ? [...board[i]]
        : board.map(row => row[i]);

      if (direction === "right" || direction === "down") line.reverse();

      line = line.filter(v => v);
      const merged = [];

      for (let j = 0; j < line.length; j++) {
        if (line[j] === line[j+1]) {
          const value = line[j] * 2;
          merged.push(value);
          gained += value;
          j++;
        } else {
          merged.push(line[j]);
        }
      }

      while (merged.length < 4) merged.push(0);
      if (direction === "right" || direction === "down") merged.reverse();

      if (direction === "left" || direction === "right") {
        board[i] = merged;
      } else {
        for (let y = 0; y < 4; y++) board[y][i] = merged[y];
      }
    }

    if (JSON.stringify(board) === old) return;

    score += gained;
    if (score > best) {
      best = score;
      localStorage.setItem("vba2048Best", best);
    }

    addTile();

    if (!won && board.flat().includes(2048)) {
      won = true;
      messageEl.textContent = "🎉 ПОБЕДА! Ты собрал 2048!";
    } else if (isGameOver()) {
      over = true;
      messageEl.textContent = "Игра окончена! Начни новую игру.";
    } else if (!won) {
      messageEl.textContent = "Продолжай собирать 2048!";
    }

    render();
  }

  function isGameOver() {
    if (board.flat().some(v => !v)) return false;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (x < 3 && board[y][x] === board[y][x+1]) return false;
        if (y < 3 && board[y][x] === board[y+1][x]) return false;
      }
    }
    return true;
  }

  document.addEventListener("keydown", e => {
    if (!game.isConnected || !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
    if (e.target.closest("input, textarea, select")) return;
    e.preventDefault();
    move({
      ArrowLeft:"left",
      ArrowRight:"right",
      ArrowUp:"up",
      ArrowDown:"down"
    }[e.key]);
  });

  let startX = 0, startY = 0;
  boardEl.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, {passive:true});

  boardEl.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;
    move(Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? "right" : "left")
      : (dy > 0 ? "down" : "up"));
  }, {passive:true});

  game.querySelector("#vba2048-new").addEventListener("click", newGame);

  newGame();
})();


/* =====================================================
   VERY BAD AWARDS 2027 — ШАХМАТЫ
   Против компьютера / вдвоём на одном компьютере
   ===================================================== */

(function () {
  if (document.getElementById("vba-chess")) return;

  const section = document.createElement("section");
  section.id = "vba-chess";

  section.innerHTML = `
    <style>
      #vba-chess {
        max-width: 900px;
        margin: 70px auto;
        padding: 25px 16px;
        color: #fff;
        font-family: inherit;
        text-align: center;
      }

      #vba-chess * { box-sizing: border-box; }

      #vba-chess .chess-heading {
        font-size: clamp(26px, 5vw, 42px);
        font-weight: 900;
        letter-spacing: 2px;
        margin-bottom: 8px;
      }

      #vba-chess .chess-heading span { color: #ff8a24; }

      #vba-chess .chess-subtitle {
        color: #999;
        margin-bottom: 25px;
      }

      #vba-chess .chess-controls {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 10px;
        margin: 15px auto;
      }

      #vba-chess button,
      #vba-chess select {
        background: #202020;
        color: white;
        border: 1px solid #444;
        border-radius: 9px;
        padding: 11px 15px;
        font-size: 14px;
        cursor: pointer;
      }

      #vba-chess button:hover {
        border-color: #ff8a24;
        background: #292929;
      }

      #vba-chess .chess-main {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: flex-start;
        gap: 25px;
        margin-top: 20px;
      }

    #vba-chess .chess-board {
  width: min(82vw, 480px);
  aspect-ratio: 1 / 1;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  grid-template-rows: repeat(8, minmax(0, 1fr));
  border: 5px solid #292929;
  border-radius: 5px;
  overflow: hidden;
  box-shadow: 0 10px 35px #0008;
}
      #vba-chess .chess-square {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: clamp(24px, 7vw, 52px);
        cursor: pointer;
        user-select: none;
        border: 0;
        border-radius: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        min-width: 0;
      }

      #vba-chess .light-square { background: #e6d5b8; }
      #vba-chess .dark-square { background: #9b704d; }

      #vba-chess .chess-square.selected {
        background: #e5b832 !important;
      }

      #vba-chess .chess-square.last-move {
        background: #c3ad54;
      }

      #vba-chess .chess-square.possible::after {
        content: "";
        position: absolute;
        width: 23%;
        height: 23%;
        border-radius: 50%;
        background: #2228;
      }

      #vba-chess .chess-square.capture::after {
        content: "";
        position: absolute;
        inset: 3px;
        border: 5px solid #2228;
        border-radius: 50%;
      }

      #vba-chess .chess-piece {
        position: relative;
        z-index: 1;
        line-height: 1;
        text-shadow: 0 2px 3px #0005;
        pointer-events: none;
      }

      #vba-chess .white-piece { color: #fff; }
      #vba-chess .black-piece { color: #171717; }

      #vba-chess .chess-side {
        width: 220px;
        max-width: 100%;
        text-align: left;
      }

      #vba-chess .chess-status {
        background: #191919;
        border: 1px solid #333;
        border-radius: 12px;
        padding: 17px;
        margin-bottom: 15px;
        min-height: 75px;
      }

      #vba-chess .chess-status strong {
        color: #ff922e;
        display: block;
        margin-bottom: 6px;
      }

      #vba-chess .chess-info {
        color: #aaa;
        font-size: 13px;
        line-height: 1.6;
      }

      #vba-chess .chess-thinking {
        color: #ff922e;
        min-height: 20px;
        margin-top: 10px;
        font-size: 13px;
      }

      #vba-chess .chess-note {
        color: #777;
        font-size: 12px;
        margin-top: 20px;
      }

      @media (max-width: 600px) {
        #vba-chess .chess-main { gap: 15px; }
        #vba-chess .chess-side {
          width: min(100%, 400px);
          text-align: center;
        }
      }
    </style>

    <div class="chess-heading">VBA <span>CHESS</span></div>
    <div class="chess-subtitle">Проверь свой интеллект. Победи соперника.</div>

    <div class="chess-controls">
      <select id="vba-chess-mode">
        <option value="bot">Против компьютера</option>
        <option value="local">Игра вдвоём</option>
      </select>

      <select id="vba-chess-level">
  <option value="1">Лёгкий — faDACK</option>
  <option value="2" selected>Средний — H0ste</option>
  <option value="3">Сложный — Кирганов Мажсим</option>
</select>

      <button id="vba-chess-new">Новая игра</button>
    </div>

    <div class="chess-main">
      <div>
        <div class="chess-board" id="vba-chess-board"></div>
      </div>

      <div class="chess-side">
        <div class="chess-status">
          <strong>СТАТУС ИГРЫ</strong>
          <div id="vba-chess-status">Загрузка шахмат...</div>
        </div>

        <div class="chess-info">
          Белые ходят первыми.<br>
          Выбери фигуру, затем клетку для хода.<br>
          Подсветка показывает доступные ходы.
        </div>

        <div class="chess-thinking" id="vba-chess-thinking"></div>
      </div>
    </div>

    <div class="chess-note">
      VERY BAD AWARDS 2027 • CHESS ARENA
    </div>
  `;

  document.body.appendChild(section);

  const boardEl = document.getElementById("vba-chess-board");
  const statusEl = document.getElementById("vba-chess-status");
  const thinkingEl = document.getElementById("vba-chess-thinking");
  const modeEl = document.getElementById("vba-chess-mode");
  const levelEl = document.getElementById("vba-chess-level");

  const symbols = {
    wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
    bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟"
  };

  let game = null;
  let selected = null;
  let possibleMoves = [];
  let lastMove = null;
  let thinking = false;

  function loadChessLibrary() {
    return new Promise((resolve, reject) => {
      if (window.Chess) return resolve();

      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function getMode() {
    return modeEl.value;
  }

  function renderBoard() {
    boardEl.innerHTML = "";

    const board = game.board();

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const squareName = "abcdefgh"[c] + (8 - r);
        const piece = board[r][c];

        const square = document.createElement("button");
        square.type = "button";
        square.className = "chess-square " +
          ((r + c) % 2 === 0 ? "light-square" : "dark-square");

        if (selected === squareName) {
          square.classList.add("selected");
        }

        if (lastMove &&
            (lastMove.from === squareName || lastMove.to === squareName)) {
          square.classList.add("last-move");
        }

        const moveHere = possibleMoves.find(m => m.to === squareName);

        if (moveHere) {
          square.classList.add(
            piece ? "capture" : "possible"
          );
        }

      if (piece) {
  if (
    piece.type === "k" &&
    piece.color === game.turn()
  ) {
    if (game.in_checkmate()) {
      square.classList.add("king-mated");
    } else if (game.in_check()) {
      square.classList.add("king-check");
    }
  }

  const pieceEl = document.createElement("span");
          pieceEl.className = "chess-piece " +
            (piece.color === "w" ? "white-piece" : "black-piece");
          pieceEl.textContent = symbols[piece.color + piece.type];
          square.appendChild(pieceEl);
        }

        square.addEventListener("click", () => handleSquare(squareName));
        boardEl.appendChild(square);
      }
    }

    updateStatus();
  }

  function updateStatus() {
    if (!game) return;

    if (game.in_checkmate()) {
      statusEl.textContent = "МАТ! Победа " +
        (game.turn() === "w" ? "чёрных!" : "белых!");
    } else if (game.in_draw()) {
      statusEl.textContent = "Ничья!";
    } else {
      const turn = game.turn() === "w" ? "белые" : "чёрные";
      statusEl.textContent = "Ход: " + turn +
        (game.in_check() ? " — ШАХ!" : "");
    }
  }

  function handleSquare(square) {
    if (!game || thinking || game.game_over()) return;

    if (getMode() === "bot" && game.turn() === "b") return;

    const piece = game.get(square);

    if (selected) {
      const move = possibleMoves.find(m => m.to === square);

      if (move) {
        makeMove(selected, square);
        return;
      }
    }

    if (piece && piece.color === game.turn()) {
      selected = square;
      possibleMoves = game.moves({
        square: square,
        verbose: true
      });
    } else {
      selected = null;
      possibleMoves = [];
    }

    renderBoard();
  }

  function makeMove(from, to) {
    const piece = game.get(from);
    const promotion = piece && piece.type === "p" &&
      (to[1] === "8" || to[1] === "1") ? "q" : undefined;

    const move = game.move({
      from: from,
      to: to,
      promotion: promotion
    });

    if (!move) return;

    lastMove = { from: move.from, to: move.to };
    selected = null;
    possibleMoves = [];

    renderBoard();

    if (getMode() === "bot" && !game.game_over() && game.turn() === "b") {
      thinking = true;
      thinkingEl.textContent = "Компьютер думает...";
      renderBoard();

      setTimeout(() => {
        computerMove();
      }, 250);
    }
  }

  const pieceValues = {
    p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000
  };

  function evaluatePosition() {
    if (game.in_checkmate()) {
      return game.turn() === "w" ? -100000 : 100000;
    }

    if (game.in_draw()) return 0;

    let score = 0;
    const board = game.board();

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;

        let value = pieceValues[p.type];

        // Небольшой бонус за контроль центра.
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
          value += 12;
        }

        score += p.color === "w" ? value : -value;
      }
    }

    return score;
  }

  function minimax(depth, alpha, beta, ply) {
    if (depth === 0 || game.game_over()) {
      return evaluatePosition();
    }

    const maximizing = game.turn() === "w";
    const moves = game.moves({ verbose: true });

    if (maximizing) {
      let best = -Infinity;

      for (const move of moves) {
        game.move({
          from: move.from,
          to: move.to,
          promotion: move.promotion
        });

        const score = minimax(depth - 1, alpha, beta, ply + 1);
        game.undo();

        best = Math.max(best, score);
        alpha = Math.max(alpha, best);

        if (beta <= alpha) break;
      }

      return best;
    } else {
      let best = Infinity;

      for (const move of moves) {
        game.move({
          from: move.from,
          to: move.to,
          promotion: move.promotion
        });

        const score = minimax(depth - 1, alpha, beta, ply + 1);
        game.undo();

        best = Math.min(best, score);
        beta = Math.min(beta, best);

        if (beta <= alpha) break;
      }

      return best;
    }
  }

  function computerMove() {
    if (!game || game.game_over() || game.turn() !== "b") {
      thinking = false;
      thinkingEl.textContent = "";
      renderBoard();
      return;
    }

    const depth = Number(levelEl.value);
    const moves = game.moves({ verbose: true });

    let bestScore = Infinity;
    let bestMoves = [];

    for (const move of moves) {
      game.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion
      });

      const score = minimax(depth - 1, -Infinity, Infinity, 1);
      game.undo();

      if (score < bestScore) {
        bestScore = score;
        bestMoves = [move];
      } else if (score === bestScore) {
        bestMoves.push(move);
      }
    }

    if (bestMoves.length) {
      const chosen = bestMoves[
        Math.floor(Math.random() * bestMoves.length)
      ];

      const result = game.move({
        from: chosen.from,
        to: chosen.to,
        promotion: chosen.promotion || "q"
      });

      if (result) {
        lastMove = { from: result.from, to: result.to };
      }
    }

    thinking = false;
    thinkingEl.textContent = "";
    renderBoard();
  }

  function newGame() {
    game = new Chess();
    selected = null;
    possibleMoves = [];
    lastMove = null;
    thinking = false;
    thinkingEl.textContent = "";
    renderBoard();
  }

  function undoMove() {
    if (!game || thinking) return;

    game.undo();

    if (getMode() === "bot" && game.turn() === "b") {
      game.undo();
    }

    selected = null;
    possibleMoves = [];
    lastMove = null;
    renderBoard();
  }

  document.getElementById("vba-chess-new").addEventListener("click", newGame);

  modeEl.addEventListener("change", () => {
    levelEl.disabled = getMode() === "local";
    newGame();
  });

  loadChessLibrary()
    .then(() => {
      newGame();
      levelEl.disabled = getMode() === "local";
    })
    .catch(() => {
      statusEl.textContent = "Не удалось загрузить шахматы. Проверь подключение к интернету.";
    });

})();

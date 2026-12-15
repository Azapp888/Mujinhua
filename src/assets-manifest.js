/**
 * 素材映射与缺图 / 缺音降级
 * ------------------------------------------------------------
 * - 运行时只访问 public/assets 下的本地静态文件。
 * - 任一路径 404 / 解码失败时：背景使用本地渐变+剪影 SVG 占位，
 *   立绘使用透明剪影 SVG 占位，BGM 静默，SFX 由 Web Audio 合成。
 * - 若后续用 `npm run generate:assets` 重新生成同名文件，
 *   无需修改本文件与剧情数据即可自动替换。
 */

const BASE = import.meta.env?.BASE_URL || './';
const normalizedBase = BASE.endsWith('/') ? BASE : `${BASE}/`;

/** 将 public 下的相对路径转换为适用于任意部署子路径的 URL */
export function assetUrl(relPath) {
  return `${normalizedBase}${String(relPath).replace(/^\/+/, '')}`;
}

const BG_DIR = 'assets/images/bg/';
const SPRITE_DIR = 'assets/images/sprites/';
const BGM_DIR = 'assets/audio/bgm/';

/**
 * 14 张 9:16 关键背景 / CG（含标题底图）
 * palette 同时用于加载时的底色与缺图占位。
 */
export const BACKGROUNDS = {
  title: {
    file: 'bg_title.webp',
    label: '暮色窗前的木槿与砚',
    grade: 'night',
    atmosphere: 'rain',
    palette: ['#0b2026', '#1f4a50', '#d4887b', '#f3c5a4', '#f6dfbd'],
  },
  home_dusk: {
    file: 'bg_home_dusk.webp',
    label: '旧屋的黄昏',
    grade: 'warm',
    atmosphere: 'dust',
    palette: ['#3a2c25', '#8b6246', '#f0c38a', '#f8dfb4', '#a34f39'],
  },
  home_night: {
    file: 'bg_home_night.webp',
    label: '雨夜里的旧屋',
    grade: 'dread',
    atmosphere: 'none',
    palette: ['#0b1018', '#1d2838', '#4a4f5a', '#b47d5a', '#792f2a'],
  },
  school_gate: {
    file: 'bg_school_gate.webp',
    label: '放学后的校门',
    grade: 'autumn',
    atmosphere: 'dust',
    palette: ['#1c3140', '#436173', '#e3b16f', '#f4d59a', '#b56f3c'],
  },
  riverside: {
    file: 'bg_riverside.webp',
    label: '木槿花墙与河岸晚霞',
    grade: 'romance',
    atmosphere: 'petals',
    palette: ['#2b355f', '#775983', '#f1978f', '#ffd5a3', '#f4a6bc'],
  },
  home_confront: {
    file: 'bg_home_confront.webp',
    label: '暮色旧屋里的对峙',
    grade: 'dread',
    atmosphere: 'dust',
    palette: ['#1a1d2b', '#4e3e4c', '#b97667', '#e6b58b', '#7c3038'],
  },
  rain_room: {
    file: 'bg_rain_room.webp',
    label: '雨夜里的出租屋',
    grade: 'rain',
    atmosphere: 'rain',
    palette: ['#0c1924', '#223849', '#7d5b53', '#e3a46f', '#f3d3a1'],
  },
  workshop: {
    file: 'bg_workshop.webp',
    label: '老街清晨的修理铺',
    grade: 'morning',
    atmosphere: 'dust',
    palette: ['#1b3038', '#41616a', '#c7a77a', '#edd69c', '#9a523d'],
  },
  alley_night: {
    file: 'bg_alley_night.webp',
    label: '雨夜的窄巷',
    grade: 'rain',
    atmosphere: 'rain',
    palette: ['#07151c', '#122e38', '#2b5058', '#df9a54', '#eb7c6f'],
  },
  facility_corridor: {
    file: 'bg_facility_corridor.webp',
    label: '冷白的走廊',
    grade: 'cold',
    atmosphere: 'none',
    palette: ['#6d8c8e', '#a6bfbd', '#d9e5df', '#f2f6ef', '#3d5556'],
  },
  facility_room: {
    file: 'bg_facility_room.webp',
    label: '白房间',
    grade: 'cold',
    atmosphere: 'none',
    palette: ['#718d8e', '#a8c0bc', '#d6e2dc', '#eff5ef', '#3a504f'],
  },
  return_home: {
    file: 'bg_return_home.webp',
    label: '初秋的空屋',
    grade: 'pale',
    atmosphere: 'dust',
    palette: ['#27333a', '#647471', '#bdb59e', '#ded7c1', '#a86ed0'],
  },
  street_rain: {
    file: 'bg_street_rain.webp',
    label: '雨中远去的街巷与车灯',
    grade: 'rain',
    atmosphere: 'rain',
    palette: ['#101e2c', '#2c4254', '#6a7a83', '#d28b62', '#7ba8b8'],
  },
  rooftop: {
    file: 'bg_rooftop.webp',
    label: '灰白天台与空栏杆',
    grade: 'grey',
    atmosphere: 'petals',
    palette: ['#63767f', '#9baeb0', '#dfe4dc', '#f3f0e3', '#b9958f'],
  },
};

/**
 * 立绘：6 张基础造型 + 11 张关键表情 / 终局造型差分
 * - 方槿：teen / work / patient / return（终局归家造型）
 * - 方砚：child / school / injured / leaving（终局离开造型）
 * 查找顺序：look.expressions[expression] → look.base → 剪影占位。
 */
export const SPRITES = {
  fangjin: {
    name: '方槿',
    seal: '槿',
    accent: '#d4a373',
    looks: {
      teen: {
        label: '少年 · 旧校服',
        base: 'fangjin_teen.webp',
        expressions: {
          protective: 'fangjin_teen_protective.webp',
        },
      },
      work: {
        label: '青年 · 打工时期的衬衫外套',
        base: 'fangjin_work.webp',
        expressions: {
          surprised: 'fangjin_work_surprised.webp',
        },
      },
      patient: {
        label: '戒同所 · 灰白病号服',
        base: 'fangjin_patient.webp',
        expressions: {
          feigned: 'fangjin_patient_feigned.webp',
        },
      },
      return: {
        label: '终局 · 归家时的苍白憔悴',
        base: 'fangjin_return.webp',
        expressions: {
          broken: 'fangjin_return_broken.webp',
          empty: 'fangjin_return_empty.webp',
        },
      },
    },
  },
  fangyan: {
    name: '方砚',
    seal: '砚',
    accent: '#d9a3a6',
    looks: {
      child: {
        label: '童年 · 洗旧的圆领衫',
        base: 'fangyan_child.webp',
        expressions: {
          cry: 'fangyan_child_cry.webp',
        },
      },
      school: {
        label: '高中 · 校服与连帽衫',
        base: 'fangyan_school.webp',
        expressions: {
          confession: 'fangyan_school_confession.webp',
          frightened: 'fangyan_school_frightened.webp',
        },
      },
      injured: {
        label: '创伤后 · 带伤的病号服',
        base: 'fangyan_injured.webp',
        expressions: {
          angry: 'fangyan_injured_angry.webp',
        },
      },
      leaving: {
        label: '终局 · 拉着行李箱离开',
        base: 'fangyan_leaving.webp',
        expressions: {},
      },
    },
  },
};

/** 返回 { actor, look, expression, file, label }，找不到返回 null */
export function resolveSprite(actor, look, expression = null) {
  const cfg = SPRITES[actor];
  const lookCfg = cfg?.looks?.[look];
  if (!lookCfg) return null;
  const expKey = expression || 'default';
  const file = (expKey !== 'default' && lookCfg.expressions[expKey]) || lookCfg.base;
  return {
    actor,
    look,
    expression: expKey,
    file,
    label: `${cfg.name} · ${lookCfg.label}`,
    url: assetUrl(`${SPRITE_DIR}${file}`),
  };
}

export function backgroundUrl(id) {
  const cfg = BACKGROUNDS[id] || BACKGROUNDS.title;
  return assetUrl(`${BG_DIR}${cfg.file}`);
}

/**
 * 六段本地循环 BGM（20–40 秒，MP3）。
 * 替换方式：直接把同名文件放进 public/assets/audio/bgm/。
 */
export const BGM = {
  bgm_childhood: { file: 'bgm_childhood.mp3', label: '八音盒里的旧院' },
  bgm_abuse: { file: 'bgm_abuse.mp3', label: '门后的低弦' },
  bgm_siblings: { file: 'bgm_siblings.mp3', label: '那碗没有吃完的饭' },
  bgm_romance: { file: 'bgm_romance.mp3', label: '十八岁的晚霞' },
  bgm_institution: { file: 'bgm_institution.mp3', label: '白房间的嗡鸣' },
  bgm_rooftop: { file: 'bgm_rooftop.mp3', label: '风停之后' },
};

export function bgmUrl(name) {
  const cfg = BGM[name];
  return cfg ? assetUrl(`${BGM_DIR}${cfg.file}`) : null;
}

/** 由 Web Audio 实时合成、无需外部文件的音效名 */
export const SYNTH_SFX = [
  'slap',
  'message',
  'electric',
  'wind',
  'heartbeat',
  'door',
  'suitcase',
  'static',
  'tap',
];

// ─────────────────────────── SVG 占位生成 ───────────────────────────

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
}

function svgUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\n\s*/g, ' '))}`;
}

/** 本地渐变 + 抽象剪影 SVG：缺图时最稳的兜底 */
export function backgroundFallback(id) {
  const cfg = BACKGROUNDS[id] || BACKGROUNDS.title;
  const [c1, c2, c3, glow, accent] = cfg.palette;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280" width="720" height="1280" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c1}"/><stop offset=".45" stop-color="${c2}"/><stop offset=".78" stop-color="${c3}"/><stop offset="1" stop-color="${c1}"/>
      </linearGradient>
      <radialGradient id="glow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="${glow}" stop-opacity=".9"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c1}" stop-opacity=".35"/><stop offset="1" stop-color="${c1}" stop-opacity=".95"/>
      </linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="22"/></filter>
    </defs>
    <rect width="720" height="1280" fill="url(#g)"/>
    <circle cx="500" cy="300" r="250" fill="url(#glow)"/>
    <circle cx="140" cy="780" r="200" fill="${accent}" opacity=".13" filter="url(#blur)"/>
    <path d="M0 830 L170 720 L255 760 L390 660 L520 755 L640 700 L720 760 L720 1280 L0 1280 Z" fill="${c1}" opacity=".32"/>
    <path d="M0 960 L110 890 L185 920 L300 850 L392 924 L530 860 L720 950 L720 1280 L0 1280 Z" fill="${c1}" opacity=".55"/>
    <g fill="${c1}" opacity=".8">
      <rect x="70" y="1010" width="580" height="160" rx="9"/>
      <rect x="110" y="1050" width="170" height="80" rx="5" fill="${c2}" opacity=".6"/>
      <rect x="330" y="1050" width="110" height="80" rx="5" fill="${c2}" opacity=".5"/>
      <circle cx="560" cy="1030" r="24" fill="${accent}" opacity=".3"/>
    </g>
    <rect y="880" width="720" height="400" fill="url(#ground)"/>
    <g fill="none" stroke="${glow}" stroke-opacity=".2">
      <circle cx="360" cy="520" r="150"/><circle cx="360" cy="520" r="176"/>
    </g>
    <text x="360" y="1095" text-anchor="middle" font-family="Noto Serif SC Variable,serif" font-size="34" letter-spacing="10" fill="${glow}" fill-opacity=".6">${esc(cfg.label)}</text>
    <text x="360" y="1145" text-anchor="middle" font-family="serif" font-size="19" letter-spacing="7" fill="${glow}" fill-opacity=".35">素材占位 · 暮色剪影</text>
  </svg>`;
  return svgUri(svg);
}

/** 透明水墨剪影占位：任一张立绘缺失时也不会出现破图或空白 */
export function spriteFallback(actor = 'fangjin') {
  const cfg = SPRITES[actor] || SPRITES.fangjin;
  const c1 = actor === 'fangjin' ? '#16262b' : '#1b2532';
  const c2 = cfg.accent;
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${c2}" stop-opacity=".88"/>
        <stop offset=".55" stop-color="${c1}" stop-opacity=".96"/>
        <stop offset="1" stop-color="${c1}"/>
      </linearGradient>
      <radialGradient id="halo" cx=".5" cy=".35" r=".55">
        <stop offset="0" stop-color="${c2}" stop-opacity=".34"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/>
      </radialGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="12"/></filter>
    </defs>
    <ellipse cx="300" cy="400" rx="270" ry="420" fill="url(#halo)"/>
    <ellipse cx="300" cy="820" rx="230" ry="48" fill="${c1}" opacity=".38" filter="url(#soft)"/>
    <path d="M112 900 C104 702 118 574 210 516 C236 502 252 488 256 456 L344 456 C348 488 364 502 390 516 C482 574 496 702 488 900 Z" fill="url(#body)"/>
    <path d="M244 500 C244 550 270 598 300 612 C330 598 356 550 356 500 Z" fill="${c1}" opacity=".5"/>
    <path d="M204 444 C202 372 232 304 300 300 C368 304 398 372 396 444 C392 506 352 552 300 556 C248 552 208 506 204 444 Z" fill="${c1}"/>
    <path d="M206 418 C190 352 224 284 300 280 C376 282 412 348 394 426 C380 376 358 354 332 336 C298 366 250 366 224 370 C216 386 210 400 206 418 Z" fill="${c1}"/>
    <path d="M330 330 C358 348 376 372 392 402 C398 362 382 322 350 306 Z" fill="${c2}" opacity=".28"/>
    <circle cx="300" cy="452" r="100" fill="none" stroke="${c2}" stroke-opacity=".35"/>
    <text x="300" y="476" text-anchor="middle" font-family="Noto Serif SC Variable,SimSun,serif" font-size="78" fill="${c2}" fill-opacity=".6">${esc(cfg.seal)}</text>
    <text x="300" y="710" text-anchor="middle" font-family="Noto Serif SC Variable,SimSun,serif" font-size="26" letter-spacing="8" fill="${c2}" fill-opacity=".55">${esc(cfg.name)} · 立绘占位</text>
  </svg>`;
  return svgUri(svg);
}

/** 设置面板中使用的简写：当前已声明的背景数 / 立绘数 / BGM 数 */
export const ASSET_COUNTS = {
  backgrounds: Object.keys(BACKGROUNDS).length,
  sprites: Object.values(SPRITES).reduce(
    (sum, actor) =>
      sum +
      Object.values(actor.looks).reduce(
        (s, look) => s + 1 + Object.keys(look.expressions).length,
        0,
      ),
    0,
  ),
  bgm: Object.keys(BGM).length,
};

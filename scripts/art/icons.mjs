/**
 * 《木槿与砚》应用图标 —— 手写 SVG
 * ------------------------------------------------------------
 * 深墨绿底 + 木槿花 + 旧砚（青墨、毛笔）+ 胭脂色“槿”字印章。
 * 由 generate-local-assets.mjs 用 sharp 栅格化为：
 *   icon-192.png / icon-512.png / apple-touch-icon.png（标准版）
 *   icon-maskable-512.png（maskable：主体缩入中央安全圆，底色与纹样铺满整幅）
 */

const mulberry32 = (seed) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const DEFS = `
  <defs>
    <radialGradient id="icBg" cx=".42" cy=".34" r=".82">
      <stop offset="0" stop-color="#1a4f4b"/><stop offset=".48" stop-color="#0e3233"/><stop offset="1" stop-color="#06191b"/>
    </radialGradient>
    <radialGradient id="icMoon" cx=".5" cy=".42" r=".55">
      <stop offset="0" stop-color="#f7e9c8" stop-opacity=".26"/><stop offset=".55" stop-color="#9fc7b8" stop-opacity=".1"/><stop offset="1" stop-color="#9fc7b8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="icGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbe9c6"/><stop offset=".45" stop-color="#dcb886"/><stop offset="1" stop-color="#9d7646"/>
    </linearGradient>
    <linearGradient id="icPetalA" x1="0" y1="0" x2=".35" y2="1">
      <stop offset="0" stop-color="#ffe0d2"/><stop offset=".38" stop-color="#eaa6ad"/><stop offset=".82" stop-color="#cb7388"/><stop offset="1" stop-color="#a84c66"/>
    </linearGradient>
    <linearGradient id="icPetalB" x1="0" y1="0" x2=".3" y2="1">
      <stop offset="0" stop-color="#fff0e4"/><stop offset=".5" stop-color="#f0b4b1"/><stop offset="1" stop-color="#c4687c"/>
    </linearGradient>
    <linearGradient id="icLeaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5f9a84"/><stop offset=".5" stop-color="#2b665c"/><stop offset="1" stop-color="#103a39"/>
    </linearGradient>
    <linearGradient id="icStone" x1="0" y1="0" x2=".3" y2="1">
      <stop offset="0" stop-color="#7b939a"/><stop offset=".32" stop-color="#405861"/><stop offset=".75" stop-color="#21333c"/><stop offset="1" stop-color="#0e1a21"/>
    </linearGradient>
    <radialGradient id="icPool" cx=".42" cy=".38" r=".68">
      <stop offset="0" stop-color="#1d3540"/><stop offset=".55" stop-color="#0c1a21"/><stop offset="1" stop-color="#050b0f"/>
    </radialGradient>
    <radialGradient id="icInkGloss" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#cfe6e0" stop-opacity=".34"/><stop offset="1" stop-color="#cfe6e0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="icSeal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d8646a"/><stop offset=".5" stop-color="#b23a4a"/><stop offset="1" stop-color="#7f1f32"/>
    </linearGradient>
    <radialGradient id="icVig" cx=".5" cy=".46" r=".74">
      <stop offset="0" stop-color="#031012" stop-opacity="0"/><stop offset=".62" stop-color="#031012" stop-opacity=".04"/><stop offset="1" stop-color="#031012" stop-opacity=".78"/>
    </radialGradient>
  </defs>`;

function grains() {
  const rand = mulberry32(7719);
  return Array.from({ length: 56 }, () => {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 0.7 + rand() * 2.1;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${rand() > 0.45 ? '#d9c093' : '#9fd0bd'}" opacity="${(0.04 + rand() * 0.08).toFixed(2)}"/>`;
  }).join('');
}

function flower() {
  const outer = [0, 72, 144, 216, 288].map((deg) => `
    <g transform="rotate(${deg})">
      <path d="M0 -20 C-40 -30 -52 -76 -18 -104 C-4 -116 16 -120 26 -104 C58 -74 40 -30 0 -20 Z" fill="url(#icPetalA)" stroke="#ffe8dc" stroke-width="1.4" stroke-opacity=".4"/>
      <path d="M0 -36 C-3 -58 -2 -84 0 -96" fill="none" stroke="#fff0e6" stroke-width="2.2" opacity=".36" stroke-linecap="round"/>
      <path d="M-14 -46 C-26 -64 -25 -82 -15 -94 M14 -46 C26 -64 25 -82 15 -94" fill="none" stroke="#fff0e6" stroke-width="1.3" opacity=".22" stroke-linecap="round"/>
      <path d="M-30 -70 C-34 -84 -30 -96 -22 -102" fill="none" stroke="#8d3552" stroke-width="2" opacity=".34" stroke-linecap="round"/>
    </g>`).join('');
  const inner = [36, 108, 180, 252, 324].map((deg) => `
    <g transform="rotate(${deg})">
      <path d="M0 -8 C-22 -16 -30 -40 -12 -58 C-2 -68 8 -68 14 -58 C32 -40 22 -16 0 -8 Z" fill="url(#icPetalB)" opacity=".82"/>
      <path d="M0 -18 C-1 -30 0 -40 1 -50" fill="none" stroke="#fff3e8" stroke-width="1.6" opacity=".4" stroke-linecap="round"/>
    </g>`).join('');
  const stamens = [[-6, -74, 3], [4, -84, 3.4], [13, -70, 3], [18, -56, 2.6], [-16, -58, 2.6], [-2, -60, 2.2]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f8dca6"/><circle cx="${x - 0.8}" cy="${y - 0.8}" r="${r * 0.42}" fill="#fff6df" opacity=".8"/>`).join('');
  return `
    <circle r="110" fill="#000" opacity=".14" transform="translate(0 8)"/>
    ${outer}
    <g transform="rotate(36)">${inner}</g>
    <circle r="24" fill="#6d1f37"/><circle r="17" fill="#a33a55" opacity=".9"/><circle r="8" fill="#5c1731" opacity=".9"/>
    <path d="M0 2 C6 -16 10 -44 8 -78 M0 2 C-6 -18 -12 -38 -16 -58 M0 2 C10 -16 18 -36 20 -56" fill="none" stroke="#f3cf98" stroke-width="4.4" stroke-linecap="round"/>
    ${stamens}`;
}

function leaves() {
  const leafPath = 'M0 0 C24 -32 72 -22 92 20 C56 42 18 30 0 0 Z';
  const leaf = (tx, ty, rot, sc) => `
    <g transform="translate(${tx} ${ty}) rotate(${rot}) scale(${sc})">
      <path d="${leafPath}" fill="url(#icLeaf)" stroke="#a9cdb8" stroke-width="1.4" stroke-opacity=".28"/>
      <path d="M4 3 C30 -2 58 6 86 19" fill="none" stroke="#d2e6c6" stroke-width="2" opacity=".34" stroke-linecap="round"/>
      <path d="M30 10 L36 -10 M48 13 L54 -4 M62 16 L67 6" fill="none" stroke="#c5dcb5" stroke-width="1.3" opacity=".22" stroke-linecap="round"/>
    </g>`;
  return leaf(222, 230, 150, 1.5) + leaf(292, 232, -30, 1.42) + leaf(252, 262, 108, 1.0) + leaf(230, 242, 196, 0.9);
}

function emblem() {
  return `
  <!-- 外圈金环 -->
  <circle cx="256" cy="256" r="230" fill="none" stroke="url(#icGold)" stroke-width="5.4" opacity=".92"/>
  <circle cx="256" cy="256" r="218" fill="none" stroke="#efd9b3" stroke-width="1.6" opacity=".4"/>
  <g fill="#e7c690" opacity=".8">
    <circle cx="256" cy="26" r="4"/><circle cx="256" cy="486" r="4"/><circle cx="26" cy="256" r="4"/><circle cx="486" cy="256" r="4"/>
  </g>
  <g fill="none" stroke="#e7c690" opacity=".42" stroke-width="1.8" stroke-linecap="round">
    <path d="M44 120 C50 114 56 114 62 120"/><path d="M452 398 C458 392 464 392 470 398"/>
  </g>
  <!-- 月晕 -->
  <circle cx="256" cy="212" r="172" fill="url(#icMoon)"/>
  <circle cx="256" cy="212" r="132" fill="none" stroke="#f3dfbb" stroke-width="1.2" opacity=".16"/>
  <circle cx="256" cy="212" r="148" fill="none" stroke="#f3dfbb" stroke-width="1" opacity=".09" stroke-dasharray="3 9"/>
  <!-- 木槿枝叶与花 -->
  <g>${leaves()}</g>
  <g transform="translate(258 194)">${flower()}</g>
  <!-- 旧砚 -->
  <g>
    <ellipse cx="250" cy="430" rx="150" ry="36" fill="#031012" opacity=".5"/>
    <ellipse cx="244" cy="390" rx="148" ry="57" fill="url(#icStone)" stroke="#e3c18d" stroke-width="2.4" stroke-opacity=".82"/>
    <ellipse cx="244" cy="385" rx="134" ry="47" fill="#1b2f39"/>
    <ellipse cx="244" cy="388" rx="116" ry="38" fill="url(#icPool)"/>
    <!-- 砚池墨光 -->
    <ellipse cx="224" cy="392" rx="64" ry="13" fill="url(#icInkGloss)"/>
    <path d="M136 380 C154 356 194 347 234 348" fill="none" stroke="#fbeacb" stroke-width="3" opacity=".5" stroke-linecap="round"/>
    <path d="M148 372 C166 356 194 350 216 350" fill="none" stroke="#ffffff" stroke-width="1.4" opacity=".35" stroke-linecap="round"/>
    <path d="M120 404 C150 432 204 443 252 444 C308 443 356 430 380 404" fill="none" stroke="#061216" stroke-width="5" opacity=".55" stroke-linecap="round"/>
    <path d="M368 372 C378 380 382 388 382 396" fill="none" stroke="#a7c7cf" stroke-width="2.4" opacity=".34" stroke-linecap="round"/>
    <!-- 水滴与涟漪 -->
    <circle cx="292" cy="394" r="5" fill="#b6d6d2" opacity=".6"/><circle cx="290.6" cy="392.4" r="1.6" fill="#ffffff" opacity=".8"/>
    <ellipse cx="292" cy="394" rx="16" ry="4.4" fill="none" stroke="#a8cfd0" stroke-width="1.4" opacity=".3"/>
    <ellipse cx="292" cy="394" rx="27" ry="7.4" fill="none" stroke="#a8cfd0" stroke-width="1.1" opacity=".16"/>
  </g>
  <!-- 搁在砚上的旧毛笔 -->
  <g>
    <path d="M410 300 L336 354" fill="none" stroke="#7a5a34" stroke-width="13" stroke-linecap="round" opacity=".6" transform="translate(2 3)"/>
    <path d="M410 300 L336 354" fill="none" stroke="url(#icGold)" stroke-width="11.5" stroke-linecap="round"/>
    <path d="M406 300 L342 347" fill="none" stroke="#fff6e2" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>
    <path d="M338 346 L322 358" fill="none" stroke="#5a4a34" stroke-width="15" stroke-linecap="round"/>
    <path d="M326 354 C308 364 288 380 268 398 C276 376 296 354 318 340 Z" fill="#181d24" stroke="#070b10" stroke-width="1.6"/>
    <path d="M272 396 C280 382 290 372 302 362" fill="none" stroke="#8ca6ad" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>
    <path d="M398 302 L406 300" fill="none" stroke="#3a2a1a" stroke-width="3" stroke-linecap="round" opacity=".5"/>
  </g>
  <!-- 胭脂色“槿”字印章 -->
  <g transform="rotate(6 406 404)">
    <rect x="368" y="366" width="78" height="78" rx="12" fill="#041012" opacity=".42" transform="translate(3 4)"/>
    <rect x="368" y="366" width="78" height="78" rx="12" fill="url(#icSeal)" stroke="#f6e4c8" stroke-width="2.6"/>
    <rect x="375" y="373" width="64" height="64" rx="7" fill="none" stroke="#fbead2" stroke-width="1.8" opacity=".8"/>
    <text x="407" y="424" text-anchor="middle" font-family="'KaiTi','STKaiti','SimSun','Noto Serif SC',serif" font-size="52" font-weight="700" fill="#fdf1dc">槿</text>
    <path d="M382 372 H388 M424 372 H430 M382 436 H388 M424 436 H430" stroke="#fbead2" stroke-width="2" opacity=".55"/>
  </g>
  <!-- 几点金屑 -->
  <g fill="#f6dfb5">
    <circle cx="118" cy="204" r="3.6" opacity=".75"/><circle cx="146" cy="164" r="2.2" opacity=".55"/>
    <circle cx="392" cy="146" r="3" opacity=".65"/><circle cx="422" cy="188" r="2" opacity=".5"/>
    <circle cx="102" cy="352" r="2.4" opacity=".5"/><circle cx="360" cy="302" r="2.4" opacity=".6"/>
    <circle cx="302" cy="110" r="2.2" opacity=".6"/><circle cx="198" cy="120" r="1.8" opacity=".45"/>
  </g>`;
}

/**
 * @param {'standard'|'maskable'} kind
 * @returns {string} 512×512 的完整 SVG
 */
export function buildIconSvg(kind = 'standard') {
  if (kind !== 'standard' && kind !== 'maskable') throw new Error(`未知图标类型：${kind}`);
  // maskable：整幅底色与纹样铺满；主体等比缩入中央安全圆（半径 0.4×512 = 204.8px 内）
  const inner = kind === 'maskable'
    ? `<g transform="translate(256 256) scale(0.72) translate(-256 -256)">${emblem()}</g>`
    : `<g transform="translate(256 256) scale(0.965) translate(-256 -256)">${emblem()}</g>`;
  const bgPattern = kind === 'maskable'
    ? `<g fill="none" stroke="#e7c690" opacity=".1">
         <circle cx="256" cy="256" r="238" stroke-width="2"/><circle cx="256" cy="256" r="212" stroke-width="1.2"/>
         <circle cx="256" cy="256" r="186" stroke-width="1" stroke-dasharray="2 10"/>
       </g>
       <g fill="none" stroke="#9fd0bd" stroke-width="26" opacity=".07" stroke-linecap="round">
         <path d="M-20 70 C60 40 110 110 190 80 C250 58 300 30 380 20"/>
         <path d="M150 520 C200 470 280 480 330 440 C380 402 430 420 540 380"/>
       </g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  ${DEFS}
  <rect width="512" height="512" fill="url(#icBg)"/>
  ${bgPattern}
  <g>${grains()}</g>
  ${inner}
  <rect width="512" height="512" fill="url(#icVig)"/>
</svg>`;
}

/** 图标输出清单：文件名、栅格尺寸、所用 SVG 版本 */
export const ICON_FILES = [
  { name: 'icon-192.png', size: 192, kind: 'standard', purpose: 'any' },
  { name: 'icon-512.png', size: 512, kind: 'standard', purpose: 'any' },
  { name: 'icon-maskable-512.png', size: 512, kind: 'maskable', purpose: 'maskable' },
  { name: 'apple-touch-icon.png', size: 180, kind: 'standard', purpose: 'apple-touch-icon' },
];

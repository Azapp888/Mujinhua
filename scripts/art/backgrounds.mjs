/**
 * 《木槿与砚》本地场景美术生成器
 * ------------------------------------------------------------
 * 14 张 9:16 的原创矢量氛围插画：暮色、旧屋、雨、白房间与天台。
 * 所有家暴 / 戒同所 / 轻生相关画面均以阴影、空房间、冷光、雨与剪影意象化呈现。
 * 输出为 720×1280 viewBox 的 SVG，由 generate-local-assets.mjs 转为 1080×1920 WebP。
 */

const COMMON = `
<defs>
  <radialGradient id="sunGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff0d1" stop-opacity=".9"/>
    <stop offset=".32" stop-color="#ffc991" stop-opacity=".48"/>
    <stop offset="1" stop-color="#ffb47c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="hibPink" cx=".36" cy=".32" r=".82">
    <stop offset="0" stop-color="#ffe0d8"/><stop offset=".46" stop-color="#eaa0ab"/><stop offset="1" stop-color="#b25e78"/>
  </radialGradient>
  <radialGradient id="hibCoral" cx=".36" cy=".32" r=".82">
    <stop offset="0" stop-color="#ffe2c8"/><stop offset=".46" stop-color="#ef9e88"/><stop offset="1" stop-color="#b75861"/>
  </radialGradient>
  <radialGradient id="hibPale" cx=".36" cy=".32" r=".82">
    <stop offset="0" stop-color="#fff3e7"/><stop offset=".5" stop-color="#ecc3c1"/><stop offset="1" stop-color="#bd8493"/>
  </radialGradient>
  <linearGradient id="leafG" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#4d7d6e"/><stop offset=".55" stop-color="#275852"/><stop offset="1" stop-color="#133638"/>
  </linearGradient>
  <linearGradient id="metalG" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#d6c2a5"/><stop offset=".5" stop-color="#9e8569"/><stop offset="1" stop-color="#5b4a3d"/>
  </linearGradient>
  <filter id="blurBig" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="blurMid" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="blurSmall" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>`;

const wrap = (body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280" width="720" height="1280">${COMMON}${defs}${body}</svg>`;

const rng = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

function cloud(cx, cy, s, fill, opacity = 0.6) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})" fill="${fill}" opacity="${opacity}" filter="url(#blurMid)">
    <ellipse cx="0" cy="0" rx="125" ry="38"/>
    <ellipse cx="-64" cy="13" rx="84" ry="29"/>
    <ellipse cx="56" cy="17" rx="100" ry="32"/>
    <ellipse cx="-22" cy="-24" rx="68" ry="30"/>
    <ellipse cx="38" cy="-18" rx="56" ry="28"/>
  </g>`;
}

function leaf(x, y, s = 1, rot = 0, opacity = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${opacity}">
    <path d="M0 0 C24 -31 70 -21 88 18 C53 39 18 29 0 0 Z" fill="url(#leafG)"/>
    <path d="M4 3 C30 -2 56 6 82 18" fill="none" stroke="#c6d4a9" stroke-width="1.6" opacity=".28" stroke-linecap="round"/>
    <path d="M28 10 L35 -11 M46 13 L52 -4 M61 16 L67 4" fill="none" stroke="#b7caa1" stroke-width="1.1" opacity=".18"/>
  </g>`;
}

function hibiscus(x, y, s = 1, rot = 0, grad = 'hibPink', opacity = 1, center = '#7a223a') {
  const petals = [0, 72, 144, 216, 288].map((deg) =>
    `<ellipse cx="0" cy="-25" rx="23" ry="31" transform="rotate(${deg})" fill="url(#${grad})"/>`).join('');
  const veins = [0, 72, 144, 216, 288].map((deg) =>
    `<path d="M0 -10 Q-5 -28 0 -48" transform="rotate(${deg})"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${opacity}">
    ${petals}
    <g fill="none" stroke="#fff0e8" stroke-width="1.2" opacity=".3">${veins}</g>
    <circle r="9" fill="${center}"/><circle r="5.5" fill="#c34d67" opacity=".78"/>
    <path d="M0 2 Q7 -12 7.5 -30" fill="none" stroke="#f5d1a1" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="7.5" cy="-32" r="4.2" fill="#f5d59e"/><circle cx="12" cy="-27" r="2.6" fill="#f5d59e"/><circle cx="3" cy="-34" r="2.2" fill="#f5d59e"/>
  </g>`;
}

function petal(x, y, s = 1, rot = 0, opacity = 0.8, fill = '#f3b5b9') {
  return `<path d="M0 -12 C10 -16 16 -4 8 4 C2 10 -8 14 -12 8 C-15 2 -8 -8 0 -12 Z" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${fill}" opacity="${opacity}"/>`;
}

function bokeh(x, y, r, color, opacity = 0.4) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}" filter="url(#blurSmall)"/>`;
}

function rainGroup(x, y, w, h, count, seed, opacity = 0.36, color = '#d8edf2') {
  const rand = rng(seed);
  const lines = Array.from({ length: count }, () => {
    const lx = x + rand() * w;
    const ly = y + rand() * h;
    const len = 28 + rand() * 58;
    return `<line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${(lx - len * 0.25).toFixed(1)}" y2="${(ly + len).toFixed(1)}"/>`;
  }).join('');
  return `<g stroke="${color}" stroke-width="1.25" stroke-linecap="round" opacity="${opacity}">${lines}</g>`;
}

function branchList(branches) {
  return branches.map(([w, d]) => `<path d="${d}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`).join('');
}

// ─────────────────────────── 1. 标题：暮色窗前的木槿与砚 ───────────────────────────

function bgTitle() {
  const defs = `
  <linearGradient id="tSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#061721"/><stop offset=".36" stop-color="#17414a"/><stop offset=".62" stop-color="#4d6870"/>
    <stop offset=".8" stop-color="#b2756f"/><stop offset=".93" stop-color="#e9a07f"/><stop offset="1" stop-color="#f5c798"/>
  </linearGradient>
  <linearGradient id="tWall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0d252c"/><stop offset=".6" stop-color="#0a1b22"/><stop offset="1" stop-color="#061116"/>
  </linearGradient>
  <linearGradient id="tSill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3e5a5d"/><stop offset=".2" stop-color="#223b40"/><stop offset="1" stop-color="#0e2025"/>
  </linearGradient>
  <linearGradient id="tVase" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#a9c9bf"/><stop offset=".35" stop-color="#5b9390"/><stop offset="1" stop-color="#224c53"/>
  </linearGradient>
  <radialGradient id="tLamp" cx=".42" cy=".36" r=".72">
    <stop offset="0" stop-color="#fff0c8"/><stop offset=".45" stop-color="#f0b477"/><stop offset="1" stop-color="#a55b43"/>
  </radialGradient>
  <linearGradient id="tCurtain" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#8fb6b5" stop-opacity=".56"/><stop offset=".55" stop-color="#487c82" stop-opacity=".3"/><stop offset="1" stop-color="#173d45" stop-opacity=".12"/>
  </linearGradient>
  <linearGradient id="tStone" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3e4e58"/><stop offset=".5" stop-color="#1e2b34"/><stop offset="1" stop-color="#0b1319"/>
  </linearGradient>
  <clipPath id="tWin"><path d="M84 144 Q84 78 150 78 H570 Q636 78 636 144 V974 H84 Z"/></clipPath>`;
  const random = rng(1701);
  const glassDrops = Array.from({ length: 36 }, () => {
    const x = 100 + random() * 520;
    const y = 90 + random() * 850;
    const r = 1.2 + random() * 2.6;
    return `<g opacity="${(0.2 + random() * 0.35).toFixed(2)}"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 7 + random() * 18).toFixed(1)}" stroke="#d6eef2" stroke-width="1"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 1.4).toFixed(1)}" fill="#d4edf2"/></g>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="url(#tWall)"/>
  <rect x="0" y="0" width="720" height="120" fill="#07151c"/>
  <!-- 窗外 -->
  <g clip-path="url(#tWin)">
    <rect x="70" y="70" width="590" height="930" fill="url(#tSky)"/>
    <circle cx="526" cy="776" r="255" fill="url(#sunGlow)"/>
    <circle cx="526" cy="776" r="48" fill="#ffe7bf" opacity=".86"/>
    ${cloud(394, 292, 1.15, '#6f979b', 0.33)}
    ${cloud(568, 198, 0.72, '#4b7980', 0.3)}
    ${cloud(470, 486, 1.4, '#dfa38e', 0.35)}
    ${cloud(206, 368, 0.8, '#719797', 0.25)}
    <!-- 远城剪影 -->
    <g fill="#12313b" opacity=".86">
      <path d="M50 820 L114 820 L114 778 L158 748 L206 778 L206 808 L272 808 L272 770 L324 744 L374 770 L374 822 L442 822 L442 792 L500 766 L548 790 L548 832 L612 832 L612 794 L666 774 L720 800 L760 840 L760 990 L50 990 Z"/>
    </g>
    <g fill="#0b232b">
      <path d="M50 884 L124 854 L184 874 L184 990 L50 990 Z"/>
      <path d="M204 862 L270 840 L334 848 L402 828 L466 852 L466 990 L204 990 Z"/>
      <path d="M500 866 L552 846 L626 864 L692 842 L760 862 L760 990 L500 990 Z"/>
    </g>
    <g fill="#f0b076" opacity=".7">
      <rect x="136" y="878" width="13" height="20" rx="1"/><rect x="290" y="866" width="16" height="22" rx="1"/>
      <rect x="380" y="856" width="12" height="18" rx="1"/><rect x="574" y="880" width="14" height="20" rx="1"/>
      <rect x="648" y="874" width="13" height="20" rx="1"/><rect x="92" y="902" width="10" height="16" rx="1"/>
    </g>
    <!-- 玻璃反光 -->
    <path d="M286 70 L386 70 L198 980 L98 980 Z" fill="#d6f4f5" opacity=".045"/>
    <path d="M442 70 L474 70 L286 980 L254 980 Z" fill="#d6f4f5" opacity=".035"/>
    <g filter="url(#blurSmall)">${bokeh(212, 760, 22, '#ffc68a', 0.15)}${bokeh(640, 820, 28, '#ffb579', 0.16)}</g>
    <!-- 雨丝 -->
    ${rainGroup(80, 76, 560, 900, 72, 113, 0.32)}
    ${glassDrops}
    <!-- 窗帘 -->
    <path d="M66 60 C144 76 172 220 142 440 C122 610 156 846 92 1060 L48 1060 L48 60 Z" fill="url(#tCurtain)"/>
    <path d="M644 60 C578 86 552 248 580 466 C594 606 568 832 622 1040 L672 1040 L672 60 Z" fill="url(#tCurtain)"/>
    <g fill="none" stroke="#d4ebe6" stroke-width="1.4" opacity=".14">
      <path d="M100 80 C142 290 104 610 120 1000"/><path d="M126 90 C160 320 122 640 136 980"/>
      <path d="M620 86 C578 310 614 620 598 990"/><path d="M640 108 C600 340 630 620 612 950"/>
    </g>
  </g>
  <!-- 窗框 -->
  <g fill="none">
    <path d="M84 144 Q84 78 150 78 H570 Q636 78 636 144 V974 H84 Z" stroke="#0a1c22" stroke-width="22"/>
    <path d="M84 144 Q84 78 150 78 H570 Q636 78 636 144 V974" stroke="#3d5a5e" stroke-width="5" opacity=".8"/>
    <path d="M76 144 Q76 68 150 68 H570 Q644 68 644 144" stroke="#4b6b6c" stroke-width="2.2" opacity=".5"/>
  </g>
  <g fill="#10282e" stroke="#07161b" stroke-width="2">
    <rect x="348" y="80" width="19" height="897"/><rect x="84" y="524" width="552" height="16"/>
  </g>
  <g fill="none" stroke="#53757a" stroke-width="1.6" opacity=".45">
    <path d="M353 86 V970"/><path d="M88 528 H632"/>
  </g>
  <!-- 窗台与木板墙 -->
  <rect x="26" y="970" width="668" height="46" rx="3" fill="url(#tSill)"/>
  <rect x="26" y="970" width="668" height="3" fill="#85a5a1" opacity=".38"/>
  <g stroke="#071419" stroke-width="2" opacity=".6">
    <line x1="0" y1="1090" x2="720" y2="1090"/><line x1="0" y1="1174" x2="720" y2="1174"/>
    <line x1="0" y1="1252" x2="720" y2="1252"/>
  </g>
  <rect x="0" y="1016" width="720" height="280" fill="#061217" opacity=".36"/>
  <!-- 吊灯 -->
  <g>
    <circle cx="626" cy="192" r="138" fill="url(#sunGlow)" opacity=".55"/>
    <line x1="626" y1="0" x2="626" y2="128" stroke="#0b1a1e" stroke-width="4"/>
    <rect x="608" y="124" width="36" height="10" rx="3" fill="#3d2d28"/>
    <ellipse cx="626" cy="192" rx="42" ry="58" fill="url(#tLamp)" opacity=".95"/>
    <ellipse cx="626" cy="192" rx="42" ry="58" fill="none" stroke="#7a4839" stroke-width="2" opacity=".48"/>
    <g fill="none" stroke="#9a5d44" stroke-width="1.3" opacity=".4">
      <ellipse cx="626" cy="192" rx="24" ry="57"/><ellipse cx="626" cy="192" rx="9" ry="57"/><path d="M586 180 H666"/><path d="M592 214 H660"/>
    </g>
    <rect x="610" y="246" width="32" height="8" rx="2" fill="#3d2d28"/>
    <path d="M626 254 C620 272 630 286 623 306" fill="none" stroke="#b36f51" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="623" cy="312" r="6" fill="#9c5c48"/>
  </g>
  <!-- 木槿枝 -->
  <g stroke="#30262a">
    ${branchList([
      [8, 'M234 826 C228 764 208 700 170 650'],
      [6.5, 'M234 824 C250 770 286 704 322 654'],
      [5.5, 'M226 782 C240 742 250 694 246 640'],
      [4.5, 'M207 718 C182 700 150 684 126 678'],
      [4, 'M262 748 C290 728 322 710 350 702'],
    ])}
  </g>
  ${leaf(188, 680, 0.44, -58, 0.92)}${leaf(214, 730, 0.42, -22, 0.88)}${leaf(264, 704, 0.4, 34, 0.92)}
  ${leaf(298, 686, 0.36, 20, 0.86)}${leaf(244, 766, 0.35, -62, 0.8)}${leaf(152, 682, 0.34, 198, 0.82)}
  ${leaf(330, 688, 0.33, 28, 0.82)}${leaf(228, 700, 0.3, -78, 0.85)}${leaf(116, 672, 0.28, 206, 0.8)}
  ${hibiscus(164, 642, 0.82, -12, 'hibPink')}
  ${hibiscus(320, 648, 1.02, 10, 'hibPink')}
  ${hibiscus(246, 606, 0.72, 18, 'hibCoral')}
  ${hibiscus(110, 660, 0.58, -24, 'hibCoral')}
  ${hibiscus(358, 704, 0.52, 30, 'hibPale', 0.95)}
  <g fill="#b9637a"><ellipse cx="286" cy="618" rx="9" ry="16" transform="rotate(28 286 618)"/><path d="M284 632 C270 628 268 618 276 614 C284 622 286 624 292 614 C300 622 296 632 284 632 Z" fill="#27564f"/></g>
  <!-- 青瓷花瓶 -->
  <g>
    <path d="M204 910 C188 894 183 878 191 866 L276 866 C284 878 279 894 263 910 Z" fill="#17383f" opacity=".65"/>
    <path d="M214 974 C180 946 178 902 204 876 C216 864 222 846 220 824 L250 824 C248 846 254 864 266 876 C292 902 290 946 256 974 Z" fill="url(#tVase)" stroke="#163c44" stroke-opacity=".55" stroke-width="2"/>
    <ellipse cx="235" cy="824" rx="17" ry="6" fill="#1a444b"/><ellipse cx="235" cy="824" rx="17" ry="6" fill="none" stroke="#b7d4ca" stroke-width="1.5" opacity=".55"/>
    <path d="M208 898 C224 902 252 902 270 894" fill="none" stroke="#d4e8dc" stroke-width="1.7" opacity=".32"/>
    <path d="M214 930 C230 938 250 936 264 926" fill="none" stroke="#143d45" stroke-width="1.4" opacity=".44"/>
    <path d="M214 892 C216 912 224 934 236 948" fill="none" stroke="#e1f1e7" stroke-width="5" opacity=".2" stroke-linecap="round"/>
    <g fill="none" stroke="#d1e3d5" stroke-width="1.2" opacity=".3">
      <path d="M218 868 Q229 880 224 893 Q239 892 242 878"/><path d="M251 898 L260 914 L248 924 L258 940"/><path d="M222 946 L233 954 L240 963"/>
    </g>
  </g>
  <!-- 宣纸与旧砚 -->
  <g>
    <path d="M352 986 L640 972 L652 1044 L372 1054 Z" fill="#ead8b9" opacity=".93"/>
    <path d="M352 986 L640 972 L645 996 L358 1012 Z" fill="#f5e8d0" opacity=".6"/>
    <g fill="none" stroke="#5b4a44" stroke-linecap="round" opacity=".27">
      <path d="M390 1014 C430 1002 456 1026 494 1012 C528 1000 552 1020 582 1008" stroke-width="2.2"/>
      <path d="M398 1030 C422 1024 444 1034 462 1028 M500 1028 C530 1020 552 1032 580 1024" stroke-width="1.6"/>
      <path d="M610 996 L624 1018 M612 1010 L622 1004" stroke-width="1.4" opacity=".6"/>
    </g>
    <path d="M398 982 Q410 948 460 948 L598 956 Q630 962 624 986 Q602 1006 534 1002 L426 994 Q400 992 398 982 Z" fill="url(#tStone)" stroke="#071015" stroke-width="2.2"/>
    <ellipse cx="506" cy="976" rx="76" ry="14" fill="#0a1117" stroke="#53626b" stroke-opacity=".5" stroke-width="1.6"/>
    <ellipse cx="506" cy="977" rx="52" ry="7.5" fill="#131e28"/>
    <path d="M460 975 Q506 965 552 975" fill="none" stroke="#8098a5" stroke-width="1.4" opacity=".38"/>
    <path d="M508 968 C536 960 572 948 608 934" fill="none" stroke="url(#metalG)" stroke-width="7" stroke-linecap="round"/>
    <path d="M508 968 C536 960 572 948 608 934" fill="none" stroke="#ead9b9" stroke-width="1.5" stroke-linecap="round" opacity=".35"/>
    <path d="M604 936 C620 928 636 922 650 920 C640 934 628 944 612 950 Z" fill="#2a2228"/>
    <path d="M600 936 L615 926" stroke="#c9af85" stroke-width="3.5" stroke-linecap="round"/>
  </g>
  <!-- 飘落花瓣 -->
  ${petal(160, 800, 0.8, 30, 0.68)}${petal(322, 760, 0.55, -20, 0.6)}${petal(376, 880, 0.65, 60, 0.52)}
  ${petal(592, 706, 0.5, -40, 0.46)}${petal(112, 920, 0.5, 20, 0.58)}${petal(452, 1122, 0.75, 14, 0.46)}
  ${petal(540, 860, 0.42, 120, 0.5)}${petal(292, 540, 0.5, -30, 0.44)}
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 2. 旧屋的黄昏 ───────────────────────────

function bgHomeDusk() {
  const defs = `
  <linearGradient id="dSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#744e46"/><stop offset=".28" stop-color="#c07f5d"/><stop offset=".55" stop-color="#efb67c"/><stop offset=".8" stop-color="#f8d6a2"/>
  </linearGradient>
  <linearGradient id="dWall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d5a87e"/><stop offset=".5" stop-color="#b98b69"/><stop offset="1" stop-color="#87634f"/>
  </linearGradient>
  <linearGradient id="dRoof" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6c463a"/><stop offset="1" stop-color="#302323"/>
  </linearGradient>
  <linearGradient id="dGround" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7b6555"/><stop offset=".5" stop-color="#574b44"/><stop offset="1" stop-color="#2d2d2f"/>
  </linearGradient>
  <linearGradient id="dWood" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#67473a"/><stop offset=".6" stop-color="#3f2f2b"/><stop offset="1" stop-color="#211b1c"/>
  </linearGradient>
  <linearGradient id="dWindow" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#9a6c54"/><stop offset=".4" stop-color="#e1a86f"/><stop offset="1" stop-color="#6e4b3e"/>
  </linearGradient>
  <radialGradient id="dSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4d8"/><stop offset=".5" stop-color="#ffc680" stop-opacity=".75"/><stop offset="1" stop-color="#ffb06b" stop-opacity="0"/></radialGradient>
  <linearGradient id="dRay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe4b7" stop-opacity=".34"/><stop offset="1" stop-color="#ffe4b7" stop-opacity="0"/></linearGradient>`;
  const random = rng(88);
  const dust = Array.from({ length: 30 }, () => {
    const x = 120 + random() * 540;
    const y = 220 + random() * 760;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + random() * 2.2).toFixed(1)}" fill="#ffe8bf" opacity="${(0.15 + random() * 0.35).toFixed(2)}"/>`;
  }).join('');
  const tiles = Array.from({ length: 20 }, (_, i) => {
    const x = 10 + i * 37;
    return `<path d="M${x} 604 Q${x + 18} 576 ${x + 36} 604" fill="none" stroke="#b58578" stroke-width="2" opacity=".3"/><path d="M${x} 610 Q${x + 18} 584 ${x + 36} 610" fill="none" stroke="#241a1b" stroke-width="3.5" opacity=".55"/>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="#5d443c"/>
  <!-- 天空 -->
  <rect width="720" height="720" fill="url(#dSky)"/>
  <circle cx="542" cy="382" r="250" fill="url(#dSun)"/>
  <circle cx="542" cy="382" r="64" fill="#fff1cf" opacity=".9"/>
  ${cloud(246, 240, 1.2, '#f5c395', 0.5)}
  ${cloud(620, 272, 0.85, '#e8ad82', 0.45)}
  ${cloud(430, 448, 1.2, '#ffe0ac', 0.35)}
  <g stroke="#5e4640" stroke-width="2" fill="none" opacity=".36" stroke-linecap="round">
    <path d="M130 190 q9 -12 18 0 q9 -12 18 0"/><path d="M176 166 q7 -9 14 0 q7 -9 14 0"/><path d="M604 170 q7 -9 14 0 q7 -9 14 0"/>
  </g>
  <!-- 远处屋顶 -->
  <g opacity=".8">
    <path d="M0 620 L0 520 L70 490 L138 512 L176 540 L248 510 L326 536 L392 500 L470 530 L546 492 L630 524 L720 496 L720 640 Z" fill="#7c5c50"/>
    <g stroke="#4c3934" stroke-width="2.4" opacity=".5">
      <path d="M50 498 L84 536 M84 536 L110 504 M142 532 L174 548 M312 520 L350 518 M452 522 L472 540 M602 514 L632 530"/>
    </g>
  </g>
  <!-- 院墙 -->
  <rect x="0" y="604" width="720" height="500" fill="url(#dWall)"/>
  <path d="M0 604 H720 L720 642 Q660 630 600 644 Q540 660 480 642 Q420 628 360 646 Q300 664 240 644 Q180 626 120 646 Q60 662 0 642 Z" fill="url(#dRoof)"/>
  ${tiles}
  <g opacity=".17" fill="none" stroke="#5e4338" stroke-width="1.6">
    <path d="M40 930 q34 -46 62 -8 q22 28 -10 58 q-28 24 -44 58"/><path d="M386 700 q18 40 -10 72 q-26 34 8 62"/>
    <path d="M638 780 q-20 54 14 80 q22 22 -2 56"/><path d="M304 890 q22 -26 50 -12 M320 904 q18 -18 36 -10"/>
  </g>
  <!-- 窗 -->
  <g>
    <rect x="72" y="674" width="224" height="254" fill="#3c2c29" rx="3"/>
    <rect x="88" y="690" width="192" height="222" fill="url(#dWindow)"/>
    <path d="M88 690 H280 V742 H88 Z" fill="#5c4035" opacity=".5"/>
    <rect x="88" y="780" width="194" height="12" fill="#44322e"/><rect x="174" y="690" width="12" height="222" fill="#44322e"/>
    <g fill="#fff0ce" opacity=".25"><path d="M96 694 L134 694 L96 790 Z"/><path d="M186 694 L214 694 L186 770 Z"/></g>
    <path d="M68 674 H300 V688 H68 Z" fill="#2e2322"/><path d="M62 928 H310 V946 H62 Z" fill="#4c372f"/>
    <path d="M62 928 H310" stroke="#d6ad7c" stroke-width="2" opacity=".35"/>
    <rect x="134" y="756" width="40" height="56" rx="4" fill="#5d4438" opacity=".7"/><path d="M154 756 V812" stroke="#2d2221" stroke-width="2" opacity=".5"/>
  </g>
  <!-- 木门 -->
  <g>
    <rect x="482" y="684" width="180" height="398" fill="#3f2e29" rx="3"/>
    <rect x="496" y="698" width="150" height="380" fill="url(#dWood)"/>
    <g fill="none" stroke="#241b1b" stroke-width="2.5" opacity=".55">
      <rect x="516" y="724" width="110" height="142"/><rect x="516" y="886" width="110" height="168"/>
      <path d="M568 724 V1008"/><path d="M508 868 H636"/>
    </g>
    <g fill="none" stroke="#9b7a64" stroke-width="1.3" opacity=".25">
      <path d="M522 740 H620 M522 756 H598 M526 904 H620 M526 924 H602"/>
    </g>
    <circle cx="604" cy="846" r="12" fill="none" stroke="#b68a63" stroke-width="4.2" opacity=".8"/>
    <circle cx="604" cy="833" r="4.4" fill="#b68a63" opacity=".8"/>
    <path d="M476 676 H668" stroke="#2b2020" stroke-width="12" stroke-linecap="round" opacity=".75"/>
  </g>
  <!-- 攀墙木槿 -->
  <g stroke="#4d3a32">
    ${branchList([
      [10, 'M676 1014 C632 944 580 860 548 780 C532 736 500 700 466 668'],
      [6.5, 'M586 866 C546 822 520 794 482 774'],
      [5.5, 'M552 792 C588 760 620 712 646 664'],
      [4.5, 'M614 902 C650 872 668 832 684 790'],
    ])}
  </g>
  ${leaf(640, 930, 0.58, -22, 0.96)}${leaf(594, 880, 0.52, -60, 0.95)}${leaf(552, 810, 0.48, -32, 0.92)}
  ${leaf(516, 800, 0.4, 190, 0.88)}${leaf(602, 774, 0.46, 22, 0.94)}${leaf(626, 724, 0.4, -40, 0.9)}
  ${leaf(656, 838, 0.42, 28, 0.92)}${leaf(674, 978, 0.44, -18, 0.9)}${leaf(468, 690, 0.37, 195, 0.86)}
  ${leaf(504, 742, 0.34, 214, 0.86)}${leaf(570, 900, 0.36, 16, 0.9)}
  ${hibiscus(646, 668, 0.7, 8, 'hibPink')}
  ${hibiscus(474, 770, 0.58, -12, 'hibCoral')}
  ${hibiscus(576, 760, 0.82, 16, 'hibPink')}
  ${hibiscus(678, 794, 0.55, 24, 'hibCoral')}
  ${hibiscus(548, 870, 0.46, -8, 'hibPale')}
  ${hibiscus(464, 668, 0.46, 12, 'hibCoral')}
  <!-- 地面 -->
  <rect x="0" y="1042" width="720" height="238" fill="url(#dGround)"/>
  <g stroke="#2b2526" stroke-width="2" opacity=".38">
    <path d="M0 1120 H720"/><path d="M0 1210 H720"/><path d="M120 1042 L46 1280"/><path d="M300 1042 L250 1280"/><path d="M468 1042 L520 1280"/><path d="M638 1042 L708 1280"/>
  </g>
  <ellipse cx="448" cy="1160" rx="260" ry="64" fill="#1b181a" opacity=".26" filter="url(#blurMid)"/>
  <!-- 长凳与小凳 -->
  <g fill="#302525">
    <path d="M348 918 H592 V940 H348 Z"/><path d="M366 940 L352 1052 H372 L386 940 Z"/><path d="M574 940 L590 1052 H570 L556 940 Z"/>
    <path d="M380 978 H566 V992 H380 Z" opacity=".8"/>
    <g transform="translate(232 1006)"><path d="M0 0 H56 V14 H0 Z"/><path d="M5 14 L0 54 H12 L18 14 Z"/><path d="M51 14 L56 54 H44 L38 14 Z"/><path d="M18 38 H38 V46 H18 Z" opacity=".7"/></g>
  </g>
  <!-- 暖光与光束 -->
  <polygon points="560,90 720,120 720,940 370,1280 90,1280 290,520" fill="url(#dRay)" opacity=".55"/>
  <polygon points="500,0 720,0 720,510 373,1280 135,1280" fill="url(#dRay)" opacity=".22"/>
  <ellipse cx="542" cy="384" rx="370" ry="320" fill="url(#sunGlow)" opacity=".36"/>
  <!-- 灰尘光点 -->
  <g filter="url(#blurSmall)" opacity=".8">${bokeh(288, 332, 24, '#ffd6a1', 0.2)}${bokeh(592, 578, 20, '#ffd6a1', 0.15)}${bokeh(170, 740, 16, '#ffe0b5', 0.12)}</g>
  ${dust}
  ${petal(112, 986, 0.72, 40, 0.85)}${petal(704, 1090, 0.6, -18, 0.7)}${petal(318, 1076, 0.52, 80, 0.55)}
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 3. 雨夜里的旧屋 ───────────────────────────

function bgHomeNight() {
  const defs = `
  <linearGradient id="nWall" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0a1320"/><stop offset=".55" stop-color="#122131"/><stop offset="1" stop-color="#0a1019"/>
  </linearGradient>
  <linearGradient id="nFloor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#151c26"/><stop offset="1" stop-color="#060b11"/>
  </linearGradient>
  <linearGradient id="nDoor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#273a4a"/><stop offset=".55" stop-color="#172a38"/><stop offset="1" stop-color="#0f1c28"/>
  </linearGradient>
  <linearGradient id="nWindow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0a192a"/><stop offset=".6" stop-color="#1c4054"/><stop offset="1" stop-color="#4a6874"/>
  </linearGradient>
  <radialGradient id="nLamp" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#ffe1ad"/><stop offset=".5" stop-color="#e39a57"/><stop offset="1" stop-color="#9d5632"/></radialGradient>
  <linearGradient id="nCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc985" stop-opacity=".38"/><stop offset="1" stop-color="#ffb36a" stop-opacity="0"/></linearGradient>
  <clipPath id="nWinClip"><rect x="54" y="140" width="170" height="386" rx="5"/></clipPath>
  <clipPath id="nDoorClip"><rect x="444" y="170" width="232" height="828"/></clipPath>`;
  const body = `
  <rect width="720" height="1280" fill="url(#nWall)"/>
  <!-- 墙角与踢脚线 -->
  <path d="M0 0 H720 V150 L470 202 V1010 L0 950 Z" fill="#0a131e" opacity=".38"/>
  <path d="M0 930 L720 1012 V1280 H0 Z" fill="url(#nFloor)"/>
  <g stroke="#23303e" stroke-width="1.4" opacity=".35">
    <path d="M0 1020 L720 1072"/><path d="M0 1124 L720 1152"/><path d="M0 1222 L720 1238"/>
    <path d="M180 955 L92 1280"/><path d="M370 978 L350 1280"/><path d="M560 1000 L616 1280"/>
  </g>
  <!-- 左侧雨窗 -->
  <g>
    <rect x="42" y="128" width="194" height="410" rx="7" fill="#07111a"/>
    <g clip-path="url(#nWinClip)">
      <rect x="54" y="140" width="170" height="386" fill="url(#nWindow)"/>
      <g fill="#091a28" opacity=".8"><path d="M54 440 L94 400 V455 H54 Z"/><path d="M152 404 L188 380 V455 H152 Z"/></g>
      <g fill="#ffbd78" opacity=".65"><rect x="112" y="418" width="7" height="11"/><rect x="132" y="408" width="6" height="9"/><rect x="180" y="432" width="7" height="11"/></g>
      <circle cx="146" cy="330" r="80" fill="#6ea5b3" opacity=".12" filter="url(#blurMid)"/>
      ${rainGroup(52, 138, 174, 388, 36, 19, 0.45)}
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="${68 + i * 23}" y1="${160 + (i % 3) * 20}" x2="${68 + i * 23}" y2="${168 + (i % 3) * 20}" stroke="#c6e2ea" stroke-width="2.2" opacity=".35" stroke-linecap="round"/>`).join('')}
    </g>
    <rect x="136" y="140" width="10" height="386" fill="#07111a"/><rect x="54" y="326" width="170" height="9" fill="#07111a"/>
    <rect x="34" y="128" width="208" height="10" fill="#253340"/><rect x="34" y="530" width="210" height="16" fill="#1c2a37"/>
    <rect x="56" y="548" width="172" height="8" fill="#2e3a45" opacity=".55"/>
  </g>
  <!-- 磨砂玻璃门与投射其上的巨大影子 -->
  <g>
    <rect x="428" y="146" width="264" height="880" rx="4" fill="#1e2e3a"/>
    <g clip-path="url(#nDoorClip)">
      <rect x="444" y="170" width="232" height="828" fill="url(#nDoor)"/>
      <rect x="444" y="170" width="232" height="828" fill="#3a6070" opacity=".16"/>
      <g transform="translate(432 114) skewY(-3.5)">
        <g fill="#030911" opacity=".86" filter="url(#blurSmall)">
          <ellipse cx="142" cy="162" rx="47" ry="55"/>
          <path d="M96 212 C48 222 26 292 30 380 L24 520 L48 800 L104 800 L126 560 L180 800 L226 800 L218 512 C230 400 232 312 206 246 C188 222 160 214 142 214 Z"/>
          <path d="M198 288 C262 250 320 178 356 82 C372 52 404 58 400 102 C380 208 316 300 214 370 Z"/>
          <path d="M356 84 C384 66 398 90 380 122 L340 176 C340 132 342 102 356 84 Z"/>
          <path d="M44 392 C6 444 -6 520 4 598 L-26 732 L18 748 L68 594 C78 520 72 448 54 416 Z"/>
          <path d="M180 432 L142 506 L188 508 L230 440 Z" opacity=".6"/>
        </g>
        <!-- 影子中的光带 -->
        <g fill="#5a7c89" opacity=".15">
          <path d="M130 240 C162 236 188 256 206 286 L194 360 C176 310 150 282 116 270 Z"/>
        </g>
      </g>
      <rect x="444" y="170" width="232" height="28" fill="#4f7180" opacity=".17"/>
      <!-- 门格 -->
      <g fill="#0d1c28">
        <rect x="552" y="170" width="10" height="828"/><rect x="444" y="388" width="232" height="10"/><rect x="444" y="612" width="232" height="10"/><rect x="444" y="832" width="232" height="10"/>
      </g>
      <g fill="#84a3ad" opacity=".16">
        <rect x="455" y="170" width="2" height="828"/><rect x="562" y="170" width="2" height="828"/>
      </g>
      <rect x="444" y="170" width="232" height="828" fill="#0a1722" opacity=".18"/>
    </g>
    <rect x="428" y="146" width="264" height="16" fill="#3e5260"/><rect x="430" y="1008" width="260" height="18" fill="#101a24"/>
    <rect x="654" y="586" width="10" height="56" rx="4" fill="#80909a" opacity=".5"/>
  </g>
  <!-- 倾斜吊灯 -->
  <g>
    <path d="M302 0 C298 92 332 186 350 276" fill="none" stroke="#080d14" stroke-width="4"/>
    <g transform="translate(369 330) rotate(22)">
      <path d="M-12 -62 L12 -62 L96 70 L-96 70 Z" fill="#5d3a2d" opacity=".95"/>
      <path d="M-12 -62 L12 -62 L96 70 L-96 70 Z" fill="url(#nCone)" opacity=".26"/>
      <ellipse cx="0" cy="70" rx="96" ry="18" fill="#f4c07d"/>
      <ellipse cx="0" cy="72" rx="64" ry="12" fill="#ffe8ba" opacity=".9" filter="url(#blurSmall)"/>
      <ellipse cx="0" cy="70" rx="96" ry="18" fill="none" stroke="#2e1e1a" stroke-width="4" opacity=".65"/>
      <circle cx="0" cy="62" r="28" fill="url(#nLamp)" filter="url(#blurSmall)"/>
      <path d="M-92 62 C-120 120 -150 200 -182 310 L202 310 C160 206 130 126 94 62 Z" fill="url(#nCone)" opacity=".24" filter="url(#blurMid)"/>
    </g>
    <ellipse cx="296" cy="1046" rx="268" ry="66" fill="#e6a15f" opacity=".12" filter="url(#blurBig)"/>
  </g>
  <!-- 倒下的椅子 -->
  <g transform="rotate(-66 167 948)" fill="#0b131a" stroke="#273440" stroke-width="1.5" opacity=".97">
    <rect x="86" y="850" width="162" height="20" rx="4"/>
    <rect x="86" y="870" width="18" height="104" rx="3"/><rect x="108" y="870" width="20" height="104" rx="3"/>
    <rect x="230" y="870" width="18" height="104" rx="3"/><rect x="216" y="896" width="34" height="16" rx="2"/>
    <rect x="102" y="956" width="150" height="22" rx="4"/>
    <path d="M58 1006 H226 M58 1018 H140" stroke-width="18" stroke-linecap="round"/>
    <path d="M66 858 H256" stroke="#3c4b58" stroke-width="1.5" opacity=".45"/>
  </g>
  <!-- 地面零碎与雨光 -->
  <g fill="#182531" opacity=".8">
    <ellipse cx="386" cy="1102" rx="20" ry="4"/><ellipse cx="430" cy="1114" rx="12" ry="3"/><ellipse cx="316" cy="1124" rx="8" ry="2.5"/>
  </g>
  <g fill="none" stroke="#724338" stroke-width="2" opacity=".5">
    <path d="M170 1088 L228 1076 M184 1098 L240 1090"/>
  </g>
  ${bokeh(294, 264, 36, '#ffba72', 0.2)}
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 4. 放学后的校门 ───────────────────────────

function bgSchoolGate() {
  const defs = `
  <linearGradient id="sSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#17304a"/><stop offset=".34" stop-color="#3c6075"/><stop offset=".62" stop-color="#8ba5a3"/>
    <stop offset=".82" stop-color="#e4b475"/><stop offset="1" stop-color="#f4d39c"/>
  </linearGradient>
  <linearGradient id="sGround" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8f8069"/><stop offset=".36" stop-color="#625a53"/><stop offset="1" stop-color="#2a3038"/>
  </linearGradient>
  <linearGradient id="sBuild" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#809294"/><stop offset=".6" stop-color="#4f6670"/><stop offset="1" stop-color="#2e414c"/>
  </linearGradient>
  <linearGradient id="sPillar" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#a3896d"/><stop offset=".55" stop-color="#776656"/><stop offset="1" stop-color="#433a37"/>
  </linearGradient>
  <linearGradient id="sTree" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6a5a48"/><stop offset="1" stop-color="#201e24"/>
  </linearGradient>
  <radialGradient id="sSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1cf"/><stop offset=".5" stop-color="#ffc782" stop-opacity=".74"/><stop offset="1" stop-color="#ffb76d" stop-opacity="0"/></radialGradient>`;
  const random = rng(603);
  const leaves = Array.from({ length: 28 }, () => {
    const x = 300 + random() * 410;
    const y = 40 + random() * 500;
    const s = 0.55 + random() * 1.15;
    const rot = random() * 360;
    const colors = ['#e9ad5c', '#d58e48', '#f3c777', '#b0663e', '#f1bf6e'];
    return `<path d="M0 0 C15 -17 39 -13 47 3 C27 17 10 12 0 0 Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${s.toFixed(2)})" fill="${colors[Math.floor(random() * colors.length)]}" opacity="${(0.55 + random() * 0.35).toFixed(2)}"/>`;
  }).join('');
  const falling = Array.from({ length: 18 }, () => {
    const x = 40 + random() * 640;
    const y = 540 + random() * 610;
    const s = 0.5 + random() * 0.8;
    return `<path d="M0 0 C15 -17 39 -13 47 3 C27 17 10 12 0 0 Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(random() * 360).toFixed(0)}) scale(${s.toFixed(2)})" fill="${['#d89350', '#e9b25e', '#b56d43'][Math.floor(random() * 3)]}" opacity="${(0.35 + random() * 0.4).toFixed(2)}"/>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="#324e62"/>
  <rect width="720" height="800" fill="url(#sSky)"/>
  <circle cx="592" cy="546" r="280" fill="url(#sSun)"/>
  <circle cx="592" cy="546" r="50" fill="#fff1d3" opacity=".82"/>
  ${cloud(210, 190, 1.3, '#7a9ca6', 0.38)}
  ${cloud(482, 282, 1.1, '#b0b6aa', 0.34)}
  ${cloud(640, 374, 1.45, '#f1c18c', 0.42)}
  <!-- 学校楼 -->
  <g>
    <path d="M306 626 L306 350 L720 306 L720 662 Z" fill="url(#sBuild)"/>
    <path d="M294 352 L720 302 L720 326 L294 376 Z" fill="#293e4a"/>
    <path d="M306 426 L720 390" stroke="#3d5560" stroke-width="7" opacity=".75"/>
    <path d="M306 528 L720 504" stroke="#3d5560" stroke-width="6" opacity=".75"/>
    <g fill="#263d48" opacity=".8">
      ${[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => {
        const x = 344 + c * 57 + r * 7;
        const y = 365 + r * 45 + c * 5.2;
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="30" height="27" rx="1.5"/>`;
      }).join('')).join('')}
    </g>
    <g fill="#f1bf78" opacity=".58">
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${(380 + i * 41 + (i % 3) * 4)}" y="${(385 + i * 7)}" width="20" height="20" rx="1" opacity="${0.4 + (i % 4) * 0.12}"/>`).join('')}
    </g>
    <!-- 钟楼 -->
    <path d="M488 342 L488 272 L536 254 L584 272 L584 332 Z" fill="#314957"/>
    <circle cx="536" cy="304" r="20" fill="#f0d3a0" stroke="#253a46" stroke-width="4" opacity=".8"/>
    <path d="M536 304 V290 M536 304 L546 310" stroke="#34424a" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <!-- 校门立柱与铁栅栏 -->
  <g>
    <rect x="74" y="404" width="82" height="420" fill="url(#sPillar)"/>
    <rect x="62" y="392" width="106" height="24" rx="2" fill="#4f4846"/><rect x="62" y="416" width="106" height="8" fill="#a38c72" opacity=".5"/>
    <rect x="62" y="812" width="106" height="24" fill="#3e3939"/>
    <rect x="88" y="466" width="54" height="128" rx="2" fill="#4e4340" stroke="#272325" stroke-width="2"/>
    <path d="M100 490 H130 M100 506 H130 M100 522 H124 M104 558 H126 M104 574 H120" stroke="#d8bd93" stroke-width="3" opacity=".52" stroke-linecap="round"/>
    <g fill="#1b2a34" stroke="#0b131a" stroke-width="1.4">
      <rect x="168" y="492" width="9" height="300"/><rect x="208" y="492" width="9" height="300"/><rect x="248" y="492" width="9" height="300"/><rect x="288" y="492" width="9" height="300"/>
      <rect x="166" y="492" width="142" height="10"/><rect x="166" y="760" width="142" height="9"/>
      <path d="M172 486 L172 470 L181 460 L188 480 Z"/><path d="M212 486 L212 470 L221 460 L228 480 Z"/><path d="M252 486 L252 470 L261 460 L268 480 Z"/>
    </g>
    <g fill="#96a8a5" opacity=".2"><rect x="172" y="502" width="2" height="284"/><rect x="212" y="502" width="2" height="284"/><rect x="252" y="502" width="2" height="284"/></g>
    <!-- 校门拱架 -->
    <path d="M110 404 C192 332 364 316 512 366" fill="none" stroke="#22313a" stroke-width="11" opacity=".8"/>
    <path d="M112 399 C196 329 362 313 510 362" fill="none" stroke="#8a9996" stroke-width="2" opacity=".35"/>
  </g>
  <!-- 远处学生剪影 -->
  <g fill="#263c49" opacity=".72">
    <g transform="translate(388 676)"><circle cx="0" cy="-64" r="14"/><path d="M-18 -48 Q0 -58 18 -48 L22 22 H-22 Z"/><rect x="-15" y="22" width="11" height="46" rx="3"/><rect x="5" y="22" width="11" height="46" rx="3"/><rect x="-30" y="-42" width="10" height="64" rx="4" transform="rotate(12 -25 -10)"/></g>
    <g transform="translate(442 664)"><circle cx="0" cy="-58" r="12"/><path d="M-15 -44 Q0 -52 15 -44 L19 18 H-19 Z"/><rect x="-13" y="18" width="10" height="42" rx="3"/><rect x="4" y="18" width="10" height="42" rx="3"/></g>
    <g transform="translate(330 686)"><circle cx="0" cy="-60" r="13"/><path d="M-16 -46 Q0 -55 16 -46 L20 20 H-20 Z"/><rect x="-13" y="20" width="10" height="42" rx="3"/><rect x="4" y="20" width="10" height="42" rx="3"/></g>
  </g>
  <!-- 地面 -->
  <rect x="0" y="812" width="720" height="468" fill="url(#sGround)"/>
  <path d="M0 812 H720 V830 H0 Z" fill="#a18b6f" opacity=".25"/>
  <polygon points="592,610 720,600 720,1280 250,1280" fill="#f4c885" opacity=".17"/>
  <g stroke="#211f21" stroke-width="2" opacity=".28">
    <path d="M0 944 H720"/><path d="M0 1084 H720"/><path d="M260 812 L100 1280"/><path d="M430 812 L420 1280"/><path d="M590 812 L702 1280"/>
  </g>
  <g transform="translate(0 0)" opacity=".85">
    <ellipse cx="248" cy="902" rx="112" ry="15" fill="#302d2d" opacity=".36" filter="url(#blurSmall)"/>
    <!-- 靠在墙边的旧自行车 -->
    <g fill="none" stroke="#1f2b33" stroke-width="5" stroke-linecap="round">
      <circle cx="226" cy="850" r="48"/><circle cx="362" cy="846" r="48"/>
      <path d="M226 850 L286 792 L328 848 L246 848 Z M286 792 L304 760 M274 760 H322 M328 848 L342 798 L372 790"/>
      <path d="M226 850 L260 806" stroke="#33444d"/>
    </g>
    <circle cx="362" cy="846" r="40" fill="none" stroke="#7e8c8d" stroke-width="1.2" opacity=".36"/>
  </g>
  <!-- 前景梧桐 / 银杏树 -->
  <g>
    <path d="M646 0 C628 168 642 324 612 470 C590 592 584 714 598 886 C602 958 584 1010 570 1064 L646 1090 C666 986 680 878 676 760 C672 594 702 476 720 348 L720 0 Z" fill="url(#sTree)"/>
    <path d="M652 180 C622 130 598 98 540 60 M646 326 C604 286 578 264 502 236 M618 480 C574 444 526 430 472 424 M604 650 C554 612 502 604 436 612" fill="none" stroke="#262329" stroke-width="17" stroke-linecap="round" opacity=".9"/>
    <path d="M652 196 C628 168 606 146 574 122" fill="none" stroke="#a58662" stroke-width="3" opacity=".24" stroke-linecap="round"/>
    <g fill="none" stroke="#1c1b23" stroke-width="5" opacity=".8"><path d="M520 218 Q472 202 430 216 M484 432 Q438 408 392 424 M468 610 Q424 594 380 612 M474 104 Q422 96 388 112"/></g>
    ${leaves}
  </g>
  <!-- 电线杆与电线 -->
  <g>
    <path d="M676 284 L676 64" stroke="#1b222a" stroke-width="9" opacity=".8"/>
    <path d="M636 94 H716 M646 116 H706" stroke="#1b222a" stroke-width="6" opacity=".8"/>
    <path d="M0 80 C220 142 420 127 676 90 C590 176 520 212 400 268 C260 332 120 352 0 368" fill="none" stroke="#131c25" stroke-width="2.2" opacity=".65"/>
    <path d="M0 106 C220 156 440 140 676 116" fill="none" stroke="#131c25" stroke-width="1.8" opacity=".48"/>
  </g>
  ${falling}
  <ellipse cx="590" cy="552" rx="360" ry="310" fill="url(#sunGlow)" opacity=".35"/>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 5. 木槿花墙与河岸晚霞 ───────────────────────────

function bgRiverside() {
  const defs = `
  <linearGradient id="rSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1f2859"/><stop offset=".28" stop-color="#4e437e"/><stop offset=".5" stop-color="#9a5d8b"/>
    <stop offset=".68" stop-color="#e68b8b"/><stop offset=".82" stop-color="#ffbd97"/><stop offset=".92" stop-color="#ffe0b6"/>
  </linearGradient>
  <linearGradient id="rWater" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e79a94"/><stop offset=".18" stop-color="#9f6e94"/><stop offset=".5" stop-color="#4a5389"/><stop offset="1" stop-color="#212d5c"/>
  </linearGradient>
  <linearGradient id="rCloudA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe1cf"/><stop offset=".55" stop-color="#eba2ac"/><stop offset="1" stop-color="#9d719a"/></linearGradient>
  <linearGradient id="rCloudB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9c9b0"/><stop offset=".6" stop-color="#cb889e"/><stop offset="1" stop-color="#755b8d"/></linearGradient>
  <linearGradient id="rCloudC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1d7"/><stop offset=".6" stop-color="#f8b79f"/><stop offset="1" stop-color="#d78799"/></linearGradient>
  <linearGradient id="rBank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b5e86"/><stop offset=".4" stop-color="#3b3a61"/><stop offset="1" stop-color="#171f37"/></linearGradient>
  <radialGradient id="rSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0c5"/><stop offset=".4" stop-color="#ffc98d" stop-opacity=".86"/><stop offset="1" stop-color="#ff9c84" stop-opacity="0"/></radialGradient>
  <clipPath id="rWaterClip"><rect x="0" y="698" width="720" height="300"/></clipPath>`;
  const clouds = `
  <g filter="url(#blurSmall)">
    <g transform="translate(128 332)" fill="url(#rCloudA)" opacity=".8">
      <ellipse cx="-14" cy="32" rx="122" ry="35"/><ellipse cx="-52" cy="2" rx="76" ry="42"/><ellipse cx="14" cy="-18" rx="70" ry="48"/><ellipse cx="58" cy="8" rx="66" ry="38"/>
    </g>
    <g transform="translate(500 246)" fill="url(#rCloudB)" opacity=".66">
      <ellipse cx="6" cy="24" rx="152" ry="42"/><ellipse cx="-38" cy="-2" rx="82" ry="46"/><ellipse cx="38" cy="-26" rx="72" ry="50"/><ellipse cx="94" cy="0" rx="68" ry="40"/>
    </g>
    <g transform="translate(350 460)" fill="url(#rCloudC)" opacity=".64">
      <ellipse cx="0" cy="14" rx="156" ry="32"/><ellipse cx="-56" cy="-4" rx="66" ry="34"/><ellipse cx="32" cy="-22" rx="74" ry="38"/>
    </g>
    <g transform="translate(650 480)" fill="url(#rCloudA)" opacity=".52">
      <ellipse cx="0" cy="10" rx="122" ry="32"/><ellipse cx="-36" cy="-8" rx="66" ry="34"/>
    </g>
    <g transform="translate(96 538)" fill="url(#rCloudC)" opacity=".34">
      <ellipse cx="0" cy="10" rx="128" ry="23"/><ellipse cx="26" cy="-4" rx="62" ry="22"/>
    </g>
  </g>`;
  const random = rng(503);
  const glints = Array.from({ length: 30 }, () => {
    const x = 360 + random() * 270;
    const y = 712 + random() * 218;
    const w = 24 + random() * 105;
    const op = 0.14 + random() * 0.38;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(1.6 + random() * 2.4).toFixed(1)}" rx="2" fill="${random() > 0.35 ? '#ffd2a2' : '#ffb1ae'}" opacity="${op.toFixed(2)}"/>`;
  }).join('');
  const farLights = Array.from({ length: 22 }, () => {
    const x = 20 + random() * 680;
    const y = 684 + random() * 8;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + random() * 1.6).toFixed(1)}" fill="#ffd4a3" opacity="${(0.3 + random() * 0.4).toFixed(2)}"/>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="#2b305a"/>
  <!-- 天空 -->
  <rect width="720" height="720" fill="url(#rSky)"/>
  <circle cx="524" cy="640" r="330" fill="url(#rSun)"/>
  ${clouds}
  <circle cx="524" cy="636" r="58" fill="#fff0c8" opacity=".95"/>
  <circle cx="524" cy="636" r="88" fill="#ffd1a1" opacity=".28" filter="url(#blurMid)"/>
  <!-- 远桥与城市 -->
  <g fill="#34325f" opacity=".88">
    <path d="M0 668 L0 648 L44 642 L74 652 L126 630 L152 648 L210 652 L266 636 L304 650 L368 642 L422 654 L478 646 L540 656 L612 638 L662 646 L720 636 L720 700 L0 700 Z" opacity=".65"/>
    <path d="M0 682 C74 642 148 642 212 680 C278 642 354 643 420 684 C486 646 572 646 642 685 C678 660 704 656 720 654 L720 698 L0 698 Z" fill="#3c3968"/>
    <path d="M0 678 C74 638 148 638 212 676 C278 638 354 639 420 680 C486 642 572 642 642 681 C678 656 704 652 720 650" fill="none" stroke="#ffbd9b" stroke-width="2" opacity=".32"/>
    <g fill="#34325f">
      <rect x="72" y="630" width="12" height="70"/><rect x="198" y="616" width="14" height="82"/><rect x="408" y="624" width="12" height="74"/><rect x="628" y="616" width="14" height="82"/>
      <path d="M58 634 L78 616 L98 634 Z"/><path d="M180 620 L205 600 L230 620 Z"/><path d="M394 628 L414 606 L434 628 Z"/><path d="M614 620 L635 598 L656 620 Z"/>
    </g>
  </g>
  ${farLights}
  <!-- 河面 -->
  <g clip-path="url(#rWaterClip)">
    <rect x="0" y="698" width="720" height="300" fill="url(#rWater)"/>
    <circle cx="524" cy="706" r="220" fill="url(#rSun)" opacity=".45"/>
    <g opacity=".85">${glints}</g>
    <g fill="none" stroke="#232b5b" stroke-opacity=".32" stroke-width="1.8">
      ${Array.from({ length: 13 }, (_, i) => `<path d="M${(30 + i * 37) % 680} ${730 + i * 15} q40 -5 80 0 t90 0" opacity="${0.3 + (i % 4) * 0.1}"/>`).join('')}
    </g>
    <!-- 远岸树影 -->
    <g fill="#262952" opacity=".72">
      <ellipse cx="578" cy="698" rx="38" ry="16"/><ellipse cx="636" cy="696" rx="48" ry="20"/><ellipse cx="696" cy="700" rx="40" ry="19"/><ellipse cx="14" cy="704" rx="40" ry="15"/>
    </g>
  </g>
  <!-- 河岸堤墙 -->
  <path d="M0 972 C96 952 196 966 312 984 C430 1002 560 968 720 950 L720 1280 L0 1280 Z" fill="url(#rBank)"/>
  <path d="M0 972 C96 952 196 966 312 984 C430 1002 560 968 720 950" fill="none" stroke="#a784a0" stroke-width="3" opacity=".44"/>
  <g stroke="#151a31" stroke-width="2" opacity=".44">
    <path d="M0 1042 C160 1028 270 1042 410 1054 C540 1040 640 1020 720 1012"/><path d="M0 1120 C130 1106 286 1122 430 1128 C552 1116 648 1100 720 1092"/>
    <path d="M146 1010 L130 1280"/><path d="M392 1046 L392 1280"/><path d="M620 1008 L644 1280"/>
  </g>
  <!-- 堤岸石栏 -->
  <g fill="#212342" opacity=".9">
    <path d="M0 950 C88 940 168 950 252 964 L252 1008 C168 994 88 984 0 994 Z"/>
    <path d="M54 936 L82 940 L74 1040 L46 1036 Z"/><path d="M192 950 L220 954 L212 1062 L186 1058 Z"/>
    <path d="M0 920 C88 912 168 922 264 938 L264 952 C168 938 88 928 0 938 Z"/>
  </g>
  <path d="M0 918 C88 910 168 920 264 936" fill="none" stroke="#f1b5a0" stroke-width="2.2" opacity=".32"/>
  <!-- 右侧木槿花墙 -->
  <g>
    <!-- 花墙砖石 -->
    <path d="M438 676 L720 622 L720 972 L438 1004 Z" fill="#2e3157" opacity=".58"/>
    <g stroke="#161b35" stroke-width="2" opacity=".48">
      <path d="M456 706 L720 658 M450 762 L720 718 M444 822 L720 782 M440 882 L720 850 M438 942 L720 920"/>
      <path d="M540 668 L536 1000 M636 646 L642 984"/><path d="M480 716 L486 758 M586 674 L594 746 M672 664 L682 744"/>
    </g>
    <!-- 枝叶 -->
    <g stroke="#272a45">
      ${branchList([
        [11, 'M704 1228 C666 1096 624 994 584 888 C548 794 510 724 458 670'],
        [7, 'M626 998 C584 940 550 896 496 860'],
        [6, 'M586 888 C618 844 648 792 670 734'],
        [5, 'M666 1116 C630 1078 578 1058 530 1058'],
        [4.5, 'M558 836 C528 798 492 776 448 760'],
        [4, 'M612 938 C652 916 684 898 716 890'],
      ])}
    </g>
    ${leaf(664, 1140, 0.83, -24, 0.95)}${leaf(610, 1010, 0.7, -62, 0.95)}${leaf(580, 912, 0.63, -26, 0.92)}
    ${leaf(536, 860, 0.55, 196, 0.9)}${leaf(500, 866, 0.53, 20, 0.9)}${leaf(636, 834, 0.62, -42, 0.94)}
    ${leaf(680, 784, 0.58, 28, 0.92)}${leaf(700, 1008, 0.66, -15, 0.94)}${leaf(562, 1022, 0.52, 185, 0.9)}
    ${leaf(510, 980, 0.55, -24, 0.88)}${leaf(620, 768, 0.48, -66, 0.86)}${leaf(470, 742, 0.46, 205, 0.88)}
    ${leaf(690, 1148, 0.62, 16, 0.88)}${leaf(496, 1088, 0.47, 12, 0.86)}${leaf(556, 798, 0.4, 226, 0.84)}
    ${leaf(690, 680, 0.42, 34, 0.84)}${leaf(444, 934, 0.43, 22, 0.8)}${leaf(636, 1068, 0.48, 30, 0.86)}
    ${hibiscus(672, 730, 1.05, 12, 'hibPink')}
    ${hibiscus(456, 670, 0.68, -16, 'hibCoral')}
    ${hibiscus(584, 848, 0.9, 18, 'hibCoral')}
    ${hibiscus(706, 892, 0.78, -6, 'hibPink')}
    ${hibiscus(534, 914, 0.62, 26, 'hibPale')}
    ${hibiscus(672, 1002, 0.95, 8, 'hibPink')}
    ${hibiscus(446, 760, 0.52, -22, 'hibPink')}
    ${hibiscus(600, 1072, 0.66, -12, 'hibCoral')}
    ${hibiscus(512, 1066, 0.5, 16, 'hibPale', 0.92)}
    ${hibiscus(692, 1132, 0.56, 22, 'hibCoral', 0.95)}
    <!-- 远处枝端小花 -->
    ${hibiscus(626, 664, 0.42, 15, 'hibPink', 0.82)}
    ${hibiscus(706, 616, 0.36, -8, 'hibPale', 0.75)}
    <!-- 花苞 -->
    <g fill="#d48396">
      <ellipse cx="520" cy="804" rx="9" ry="19" transform="rotate(-28 520 804)"/>
      <ellipse cx="710" cy="1026" rx="8" ry="16" transform="rotate(24 710 1026)"/>
      <ellipse cx="470" cy="840" rx="7" ry="14" transform="rotate(-44 470 840)"/>
    </g>
    <g fill="#2a554e">
      <path d="M510 819 C498 812 498 802 506 800 C514 806 516 812 520 800 C528 808 522 818 510 819 Z"/>
      <path d="M704 1041 C692 1034 692 1024 700 1022 C708 1028 710 1034 714 1022 C722 1030 716 1040 704 1041 Z"/>
    </g>
  </g>
  <!-- 水面与天空的花瓣 -->
  ${petal(126, 650, 0.62, 30, 0.72, '#ffd0c8')}${petal(292, 588, 0.5, -30, 0.58, '#ffc2bd')}${petal(392, 792, 0.58, 68, 0.52, '#ffd0c8')}
  ${petal(182, 846, 0.7, -20, 0.5, '#ffc7c5')}${petal(318, 916, 0.52, 120, 0.46, '#ffd5ce')}${petal(84, 1048, 0.48, 34, 0.58, '#ffc2bd')}
  ${petal(362, 1080, 0.62, 70, 0.44, '#ffd0c8')}${petal(468, 776, 0.46, -42, 0.64, '#ffd0c8')}
  <ellipse cx="524" cy="634" rx="440" ry="340" fill="url(#rSun)" opacity=".28"/>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 6. 雨夜里的出租屋 ───────────────────────────

function bgRainRoom() {
  const defs = `
  <linearGradient id="rrWall" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#111e2c"/><stop offset=".52" stop-color="#1b2938"/><stop offset="1" stop-color="#141b28"/>
  </linearGradient>
  <linearGradient id="rrNight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#071426"/><stop offset=".5" stop-color="#1d3852"/><stop offset="1" stop-color="#36536a"/>
  </linearGradient>
  <linearGradient id="rrDesk" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6e5340"/><stop offset=".35" stop-color="#433529"/><stop offset="1" stop-color="#211b1c"/>
  </linearGradient>
  <linearGradient id="rrBed" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6a7188"/><stop offset=".45" stop-color="#424b65"/><stop offset="1" stop-color="#1d253c"/>
  </linearGradient>
  <linearGradient id="rrSheet" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8d8797"/><stop offset=".45" stop-color="#636279"/><stop offset="1" stop-color="#333957"/>
  </linearGradient>
  <radialGradient id="rrLamp" cx=".5" cy=".45" r=".55">
    <stop offset="0" stop-color="#ffeac1"/><stop offset=".42" stop-color="#efb474"/><stop offset="1" stop-color="#a6633e"/>
  </radialGradient>
  <radialGradient id="rrGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd393" stop-opacity=".72"/><stop offset=".4" stop-color="#f0a667" stop-opacity=".3"/><stop offset="1" stop-color="#f0a667" stop-opacity="0"/>
  </radialGradient>
  <clipPath id="rrWinClip"><rect x="60" y="112" width="364" height="636" rx="4"/></clipPath>`;
  const rand = rng(442);
  const bokehOut = Array.from({ length: 24 }, () => {
    const x = 72 + rand() * 336;
    const y = 540 + rand() * 190;
    const r = 6 + rand() * 22;
    const color = rand() > 0.45 ? '#ffbe7d' : '#7fc1d8';
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" opacity="${(0.1 + rand() * 0.32).toFixed(2)}" filter="url(#blurSmall)"/>`;
  }).join('');
  const drops = Array.from({ length: 16 }, () => {
    const x = 70 + rand() * 340;
    const y = 140 + rand() * 580;
    return `<g opacity="${(0.25 + rand() * 0.3).toFixed(2)}"><line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + 12 + rand() * 26).toFixed(1)}" stroke="#d1eaf2" stroke-width="1.2"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="${(1.2 + rand() * 2).toFixed(1)}" ry="${(2 + rand() * 2.8).toFixed(1)}" fill="#cde9f2"/></g>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="url(#rrWall)"/>
  <g stroke="#243446" stroke-width="1.6" opacity=".4"><path d="M0 846 H720"/><path d="M468 0 V846"/><path d="M0 560 H468" opacity=".4"/></g>
  <rect x="0" y="846" width="720" height="434" fill="#0c1320"/>
  <!-- 窗外夜雨 -->
  <g>
    <rect x="46" y="100" width="392" height="664" rx="7" fill="#080f18"/>
    <g clip-path="url(#rrWinClip)">
      <rect x="60" y="112" width="364" height="636" fill="url(#rrNight)"/>
      <circle cx="310" cy="314" r="170" fill="#5f8ca5" opacity=".13" filter="url(#blurBig)"/>
      <g fill="#0a192c" opacity=".88">
        <path d="M60 642 L108 606 L152 600 L152 750 H60 Z"/><path d="M126 634 L196 580 L196 750 H126 Z"/><path d="M330 622 L424 586 V750 H330 Z"/><path d="M292 672 L334 642 V750 H292 Z"/>
      </g>
      <g fill="#ffbd78" opacity=".7">
        <rect x="92" y="646" width="12" height="18"/><rect x="116" y="662" width="8" height="14"/><rect x="160" y="622" width="12" height="16"/><rect x="370" y="638" width="12" height="18"/><rect x="394" y="620" width="8" height="12"/>
      </g>
      <g fill="#a8ddeb" opacity=".35"><rect x="348" y="660" width="10" height="14"/><rect x="236" y="656" width="8" height="12"/></g>
      ${bokehOut}
      <g filter="url(#blurSmall)" opacity=".8">
        <ellipse cx="252" cy="692" rx="60" ry="8" fill="#ffbd7e" opacity=".24"/>
        <ellipse cx="352" cy="706" rx="46" ry="6" fill="#7dc5d8" opacity=".18"/>
      </g>
      ${rainGroup(60, 112, 366, 634, 64, 55, 0.37)}
      ${drops}
      <ellipse cx="336" cy="524" rx="62" ry="118" fill="#ffbf7d" opacity=".11" filter="url(#blurMid)"/>
    </g>
    <rect x="244" y="112" width="13" height="636" fill="#0c1722"/>
    <rect x="60" y="406" width="364" height="12" fill="#0c1722"/>
    <g fill="none" stroke="#4d6472" stroke-width="1.6" opacity=".45"><path d="M254 118 V744"/><path d="M65 412 H418"/></g>
    <rect x="46" y="100" width="392" height="12" fill="#2a3b49"/>
    <rect x="40" y="752" width="408" height="22" rx="2" fill="#394a57"/>
    <rect x="40" y="752" width="408" height="3" fill="#b4c3c0" opacity=".35"/>
    <!-- 窗台搪瓷杯 -->
    <g>
      <rect x="302" y="716" width="30" height="36" rx="3" fill="#d4d8cf" stroke="#485e6a" stroke-width="2"/>
      <ellipse cx="317" cy="716" rx="15" ry="4" fill="#3a4d5b"/>
      <path d="M332 724 C346 722 347 739 332 739" fill="none" stroke="#d4d8cf" stroke-width="4"/>
      <path d="M309 744 Q317 724 325 744" fill="#b55d52" opacity=".5"/>
    </g>
    <path d="M424 76 C464 192 438 352 464 504 C476 588 458 676 434 744 L420 744 L420 76 Z" fill="#527789" opacity=".3"/>
    <path d="M434 100 C458 250 444 420 454 590 C460 660 448 712 440 740" fill="none" stroke="#c1d9da" stroke-width="1.5" opacity=".18"/>
  </g>
  <!-- 暖色台灯光晕 -->
  <circle cx="572" cy="566" r="308" fill="url(#rrGlow)" opacity=".76"/>
  <!-- 床铺 -->
  <g>
    <path d="M-20 1052 C60 990 210 956 424 966 L448 1006 L474 1280 L-20 1280 Z" fill="url(#rrBed)"/>
    <path d="M-20 1122 C96 1062 246 1034 428 1014 L474 1280 L-20 1280 Z" fill="url(#rrSheet)" opacity=".92"/>
    <path d="M18 1060 C100 1018 228 986 400 982 C330 1004 250 1034 152 1094 C90 1130 52 1176 20 1226 Z" fill="#c1b8b0" opacity=".68"/>
    <path d="M194 1000 C266 982 352 970 420 974" fill="none" stroke="#e1d7ce" stroke-width="1.8" opacity=".28"/>
    <g fill="none" stroke-linecap="round">
      <path d="M12 1172 C120 1096 224 1064 362 1044" stroke="#1c2540" stroke-width="5" opacity=".36"/>
      <path d="M72 1220 C170 1146 282 1110 414 1088" stroke="#c3c8d5" stroke-width="2.4" opacity=".24"/>
      <path d="M142 1108 C196 1080 262 1060 316 1054" stroke="#1b233d" stroke-width="3" opacity=".32"/>
      <path d="M232 1010 C280 1014 320 1004 366 978" stroke="#d1cbd0" stroke-width="2" opacity=".24"/>
    </g>
    <g transform="rotate(-6 112 1010)">
      <rect x="30" y="964" width="166" height="92" rx="39" fill="#d4cbc3" stroke="#8f8a96" stroke-width="1.6"/>
      <path d="M58 990 C96 976 130 976 164 988" fill="none" stroke="#958b90" stroke-width="2" opacity=".3"/>
      <path d="M58 1024 C102 1040 142 1034 174 1020" fill="none" stroke="#fff4e7" stroke-width="2" opacity=".25"/>
    </g>
  </g>
  <!-- 书桌与桌面小物 -->
  <g>
    <path d="M404 858 L720 826 L720 918 L434 948 Z" fill="url(#rrDesk)"/>
    <path d="M404 858 L720 826" fill="none" stroke="#b78e63" stroke-width="3" opacity=".45"/>
    <path d="M434 948 L720 918 L720 950 L444 980 Z" fill="#1d1819"/>
    <path d="M698 904 L720 902 L720 1280 L700 1280 Z" fill="#171419" opacity=".9"/>
    <!-- 台灯 -->
    <ellipse cx="634" cy="862" rx="54" ry="12" fill="#1a1b24" opacity=".8"/>
    <path d="M650 852 C694 792 684 620 634 512" fill="none" stroke="#131c25" stroke-width="10" stroke-linecap="round"/>
    <path d="M650 852 C688 794 678 624 638 536" fill="none" stroke="#5c6a73" stroke-width="2" opacity=".4" stroke-linecap="round"/>
    <g transform="translate(574 468) rotate(-26)">
      <path d="M-15 -38 L15 -38 L72 28 L-72 28 Z" fill="#314651" stroke="#0e1a22" stroke-width="2.5"/>
      <path d="M-42 30 L42 30 L72 28 L-72 28 Z" fill="#8a6b4d" opacity=".72"/>
      <ellipse cx="0" cy="29" rx="66" ry="11" fill="#ffe3ae"/>
      <circle cx="0" cy="22" r="30" fill="url(#rrLamp)" filter="url(#blurSmall)"/>
    </g>
    <path d="M480 470 L720 640 L720 950 L392 962 Z" fill="url(#rrGlow)" opacity=".2" filter="url(#blurMid)"/>
    <ellipse cx="578" cy="906" rx="198" ry="46" fill="#ffd08f" opacity=".18" filter="url(#blurMid)"/>
    <!-- 宣纸、旧砚、毛笔 -->
    <path d="M450 866 L636 846 L666 898 L470 922 Z" fill="#eadbc1" opacity=".95"/>
    <path d="M462 870 L628 852 L642 882 L480 900 Z" fill="#f5e9d3" opacity=".5"/>
    <g fill="none" stroke="#57463e" stroke-width="1.6" opacity=".32" stroke-linecap="round">
      <path d="M494 878 Q540 862 582 864 M506 888 Q550 876 594 874 M522 894 L580 884"/>
    </g>
    <path d="M572 894 Q594 870 636 878 L654 890 Q642 912 608 910 L574 906 Q564 902 572 894 Z" fill="#111a22" stroke="#3e4f5d" stroke-width="2"/>
    <ellipse cx="612" cy="896" rx="26" ry="5" fill="#070d12"/>
    <path d="M492 876 C526 860 574 846 620 838" fill="none" stroke="url(#metalG)" stroke-width="5" stroke-linecap="round"/>
    <path d="M620 838 C634 838 644 846 650 860 C634 858 620 850 606 844 Z" fill="#2a2228"/>
  </g>
  <g filter="url(#blurSmall)">${bokeh(568, 524, 32, '#ffc688', 0.24)}${bokeh(304, 300, 22, '#b3dbef', 0.1)}</g>
  ${petal(368, 1004, 0.58, 24, 0.46, '#d9a5a7')}
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 7. 老街清晨的修理铺 ───────────────────────────

function bgWorkshop() {
  const defs = `
  <linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#183546"/><stop offset=".42" stop-color="#4d7682"/><stop offset=".74" stop-color="#b2b79d"/><stop offset="1" stop-color="#efc88f"/>
  </linearGradient>
  <linearGradient id="wWall" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#56615c"/><stop offset=".5" stop-color="#3c4c4d"/><stop offset="1" stop-color="#1e2d33"/>
  </linearGradient>
  <linearGradient id="wInside" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a8764f"/><stop offset=".42" stop-color="#6e543f"/><stop offset="1" stop-color="#272525"/>
  </linearGradient>
  <linearGradient id="wGround" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7d796e"/><stop offset=".5" stop-color="#515253"/><stop offset="1" stop-color="#242c34"/>
  </linearGradient>
  <linearGradient id="wSign" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#363732"/><stop offset="1" stop-color="#1b2124"/>
  </linearGradient>
  <linearGradient id="wRay" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffe1ad" stop-opacity=".38"/><stop offset="1" stop-color="#ffe1ad" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="wGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffdca8" stop-opacity=".62"/><stop offset=".45" stop-color="#f5b06d" stop-opacity=".26"/><stop offset="1" stop-color="#f5b06d" stop-opacity="0"/></radialGradient>`;
  const body = `
  <rect width="720" height="1280" fill="#314b57"/>
  <rect width="720" height="780" fill="url(#wSky)"/>
  <circle cx="128" cy="424" r="270" fill="url(#sunGlow)"/>
  <circle cx="128" cy="424" r="46" fill="#fff1d3" opacity=".8"/>
  ${cloud(240, 170, 1.2, '#7799a2', 0.36)}
  ${cloud(540, 240, 1.5, '#acc0bc', 0.38)}
  ${cloud(650, 140, 0.8, '#91aeb1', 0.3)}
  <g opacity=".85">
    <path d="M0 740 L0 500 L66 500 L66 462 L150 448 L150 514 L226 514 L226 470 L290 456 L290 536 L342 536 L342 480 L420 464 L420 540 L500 540 L500 474 L574 456 L574 530 L644 530 L644 486 L720 472 L720 748 Z" fill="#415a62"/>
    <g fill="#2b444e" opacity=".85">
      ${Array.from({ length: 28 }, (_, i) => {
        const x = 18 + (i % 9) * 79 + (i % 3) * 3;
        const y = 510 + Math.floor(i / 9) * 42 + (i % 4) * 5;
        return `<rect x="${x}" y="${y}" width="${i % 4 === 0 ? 24 : 16}" height="${i % 4 === 0 ? 26 : 20}" rx="1"/>`;
      }).join('')}
    </g>
    <g fill="#ffd18e" opacity=".45">
      <rect x="84" y="528" width="16" height="22"/><rect x="240" y="550" width="20" height="22"/><rect x="372" y="520" width="14" height="20"/><rect x="620" y="552" width="18" height="22"/>
    </g>
  </g>
  <!-- 早餐摊蒸汽 -->
  <g fill="none" stroke="#e9e2d0" stroke-linecap="round" opacity=".25" filter="url(#blurSmall)">
    <path d="M522 600 C500 556 548 520 530 468 C520 440 536 420 548 404" stroke-width="26"/>
    <path d="M576 604 C598 552 560 522 584 478 C596 454 588 430 574 414" stroke-width="36"/>
    <path d="M610 590 C630 548 606 522 618 486" stroke-width="20"/>
  </g>
  <!-- 修理铺主体 -->
  <g>
    <path d="M0 300 L486 276 L486 878 L0 910 Z" fill="url(#wWall)"/>
    <path d="M0 286 L504 262 L534 314 L0 344 Z" fill="#26393f"/>
    <path d="M0 286 L504 262" fill="none" stroke="#88a3a4" stroke-width="3" opacity=".4"/>
    <path d="M0 344 L534 314" fill="none" stroke="#122228" stroke-width="6" opacity=".7"/>
    <g stroke="#0c1a20" stroke-width="2" opacity=".5">
      <path d="M44 286 L24 340"/><path d="M120 282 L104 337"/><path d="M200 277 L188 332"/><path d="M284 272 L276 327"/><path d="M370 267 L368 321"/><path d="M460 262 L464 316"/>
    </g>
    <rect x="44" y="360" width="330" height="80" rx="4" fill="url(#wSign)" stroke="#5a615b" stroke-width="3"/>
    <rect x="54" y="370" width="310" height="60" rx="2" fill="none" stroke="#9f8c6e" stroke-width="1.4" opacity=".4"/>
    <g stroke="#d0ad7a" fill="none" stroke-linecap="round" opacity=".62">
      <!-- 抽象笔意，不依赖字体 -->
      <path d="M104 385 C112 393 110 414 96 425 M94 395 L124 392 M124 384 L126 425 M136 390 C152 383 166 385 178 392 M162 394 C156 405 152 414 144 420 M158 388 L158 422" stroke-width="5.5"/>
      <circle cx="294" cy="400" r="15" fill="none" stroke-width="5"/><path d="M294 390 V410 M285 399 H302" stroke-width="3"/>
      <path d="M324 386 L340 386 L330 398 L344 398 L324 418 M340 390 L324 410" stroke-width="4.2"/>
    </g>
    <rect x="68" y="462" width="364" height="424" fill="url(#wInside)"/>
    <g fill="#151d22" opacity=".95"><rect x="68" y="462" width="364" height="112"/></g>
    <g stroke="#536066" stroke-width="2" opacity=".45">
      <path d="M68 480 H432 M68 498 H432 M68 516 H432 M68 534 H432 M68 552 H432 M68 570 H432"/>
    </g>
    <g fill="#090f14" opacity=".78">
      <rect x="80" y="590" width="338" height="12"/>
      <rect x="86" y="642" width="152" height="10"/><rect x="86" y="738" width="152" height="10"/>
      <rect x="96" y="604" width="54" height="38" rx="4"/><rect x="160" y="594" width="62" height="48" rx="5"/><rect x="112" y="700" width="72" height="38" rx="4"/><rect x="194" y="692" width="32" height="46" rx="3"/>
      <path d="M312 592 L332 648 L348 642 L330 588 Z"/><circle cx="318" cy="590" r="12" fill="none" stroke="#090f14" stroke-width="7"/>
    </g>
    <g>
      <circle cx="212" cy="662" r="74" fill="url(#wGlow)"/>
      <rect x="90" y="786" width="320" height="24" fill="#2a2d2b"/>
      <rect x="90" y="810" width="320" height="78" fill="#1b2328"/>
      <rect x="112" y="748" width="102" height="38" rx="7" fill="#2f4149" stroke="#111c22" stroke-width="2"/>
      <circle cx="136" cy="767" r="12" fill="#b08b64"/><circle cx="136" cy="767" r="5" fill="#1a2225"/>
      <rect x="160" y="757" width="40" height="14" rx="2" fill="#f2c585" opacity=".65"/>
      <path d="M122 754 L108 722" stroke="#111a20" stroke-width="4" stroke-linecap="round"/>
      <rect x="246" y="770" width="74" height="20" rx="3" fill="#7d6448" opacity=".85"/>
      <g fill="#c6aa80" opacity=".8"><circle cx="260" cy="780" r="3"/><circle cx="270" cy="780" r="2.4"/><circle cx="278" cy="780" r="3"/><circle cx="288" cy="780" r="2"/><circle cx="300" cy="780" r="3"/></g>
    </g>
  </g>
  <!-- 地面透视 -->
  <path d="M0 880 L486 852 L720 930 L720 1280 L0 1280 Z" fill="url(#wGround)"/>
  <g stroke="#1e2830" stroke-width="2" opacity=".36">
    <path d="M0 986 L720 1002"/><path d="M0 1102 L720 1088"/><path d="M0 1218 L720 1206"/>
    <path d="M120 884 L44 1280"/><path d="M286 872 L276 1280"/><path d="M448 862 L520 1280"/><path d="M600 898 L706 1280"/>
  </g>
  <polygon points="0,200 302,0 620,0 720,562 720,1110 0,1280" fill="url(#wRay)" opacity=".5"/>
  <polygon points="222,0 420,0 720,640 720,980 280,1280 70,1280" fill="url(#wRay)" opacity=".24"/>
  <!-- 店前自行车 -->
  <g opacity=".92">
    <ellipse cx="606" cy="890" rx="108" ry="16" fill="#151d22" opacity=".4" filter="url(#blurSmall)"/>
    <g fill="none" stroke="#14212a" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="556" cy="796" r="58" stroke-width="7"/><circle cx="676" cy="780" r="58" stroke-width="7"/>
      <circle cx="556" cy="796" r="49" stroke="#52666b" stroke-width="1.6" opacity=".5"/><circle cx="676" cy="780" r="49" stroke="#52666b" stroke-width="1.6" opacity=".5"/>
      <path d="M556 796 L614 710 L654 782 L580 790 Z M614 710 L634 674 M600 668 H650 M654 782 L678 712 L690 700 L674 682" stroke-width="7"/>
      <path d="M556 796 L584 728" stroke="#364c54" stroke-width="3"/>
      <path d="M520 744 C538 690 568 680 600 672" stroke="#283c46" stroke-width="4"/>
    </g>
    <rect x="602" y="750" width="78" height="48" rx="5" fill="#2d3f45" stroke="#101c23" stroke-width="3" opacity=".88"/>
    <path d="M612 760 H670 M612 770 H654" stroke="#8f9c96" stroke-width="2" opacity=".35"/>
  </g>
  <g fill="#1f282c">
    <rect x="468" y="832" width="92" height="13" rx="2"/><rect x="480" y="845" width="10" height="54"/><rect x="538" y="845" width="10" height="54"/>
    <rect x="25" y="852" width="130" height="50" rx="2" fill="#6a5745"/><path d="M25 870 H155" stroke="#3e332b" stroke-width="3" opacity=".5"/>
  </g>
  ${petal(160, 1140, 0.64, 35, 0.56, '#e5b27c')}${petal(610, 1146, 0.52, -24, 0.5, '#d69163')}${petal(420, 1024, 0.48, 80, 0.42, '#f0c286')}
  <g filter="url(#blurSmall)">${bokeh(560, 604, 32, '#f7e3c3', 0.1)}${bokeh(170, 960, 24, '#ffd39a', 0.14)}</g>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 8. 雨夜的窄巷 ───────────────────────────

function bgAlleyNight() {
  const defs = `
  <linearGradient id="aSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#061018"/><stop offset=".55" stop-color="#11303c"/><stop offset="1" stop-color="#3a626b"/>
  </linearGradient>
  <linearGradient id="aLeft" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#09151e"/><stop offset=".6" stop-color="#19313c"/><stop offset="1" stop-color="#23444e"/>
  </linearGradient>
  <linearGradient id="aRight" x1="1" y1="0" x2="0" y2="0">
    <stop offset="0" stop-color="#071119"/><stop offset=".52" stop-color="#142b37"/><stop offset="1" stop-color="#274853"/>
  </linearGradient>
  <linearGradient id="aGround" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#24404b"/><stop offset=".45" stop-color="#102732"/><stop offset="1" stop-color="#06121b"/>
  </linearGradient>
  <radialGradient id="aLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffdca5" stop-opacity=".92"/><stop offset=".28" stop-color="#f1aa64" stop-opacity=".46"/><stop offset="1" stop-color="#e59558" stop-opacity="0"/></radialGradient>
  <radialGradient id="aRed" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb18f" stop-opacity=".84"/><stop offset=".32" stop-color="#e06f62" stop-opacity=".42"/><stop offset="1" stop-color="#b34f4e" stop-opacity="0"/></radialGradient>`;
  const rand = rng(1304);
  const puddles = Array.from({ length: 8 }, () => {
    const x = 90 + rand() * 540;
    const y = 870 + rand() * 350;
    return `<g opacity="${(0.22 + rand() * 0.2).toFixed(2)}"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(36 + rand() * 80).toFixed(1)}" ry="${(4 + rand() * 6).toFixed(1)}" fill="#83aebe"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(22 + rand() * 42).toFixed(1)}" ry="${(2 + rand() * 3).toFixed(1)}" fill="none" stroke="#c8e5ea" stroke-width="1.2"/></g>`;
  }).join('');
  const leftBricks = Array.from({ length: 7 }, (_, i) => {
    const y = 520 + i * 68;
    return `<path d="M0 ${y} L336 ${640 - i * 3}" stroke="#0c1d26" stroke-width="1.6" opacity=".42"/>`;
  }).join('');
  const rightBricks = Array.from({ length: 7 }, (_, i) => {
    const y = 500 + i * 72;
    return `<path d="M720 ${y} L420 ${640 - i * 2}" stroke="#08161f" stroke-width="1.6" opacity=".42"/>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="#07131b"/>
  <rect width="720" height="760" fill="url(#aSky)"/>
  <rect x="322" y="420" width="128" height="330" fill="#8ec5ca" opacity=".18" filter="url(#blurBig)"/>
  <path d="M0 0 H720 V230 L418 648 H322 L0 250 Z" fill="#07141c" opacity=".36"/>
  <!-- 左墙 -->
  <path d="M0 80 L336 632 L336 760 L0 1280 Z" fill="url(#aLeft)"/>
  ${leftBricks}
  <g fill="none" stroke="#0a1821" stroke-width="2" opacity=".5">
    <path d="M118 0 L104 1280"/><path d="M232 320 L226 990"/><path d="M0 626 L336 668"/><path d="M0 962 L336 706"/>
  </g>
  <g>
    <path d="M42 456 L132 478 L132 690 L42 774 Z" fill="#0a1821"/>
    <path d="M54 474 L120 490 L120 672 L54 736 Z" fill="#34525d"/>
    <path d="M54 474 L120 490 L120 560 L54 590 Z" fill="#ffc37f" opacity=".36"/>
    <g stroke="#0a1821" stroke-width="5"><path d="M86 480 V700"/><path d="M54 560 L120 560"/></g>
    <path d="M148 520 L228 540 L228 694 L148 750 Z" fill="#0b1a23"/>
    <path d="M160 538 L216 550 L216 684 L160 730 Z" fill="#213d49"/>
    <g fill="none" stroke="#4e6c74" stroke-width="1.4" opacity=".38"><path d="M164 552 L214 562 M164 566 L214 576 M164 580 L204 589"/></g>
    <path d="M256 414 L300 432" stroke="#09151c" stroke-width="5" stroke-linecap="round"/>
    <line x1="288" y1="432" x2="288" y2="458" stroke="#0a131b" stroke-width="3"/>
    <circle cx="288" cy="492" r="112" fill="url(#aRed)"/>
    <g transform="translate(288 494)">
      <ellipse cx="0" cy="2" rx="27" ry="36" fill="#cc6258" stroke="#6e262c" stroke-width="2.6"/>
      <ellipse cx="0" cy="2" rx="15" ry="35" fill="none" stroke="#ffb49a" stroke-width="1.5" opacity=".45"/>
      <ellipse cx="0" cy="-32" rx="15" ry="5" fill="#342021"/><ellipse cx="0" cy="37" rx="15" ry="5" fill="#342021"/>
      <path d="M-4 42 C-8 58 6 62 0 82" fill="none" stroke="#df8a66" stroke-width="3.2" stroke-linecap="round"/>
    </g>
  </g>
  <!-- 右墙 -->
  <path d="M720 64 L420 626 L420 760 L720 1280 Z" fill="url(#aRight)"/>
  ${rightBricks}
  <path d="M568 146 L568 200 L720 524 M640 0 L640 310" fill="none" stroke="#203b47" stroke-width="7" opacity=".45"/>
  <g>
    <path d="M540 426 L666 384 L666 620 L540 600 Z" fill="#08131c"/>
    <path d="M552 444 L650 414 L650 600 L552 586 Z" fill="#264654"/>
    <path d="M552 444 L650 414 V474 L552 508 Z" fill="#7eb3c5" opacity=".23"/>
    <g stroke="#08131c" stroke-width="5"><path d="M600 428 L600 596"/><path d="M552 508 L650 476"/></g>
    <g fill="none" stroke="#7da8b3" stroke-width="1.3" opacity=".32"><path d="M606 454 L642 442 M606 466 L642 454 M606 478 L632 468"/></g>
    <path d="M506 280 V960" fill="none" stroke="#0a1720" stroke-width="9" opacity=".86"/>
    <path d="M500 560 C518 556 516 600 500 620" fill="none" stroke="#0a1720" stroke-width="6" opacity=".75"/>
    <rect x="612" y="260" width="12" height="42" rx="4" fill="#0c1a22"/><rect x="660" y="540" width="14" height="98" rx="4" fill="#0b1921"/>
  </g>
  <!-- 巷尾的门与灯 -->
  <g>
    <rect x="276" y="550" width="144" height="212" fill="#0c202a"/>
    <rect x="294" y="566" width="50" height="196" fill="#294d59"/>
    <rect x="352" y="566" width="50" height="196" fill="#234450"/>
    <path d="M346 566 V762" stroke="#08151d" stroke-width="4"/>
    <circle cx="340" cy="672" r="3.8" fill="#bda078" opacity=".7"/>
    <circle cx="390" cy="470" r="28" fill="#ffd797" opacity=".88" filter="url(#blurSmall)"/>
    <circle cx="390" cy="470" r="8" fill="#fff1cc"/>
    <path d="M390 360 V462" stroke="#0a141c" stroke-width="3"/>
  </g>
  <!-- 电线与雨棚 -->
  <g fill="none" stroke="#071118" stroke-linecap="round">
    <path d="M0 220 C150 340 250 390 336 450 C412 400 560 300 720 240" stroke-width="3.2" opacity=".78"/>
    <path d="M0 260 C172 394 272 430 366 470 C480 412 600 350 720 310" stroke-width="2" opacity=".55"/>
    <path d="M28 0 L38 112 L288 300" stroke-width="4" opacity=".6"/>
    <path d="M0 88 L324 520 M720 56 L426 514" stroke-width="3" opacity=".38"/>
  </g>
  <path d="M0 312 L316 534 L322 550 L0 340 Z" fill="#0a1821" opacity=".92"/>
  <path d="M720 300 L438 526 L434 542 L720 328 Z" fill="#09151e" opacity=".94"/>
  <!-- 地面与倒影 -->
  <path d="M0 980 L336 760 L420 760 L720 1024 L720 1280 L0 1280 Z" fill="url(#aGround)"/>
  <ellipse cx="330" cy="800" rx="122" ry="58" fill="#9acbd0" opacity=".16" filter="url(#blurMid)"/>
  <ellipse cx="292" cy="960" rx="162" ry="195" fill="url(#aRed)" opacity=".23" transform="rotate(-19 292 960)"/>
  <ellipse cx="432" cy="912" rx="128" ry="178" fill="url(#aLamp)" opacity=".26" transform="rotate(14 432 912)"/>
  <g opacity=".8">
    <rect x="262" y="856" width="9" height="112" rx="4" fill="#e68a66" opacity=".28"/>
    <rect x="381" y="838" width="7" height="150" rx="3" fill="#ffd18e" opacity=".24"/>
    <rect x="506" y="880" width="11" height="138" rx="5" fill="#6eabb9" opacity=".16"/>
    <rect x="560" y="920" width="8" height="110" rx="4" fill="#6eabb9" opacity=".12"/>
  </g>
  <g>
    <rect x="150" y="780" width="54" height="102" rx="3" fill="#e3b477" opacity=".76"/>
    <rect x="156" y="788" width="42" height="24" rx="2" fill="#ffe3b5" opacity=".8"/>
    <rect x="158" y="826" width="36" height="5" fill="#5d4635" opacity=".45"/><rect x="158" y="838" width="28" height="4" fill="#5d4635" opacity=".38"/>
    <circle cx="177" cy="866" r="5" fill="#b3664e" opacity=".7"/>
    <rect x="162" y="882" width="8" height="62" fill="#121921" opacity=".8"/>
  </g>
  <!-- 雨丝与水花 -->
  ${rainGroup(0, 0, 720, 1280, 145, 130, 0.32)}
  ${rainGroup(0, 600, 720, 680, 54, 131, 0.26)}
  <g fill="none" stroke="#c4e3e8" opacity=".3">
    ${Array.from({ length: 12 }, () => {
      const x = 100 + rand() * 520;
      const y = 920 + rand() * 310;
      return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q2 -7 4 0 M${x.toFixed(1)} ${y.toFixed(1)} q-8 1 -10 -3 M${x.toFixed(1)} ${y.toFixed(1)} q8 1 10 -3" stroke-width="1.2"/>`;
    }).join('')}
  </g>
  ${puddles}
  <!-- 远处灰色面包车剪影 -->
  <g>
    <path d="M438 728 L584 714 L612 744 L606 786 L452 792 L432 762 Z" fill="#0d1d26" opacity=".92"/>
    <path d="M448 736 L524 728 L524 760 L442 768 Z" fill="#376071" opacity=".35"/>
    <path d="M532 726 L576 722 L596 746 L532 752 Z" fill="#2e5362" opacity=".3"/>
    <circle cx="466" cy="790" r="12" fill="#050d13"/><circle cx="580" cy="782" r="12" fill="#050d13"/>
    <circle cx="606" cy="762" r="4" fill="#ff8f75" opacity=".8"/><circle cx="606" cy="762" r="14" fill="#ff7e68" opacity=".15" filter="url(#blurSmall)"/>
    <rect x="442" y="770" width="30" height="8" rx="2" fill="#060f15"/>
  </g>
  <ellipse cx="470" cy="792" rx="118" ry="16" fill="#ff9e7e" opacity=".08" filter="url(#blurMid)"/>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 9. 冷白的走廊 ───────────────────────────

function bgFacilityCorridor() {
  const defs = `
  <linearGradient id="fcWall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d777c"/><stop offset=".45" stop-color="#a7bcb9"/><stop offset=".55" stop-color="#b9cbc6"/><stop offset="1" stop-color="#688489"/></linearGradient>
  <linearGradient id="fcCeil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7e9899"/><stop offset="1" stop-color="#d6e2dc"/></linearGradient>
  <linearGradient id="fcFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2ddd7"/><stop offset=".35" stop-color="#a7b9b7"/><stop offset="1" stop-color="#5f7479"/></linearGradient>
  <linearGradient id="fcDoor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ea5a5"/><stop offset=".5" stop-color="#6a8488"/><stop offset="1" stop-color="#475f66"/></linearGradient>
  <radialGradient id="fcEnd" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffef3"/><stop offset=".4" stop-color="#ddf3ec" stop-opacity=".88"/><stop offset="1" stop-color="#c3e3de" stop-opacity="0"/></radialGradient>
  <linearGradient id="fcLight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#edf9f2"/><stop offset="1" stop-color="#c5dcda"/></linearGradient>
  <radialGradient id="fcRefl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".48"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`;
  const leftDoors = [
    { p: 'M0 152 L124 436 L124 594 L0 640', d: 'M14 272 L108 462 L108 568 L14 596', inner: 'M38 342 L90 444 L90 530 L38 552' },
    { p: 'M150 448 L202 524 L202 724 L150 738', d: 'M158 484 L196 534 L196 684 L158 696', inner: 'M167 512 L188 538 L188 649 L167 657' },
    { p: 'M218 542 L242 574 L242 696 L218 704', d: 'M223 562 L238 581 L238 672 L223 678', inner: '' },
  ];
  const rightDoors = [
    { p: 'M720 144 L586 434 L586 598 L720 654', d: 'M706 270 L604 464 L604 568 L706 600', inner: 'M676 356 L624 456 L624 538 L676 558' },
    { p: 'M566 446 L508 524 L508 724 L566 742', d: 'M557 484 L514 536 L514 686 L557 698', inner: 'M547 518 L525 546 L525 652 L547 660' },
    { p: 'M494 542 L466 574 L466 696 L494 706', d: 'M488 562 L470 582 L470 672 L488 680', inner: '' },
  ];
  const doorMarkup = (door, side, i) => `
    <g>
      <path d="${door.p}" fill="#3e585e" opacity=".55"/>
      <path d="${door.d}" fill="url(#fcDoor)" stroke="#334b52" stroke-width="2.3"/>
      <path d="${door.d}" fill="none" stroke="#d7e7e0" stroke-width="1.3" opacity=".33"/>
      ${door.inner ? `<path d="${door.inner}" fill="#2e4851" opacity=".62" stroke="#c4d9d3" stroke-width="1" stroke-opacity=".34"/>` : ''}
      ${i === 0 ? `<rect x="${side === 'left' ? 36 : 664}" y="${side === 'left' ? 460 : 442}" width="17" height="34" rx="2" fill="#c9b39b" opacity=".8"/><circle cx="${side === 'left' ? 96 : 604}" cy="${side === 'left' ? 504 : 512}" r="4.3" fill="#dce9e3" opacity=".8"/>` : ''}
      <path d="${door.p}" fill="none" stroke="#dcebe5" stroke-width="1.6" opacity=".26"/>
    </g>`;
  const lights = [0, 1, 2, 3].map((i) => {
    const w = [124, 88, 58, 34][i];
    const y = [78, 246, 352, 426][i];
    const h = [16, 11, 8, 5][i];
    const x = 360 - w / 2;
    return `<g opacity="${0.96 - i * 0.06}">
      <ellipse cx="360" cy="${y + h / 2}" rx="${w * 0.9}" ry="${h * 2.8}" fill="#f4fff8" opacity=".32" filter="url(#blurMid)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#fcLight)" stroke="#a0b9b7" stroke-width="1.4"/>
      <rect x="${x + 6}" y="${y + 2}" width="${w - 12}" height="${Math.max(2, h - 4)}" rx="${h / 2}" fill="#ffffff" opacity=".9"/>
    </g>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="#aec2c0"/>
  <path d="M0 0 H720 L486 560 H234 Z" fill="url(#fcCeil)"/>
  <g stroke="#7f9a9b" stroke-width="1.6" opacity=".35">
    <path d="M0 0 L234 560"/><path d="M720 0 L486 560"/><path d="M180 0 L300 560"/><path d="M540 0 L420 560"/>
    <path d="M36 150 H684"/><path d="M120 360 H600"/>
  </g>
  <path d="M0 0 L234 560 V720 L0 1280 Z" fill="url(#fcWall)"/>
  <path d="M720 0 L486 560 V720 L720 1280 Z" fill="url(#fcWall)"/>
  <path d="M0 1176 L234 700 L486 700 L720 1176" fill="none" stroke="#476168" stroke-width="7" opacity=".64"/>
  <path d="M0 1168 L234 695 L486 695 L720 1168" fill="none" stroke="#d7e8e0" stroke-width="2" opacity=".4"/>
  <path d="M0 96 L216 548 L216 594 L0 202 Z" fill="#effbf5" opacity=".16"/>
  <path d="M720 96 L504 548 L504 594 L720 202 Z" fill="#effbf5" opacity=".16"/>
  ${leftDoors.map((d, i) => doorMarkup(d, 'left', i)).join('')}
  ${rightDoors.map((d, i) => doorMarkup(d, 'right', i)).join('')}
  <g fill="#2e4c55" opacity=".7" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="30">
    <text x="54" y="402" transform="skewY(22)">17</text><text x="612" y="414" transform="skewY(-22)">23</text>
  </g>
  <rect x="234" y="560" width="252" height="160" fill="#bfd8d4"/>
  <circle cx="360" cy="640" r="186" fill="url(#fcEnd)"/>
  <rect x="304" y="588" width="112" height="140" rx="2" fill="#f2fbf5" stroke="#a9c8c4" stroke-width="3"/>
  <rect x="314" y="600" width="92" height="60" fill="#8bb3b4" opacity=".32"/>
  <rect x="352" y="600" width="4" height="116" fill="#c6dcd6" opacity=".7"/>
  <circle cx="360" cy="642" r="98" fill="#ffffff" opacity=".42" filter="url(#blurMid)"/>
  <path d="M234 720 H486 L720 1280 H0 Z" fill="url(#fcFloor)"/>
  <g fill="none" stroke="#567277" stroke-width="1.5" opacity=".28">
    <path d="M234 720 L486 720"/><path d="M172 840 H548"/><path d="M100 1020 H620"/><path d="M0 1240 H720"/>
    <path d="M304 720 L170 1280"/><path d="M360 720 V1280"/><path d="M416 720 L550 1280"/>
  </g>
  <g opacity=".6" filter="url(#blurMid)">
    <ellipse cx="360" cy="800" rx="110" ry="40" fill="#ffffff" opacity=".38"/>
    <ellipse cx="360" cy="900" rx="80" ry="54" fill="#e9fff8" opacity=".26"/>
    <ellipse cx="360" cy="1040" rx="95" ry="78" fill="#e9fff8" opacity=".2"/>
    <ellipse cx="360" cy="1210" rx="138" ry="92" fill="#e9fff8" opacity=".2"/>
  </g>
  ${lights}
  <g opacity=".3" filter="url(#blurMid)">
    <rect x="318" y="742" width="84" height="164" rx="30" fill="url(#fcRefl)"/>
    <rect x="330" y="960" width="60" height="190" rx="24" fill="url(#fcRefl)"/>
  </g>
  <g stroke="#e6f5ef" stroke-width="2" stroke-linecap="round" opacity=".2">
    <path d="M0 630 L234 688 V720"/><path d="M720 624 L486 688 V720"/>
  </g>
  <path d="M38 0 L190 0 L310 286 L244 312 Z" fill="#f4fff8" opacity=".11"/>
  <path d="M566 0 L642 0 L512 330 L458 290 Z" fill="#f4fff8" opacity=".1"/>
  <rect x="0" y="420" width="720" height="3" fill="#f5fffb" opacity=".13"/>
  <rect x="0" y="966" width="720" height="2" fill="#f5fffb" opacity=".1"/>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 10. 白房间 ───────────────────────────

function bgFacilityRoom() {
  const defs = `
  <linearGradient id="frWall" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#b9c9c4"/><stop offset=".5" stop-color="#96adad"/><stop offset="1" stop-color="#718b90"/>
  </linearGradient>
  <linearGradient id="frFloor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b8c9c5"/><stop offset=".5" stop-color="#91a7a7"/><stop offset="1" stop-color="#60777d"/>
  </linearGradient>
  <linearGradient id="frBed" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d5dfd8"/><stop offset=".5" stop-color="#aebfbc"/><stop offset="1" stop-color="#6f8a8e"/>
  </linearGradient>
  <linearGradient id="frPillow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4eae2"/><stop offset="1" stop-color="#adbfbd"/></linearGradient>
  <linearGradient id="frBeam" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f7fff9" stop-opacity=".46"/><stop offset=".7" stop-color="#effbf5" stop-opacity=".16"/><stop offset="1" stop-color="#effbf5" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="frWindowGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#e8fbf4" stop-opacity=".75"/><stop offset="1" stop-color="#e8fbf4" stop-opacity="0"/></radialGradient>`;
  const body = `
  <rect width="720" height="1280" fill="url(#frWall)"/>
  <path d="M0 0 H720 V176 L486 264 L486 912 L720 1008 V1280 H0 Z" fill="#7e999d" opacity=".25"/>
  <path d="M0 908 L486 912 L720 1010 V1280 H0 Z" fill="url(#frFloor)"/>
  <path d="M0 908 L486 912 L492 934 L0 932 Z" fill="#526d73" opacity=".55"/>
  <path d="M486 912 L720 1010 L720 1034 L486 934 Z" fill="#526d73" opacity=".5"/>
  <g fill="none" stroke="#587477" stroke-width="1.5" opacity=".3">
    <path d="M0 1040 H720"/><path d="M0 1156 H720"/><path d="M170 914 L92 1280"/><path d="M352 914 L340 1280"/><path d="M560 948 L630 1280"/>
  </g>
  <g stroke="#6e8a8e" stroke-width="1.5" opacity=".35">
    <path d="M150 0 V908"/><path d="M486 0 V912"/><path d="M0 520 H486"/><path d="M486 552 H720"/>
  </g>
  <!-- 高窗与光 -->
  <g>
    <circle cx="542" cy="206" r="190" fill="url(#frWindowGlow)" opacity=".7"/>
    <rect x="466" y="112" width="154" height="202" rx="4" fill="#4c666b"/>
    <rect x="480" y="126" width="126" height="172" fill="#f2fff8"/>
    <rect x="480" y="126" width="126" height="172" fill="none" stroke="#c8dfd9" stroke-width="2"/>
    <g stroke="#68858a" stroke-width="6"><path d="M516 126 V298"/><path d="M546 126 V298"/><path d="M578 126 V298"/></g>
    <rect x="462" y="308" width="162" height="12" rx="2" fill="#6f8a8c"/>
    <polygon points="480,298 606,298 720,1010 720,1170 224,1170 0,948 0,720" fill="url(#frBeam)" opacity=".38"/>
    <polygon points="520,298 564,298 365,1120 250,1120" fill="url(#frBeam)" opacity=".42"/>
    <g fill="#516b72" opacity=".18" transform="skewX(-26)">
      <rect x="60" y="1030" width="16" height="280"/><rect x="130" y="1030" width="16" height="280"/><rect x="200" y="1030" width="16" height="280"/><rect x="270" y="1030" width="16" height="280"/>
    </g>
  </g>
  <!-- 微开的门 -->
  <g>
    <rect x="568" y="400" width="126" height="556" fill="#536e74"/>
    <rect x="580" y="414" width="102" height="528" fill="#6e898d" stroke="#405d64" stroke-width="2"/>
    <path d="M580 414 H630 L642 936 H580 Z" fill="#557178"/>
    <path d="M630 416 L682 420 L682 940 L642 936 Z" fill="#f5fff8" opacity=".86"/>
    <rect x="630" y="416" width="7" height="520" fill="#f5fff8" opacity=".8" filter="url(#blurSmall)"/>
    <circle cx="616" cy="674" r="6" fill="none" stroke="#c4d6d1" stroke-width="3" opacity=".8"/>
  </g>
  <!-- 铁架窄床 -->
  <g>
    <ellipse cx="178" cy="964" rx="218" ry="40" fill="#3e5960" opacity=".28" filter="url(#blurMid)"/>
    <path d="M-30 940 C40 878 236 808 312 802 L322 884 L-30 1020 Z" fill="url(#frBed)" stroke="#617e82" stroke-width="2"/>
    <path d="M-28 952 C62 902 218 846 318 828 L320 868 L-28 1006 Z" fill="#7f999d" opacity=".42"/>
    <path d="M178 822 C218 802 292 792 332 802 C350 816 342 850 316 864 C270 876 212 884 182 872 C162 852 162 834 178 822 Z" fill="url(#frPillow)" stroke="#728f93" stroke-width="1.6"/>
    <path d="M196 840 C234 824 282 820 316 822" fill="none" stroke="#f2f6ee" stroke-width="2" opacity=".5" stroke-linecap="round"/>
    <path d="M-22 960 C42 936 108 908 178 886 C224 908 272 912 318 898 L330 934 C282 952 236 970 196 1004 C124 1044 40 1082 -26 1088 Z" fill="#b7c9c5" opacity=".82" stroke="#6b868b" stroke-width="1.5"/>
    <g fill="none" stroke-linecap="round">
      <path d="M18 1006 C86 974 152 944 216 932" stroke="#e1ebe4" stroke-width="2" opacity=".45"/>
      <path d="M64 1034 C130 1000 190 974 252 960" stroke="#59757d" stroke-width="2.2" opacity=".38"/>
      <path d="M-6 1060 C76 1022 146 996 214 976" stroke="#557079" stroke-width="1.8" opacity=".3"/>
    </g>
    <g fill="none" stroke="#3e585f" stroke-linecap="round" stroke-linejoin="round">
      <path d="M342 792 C322 830 326 930 350 1004" stroke-width="10"/>
      <path d="M320 900 L340 1006" stroke-width="10"/>
      <path d="M340 1002 L352 1180" stroke-width="11"/>
      <path d="M338 972 C260 1000 96 1086 -18 1168" stroke-width="9"/>
      <path d="M348 934 L352 1168" stroke-width="5" opacity=".8"/>
      <circle cx="350" cy="1004" r="8" fill="#425d64" stroke="none"/>
    </g>
    <ellipse cx="150" cy="1100" rx="170" ry="46" fill="#1f3a43" opacity=".28" filter="url(#blurMid)"/>
  </g>
  <!-- 空椅子 -->
  <g transform="translate(390 820) rotate(12)">
    <ellipse cx="40" cy="210" rx="76" ry="12" fill="#3d5960" opacity=".24" filter="url(#blurSmall)"/>
    <g stroke="#4e6b72" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <rect x="0" y="0" width="72" height="84" rx="4" fill="#7d999d" fill-opacity=".7"/>
      <path d="M8 84 V202 M64 84 V202"/>
      <path d="M-4 60 H80"/>
    </g>
  </g>
  <g fill="none" stroke="#e8fbf4" stroke-width="2" opacity=".2" stroke-linecap="round">
    <path d="M244 1100 C292 1064 324 1030 370 1016"/><path d="M250 1196 C320 1132 390 1100 470 1088"/>
  </g>
  <ellipse cx="180" cy="660" rx="240" ry="290" fill="#ecfff8" opacity=".08" filter="url(#blurBig)"/>
  <rect x="0" y="884" width="720" height="3" fill="#f0fff8" opacity=".24"/>
  <rect x="0" y="556" width="720" height="2" fill="#f0fff8" opacity=".14"/>
  <path d="M38 0 L112 0 L0 390 V212 Z" fill="#f5fff9" opacity=".13"/>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 11. 初秋的空屋 ───────────────────────────

function bgReturnHome() {
  const defs = `
  <linearGradient id="hWall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5e6d68"/><stop offset=".38" stop-color="#9ca392"/><stop offset="1" stop-color="#777b6e"/>
  </linearGradient>
  <linearGradient id="hOutside" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b7c9c2"/><stop offset=".45" stop-color="#d8d7bd"/><stop offset="1" stop-color="#bfc1a5"/>
  </linearGradient>
  <linearGradient id="hTable" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8f8069"/><stop offset=".45" stop-color="#665d50"/><stop offset="1" stop-color="#3d3a36"/>
  </linearGradient>
  <linearGradient id="hFloor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#777363"/><stop offset="1" stop-color="#363b3b"/>
  </linearGradient>
  <linearGradient id="hBeam" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f2edd3" stop-opacity=".48"/><stop offset=".75" stop-color="#e2e1c9" stop-opacity=".14"/><stop offset="1" stop-color="#e2e1c9" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="hChair" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#554c40"/><stop offset="1" stop-color="#272a2b"/>
  </linearGradient>
  <clipPath id="hWinClip"><rect x="198" y="112" width="344" height="512" rx="4"/></clipPath>`;
  const random = rng(618);
  const dust = Array.from({ length: 34 }, () => {
    const x = 120 + random() * 470;
    const y = 180 + random() * 690;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.9 + random() * 2.2).toFixed(1)}" fill="#f3efd9" opacity="${(0.15 + random() * 0.42).toFixed(2)}"/>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="url(#hWall)"/>
  <!-- 墙面旧痕 -->
  <g fill="none" stroke="#56665f" stroke-width="1.4" opacity=".28">
    <path d="M48 130 q30 54 -6 112 M94 540 q-22 36 4 78 M604 170 q36 70 8 122 M680 480 q-26 44 4 94"/>
    <path d="M380 68 q28 24 4 56 M140 704 q40 -24 64 -2"/>
  </g>
  <rect x="0" y="688" width="720" height="22" fill="#596a65" opacity=".55"/>
  <rect x="0" y="710" width="720" height="8" fill="#c7c4aa" opacity=".22"/>
  <path d="M0 1100 H720 V1280 H0 Z" fill="url(#hFloor)"/>
  <path d="M0 1100 H720" stroke="#3f4949" stroke-width="4" opacity=".5"/>
  <!-- 大窗与窗外 -->
  <g>
    <rect x="184" y="100" width="372" height="538" rx="6" fill="#465858"/>
    <g clip-path="url(#hWinClip)">
      <rect x="198" y="112" width="344" height="512" fill="url(#hOutside)"/>
      <circle cx="452" cy="236" r="210" fill="url(#sunGlow)" opacity=".55"/>
      ${cloud(360, 208, 0.95, '#f2ecda', 0.42)}
      <!-- 窗外木槿 -->
      <g opacity=".76">
        <path d="M512 672 C476 572 444 506 392 446 M474 576 C430 536 400 500 368 440 M458 538 C490 498 520 470 548 432" fill="none" stroke="#516357" stroke-width="8" stroke-linecap="round"/>
        ${leaf(492, 570, 0.52, -58, 0.9)}${leaf(444, 512, 0.47, -24, 0.88)}${leaf(402, 474, 0.38, 196, 0.85)}
        ${leaf(388, 450, 0.36, -32, 0.86)}${leaf(512, 514, 0.42, 22, 0.84)}${leaf(540, 448, 0.36, -14, 0.8)}
        ${leaf(460, 604, 0.42, -14, 0.82)}${leaf(358, 402, 0.3, 210, 0.76)}
        ${hibiscus(364, 436, 0.58, -8, 'hibPink', 0.88)}
        ${hibiscus(546, 426, 0.52, 18, 'hibCoral', 0.82)}
        ${hibiscus(426, 502, 0.4, 24, 'hibPale', 0.8)}
      </g>
      <path d="M198 500 C268 470 328 482 398 460 C456 442 500 448 542 462 L542 624 H198 Z" fill="#5e7468" opacity=".4"/>
      <g fill="#3f5852" opacity=".5">
        <ellipse cx="260" cy="530" rx="86" ry="40"/><ellipse cx="352" cy="516" rx="96" ry="46"/><ellipse cx="456" cy="522" rx="102" ry="42"/><ellipse cx="530" cy="536" rx="74" ry="34"/>
      </g>
      <rect x="198" y="112" width="344" height="512" fill="#d7d6bc" opacity=".12"/>
      <!-- 窗玻璃反光 -->
      <path d="M268 112 L324 112 L208 624 L152 624 Z" fill="#fff8df" opacity=".07"/>
    </g>
    <rect x="364" y="112" width="12" height="512" fill="#3b4c4c"/>
    <rect x="198" y="360" width="344" height="10" fill="#3b4c4c"/>
    <g fill="none" stroke="#adc0b2" stroke-width="1.6" opacity=".45"><path d="M370 116 V620"/><path d="M202 365 H538"/></g>
    <rect x="184" y="98" width="372" height="14" fill="#6b7c72"/>
    <rect x="174" y="630" width="392" height="22" rx="2" fill="#7d8677"/>
    <rect x="174" y="630" width="392" height="3" fill="#dfd7bb" opacity=".45"/>
    <!-- 窗帘 -->
    <path d="M170 92 C238 126 212 278 242 418 C256 494 244 574 224 638 L188 638 L176 92 Z" fill="#d6d0b7" opacity=".3"/>
    <path d="M566 92 C512 140 534 286 510 424 C494 512 508 580 524 638 L560 638 L580 92 Z" fill="#d6d0b7" opacity=".28"/>
    <g fill="none" stroke="#f2ecd5" stroke-width="1.5" opacity=".22">
      <path d="M196 120 C224 276 208 430 210 610"/><path d="M552 134 C532 300 542 448 538 610"/>
    </g>
    <!-- 窗台上落花 -->
    ${petal(280, 640, 0.55, 14, 0.7, '#e3b2ac')}${petal(486, 642, 0.46, -30, 0.6, '#e8bcb5')}${petal(322, 646, 0.36, 70, 0.5, '#d69b9a')}
  </g>
  <!-- 斜射进来的光 -->
  <polygon points="198,120 540,120 720,720 720,1120 562,1280 118,1280 0,864 0,650" fill="url(#hBeam)" opacity=".48"/>
  <polygon points="268,112 318,112 192,1280 48,1280" fill="url(#hBeam)" opacity=".35"/>
  <!-- 空椅 -->
  <g>
    <g transform="translate(512 588)">
      <path d="M0 0 H128 V186 H0 Z" fill="url(#hChair)" opacity=".9"/>
      <path d="M18 18 H110 V166 H18 Z" fill="none" stroke="#8d816c" stroke-width="2" opacity=".35"/>
      <path d="M10 186 L-2 388 H22 L34 186 Z M116 186 L128 388 H104 L92 186 Z" fill="#2c3030"/>
      <path d="M-4 322 H132 V344 H-4 Z" fill="#2c3030"/>
    </g>
    <ellipse cx="588" cy="994" rx="120" ry="24" fill="#1e2729" opacity=".3" filter="url(#blurMid)"/>
  </g>
  <!-- 旧餐桌 -->
  <g>
    <ellipse cx="344" cy="1082" rx="330" ry="92" fill="#161f21" opacity=".4" filter="url(#blurBig)"/>
    <path d="M54 842 L652 830 L720 1010 L-18 1032 Z" fill="url(#hTable)" stroke="#363531" stroke-width="2"/>
    <path d="M54 842 L652 830" fill="none" stroke="#d9ccb0" stroke-width="2.2" opacity=".33"/>
    <path d="M-18 1032 L720 1010 L720 1060 L-18 1084 Z" fill="#3a3632"/>
    <path d="M58 1080 L42 1280 H76 L92 1074 Z M650 1046 L676 1280 H640 L622 1048 Z" fill="#2b2d2d"/>
    <g fill="none" stroke="#3c3b35" stroke-width="1.6" opacity=".3">
      <path d="M78 868 C220 864 420 854 632 852"/><path d="M44 920 C214 914 466 902 672 908"/><path d="M22 978 C240 968 480 962 702 962"/>
    </g>
    <!-- 两副空碗筷 -->
    <g transform="translate(198 842)">
      <ellipse cx="0" cy="26" rx="48" ry="14" fill="#2d3433" opacity=".3" filter="url(#blurSmall)"/>
      <path d="M-42 0 Q0 58 42 0 Z" fill="#d6d1c0" stroke="#707f7b" stroke-width="1.8"/>
      <ellipse cx="0" cy="0" rx="42" ry="12" fill="#e6e1d1" stroke="#85928e" stroke-width="1.6"/>
      <ellipse cx="0" cy="3" rx="30" ry="7" fill="#b9c1b6"/>
      <path d="M-42 0 Q-30 40 0 40" fill="#b2c2bd" opacity=".3"/>
      <path d="M58 8 L118 -8 M64 18 L124 2" stroke="#3c3a36" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g transform="translate(520 834)">
      <ellipse cx="0" cy="22" rx="46" ry="13" fill="#2d3433" opacity=".3" filter="url(#blurSmall)"/>
      <path d="M-40 0 Q0 54 40 0 Z" fill="#cfcbbc" stroke="#707f7b" stroke-width="1.8"/>
      <ellipse cx="0" cy="0" rx="40" ry="11" fill="#e1dccc" stroke="#85928e" stroke-width="1.6"/>
      <ellipse cx="0" cy="3" rx="28" ry="6.5" fill="#b6beb4"/>
      <path d="M-56 -2 L-112 -12 M-50 10 L-108 0" stroke="#3c3a36" stroke-width="4" stroke-linecap="round"/>
    </g>
    <!-- 旧砚与旧信 -->
    <g transform="translate(362 848) rotate(-3)">
      <path d="M-66 0 L52 -16 L70 22 L-46 38 Z" fill="#eadfc9" opacity=".88"/>
      <path d="M-40 -2 Q22 -16 50 -2 L64 12 Q16 28 -24 20 Z" fill="#2d3a3d" stroke="#4b5c60" stroke-width="2"/>
      <ellipse cx="18" cy="8" rx="34" ry="8" fill="#161f24"/>
      <path d="M-8 4 C16 -4 44 -8 78 -12" fill="none" stroke="#b7a281" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M78 -12 C88 -14 98 -9 102 0 C90 -4 80 -4 68 -4 Z" fill="#30282a"/>
    </g>
  </g>
  <!-- 椅凳的投影 -->
  <polygon points="604,994 700,972 720,1090 606,1094" fill="#2c3a3a" opacity=".22" filter="url(#blurMid)"/>
  <ellipse cx="250" cy="1042" rx="150" ry="20" fill="#353e3c" opacity=".22" filter="url(#blurMid)"/>
  ${dust}
  ${petal(120, 790, 0.6, -24, 0.55, '#dca89f')}${petal(404, 1234, 0.62, 60, 0.45, '#dba5a1')}
  <g filter="url(#blurSmall)">${bokeh(372, 248, 28, '#f2e6bd', 0.22)}${bokeh(280, 470, 22, '#f0e4c0', 0.13)}</g>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 12. 雨夜的街边候车亭（canonical id: street_rain） ───────────────────────────
// 旧称 bgStationRain / station_rain：画面是雨夜街道旁远去的末班车与候车亭，
// 现按 canonical id 映射为 street_rain 输出为 bg_street_rain.webp。

function bgStationRain() {
  const defs = `
  <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#172736"/><stop offset=".42" stop-color="#3e5363"/><stop offset=".72" stop-color="#7f8d92"/><stop offset="1" stop-color="#a7a39b"/>
  </linearGradient>
  <linearGradient id="stGround" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4c6068"/><stop offset=".35" stop-color="#2e434e"/><stop offset="1" stop-color="#0f1b24"/>
  </linearGradient>
  <linearGradient id="stRoof" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#111c25"/><stop offset="1" stop-color="#22343f"/>
  </linearGradient>
  <linearGradient id="stBus" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#596c76"/><stop offset=".35" stop-color="#3b4f5a"/><stop offset="1" stop-color="#1f303a"/>
  </linearGradient>
  <radialGradient id="stLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffdc9d" stop-opacity=".9"/><stop offset=".3" stop-color="#f1ad67" stop-opacity=".38"/><stop offset="1" stop-color="#e59b58" stop-opacity="0"/></radialGradient>
  <radialGradient id="stRed" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9c82" stop-opacity=".95"/><stop offset=".28" stop-color="#f05d4e" stop-opacity=".6"/><stop offset="1" stop-color="#b73737" stop-opacity="0"/></radialGradient>`;
  const rand = rng(818);
  const refl = Array.from({ length: 24 }, () => {
    const x = 360 + rand() * 345;
    const y = 880 + rand() * 375;
    const w = 4 + rand() * 18;
    const h = 24 + rand() * 96;
    const color = rand() > 0.4 ? '#e2705b' : '#ffd08f';
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${w.toFixed(1)}" fill="${color}" opacity="${(0.06 + rand() * 0.13).toFixed(2)}"/>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="#2e404c"/>
  <rect width="720" height="790" fill="url(#stSky)"/>
  <circle cx="150" cy="380" r="290" fill="url(#stLamp)" opacity=".3"/>
  ${cloud(250, 190, 1.5, '#5c7481', 0.45)}
  ${cloud(556, 264, 1.2, '#778a91', 0.4)}
  ${cloud(60, 360, 1.2, '#88989b', 0.3)}
  <!-- 远处城市剪影 -->
  <g fill="#2a3e4b" opacity=".85">
    <path d="M0 760 V644 L46 644 V602 L112 586 L112 658 L172 658 V622 L228 606 L228 680 L280 680 V652 L338 632 L338 700 L720 700 V800 H0 Z"/>
    <g fill="#84939a" opacity=".24"><rect x="64" y="622" width="12" height="18"/><rect x="90" y="632" width="10" height="14"/><rect x="190" y="640" width="14" height="18"/><rect x="306" y="654" width="12" height="18"/></g>
  </g>
  <!-- 远处电线杆 -->
  <g>
    <path d="M302 178 V730" stroke="#172630" stroke-width="8" opacity=".85"/>
    <path d="M266 206 H338 M276 232 H330" stroke="#172630" stroke-width="6" opacity=".85"/>
    <path d="M0 350 C130 280 234 246 302 220 C450 270 552 344 720 330" fill="none" stroke="#182831" stroke-width="2.4" opacity=".65"/>
    <path d="M0 400 C160 366 258 318 360 322 C500 342 620 400 720 402" fill="none" stroke="#182831" stroke-width="2" opacity=".45"/>
  </g>
  <!-- 站台雨棚与灯 -->
  <g>
    <circle cx="186" cy="388" r="178" fill="url(#stLamp)" opacity=".78"/>
    <path d="M0 0 H720 V126 L0 178 Z" fill="url(#stRoof)"/>
    <path d="M0 170 L720 116 V142 L0 200 Z" fill="#0a141b"/>
    <path d="M0 172 L720 118" fill="none" stroke="#91a6aa" stroke-width="2.2" opacity=".33"/>
    <g stroke="#0a151d" stroke-width="4" opacity=".7">
      <path d="M110 0 V164"/><path d="M330 0 V150"/><path d="M560 0 V130"/><path d="M0 60 L720 20"/>
    </g>
    <path d="M178 170 V378" stroke="#0a171f" stroke-width="5"/>
    <path d="M156 380 H222 L214 404 H164 Z" fill="#192b35" stroke="#071119" stroke-width="3"/>
    <ellipse cx="189" cy="404" rx="28" ry="9" fill="#ffe1a9" filter="url(#blurSmall)"/>
    <circle cx="189" cy="404" r="11" fill="#fff0ca"/>
    <!-- 右支柱 -->
    <path d="M652 0 V128 L688 0 Z" fill="#0a151d" opacity=".9"/>
    <path d="M640 130 V970" stroke="#0a151d" stroke-width="12"/>
    <path d="M644 134 V966" stroke="#405765" stroke-width="2" opacity=".5"/>
  </g>
  <!-- 雨幕 -->
  ${rainGroup(0, 120, 720, 880, 120, 821, 0.36)}
  ${rainGroup(0, 120, 720, 900, 55, 822, 0.26)}
  <!-- 远去的公交车 -->
  <g>
    <ellipse cx="514" cy="826" rx="202" ry="28" fill="#050d14" opacity=".5" filter="url(#blurMid)"/>
    <g transform="rotate(-2 530 700)">
      <path d="M326 574 C362 544 646 526 700 560 C711 568 716 584 716 604 L716 790 C712 812 694 824 670 824 L354 840 C328 836 316 816 316 792 L316 604 C316 590 318 582 326 574 Z" fill="url(#stBus)" stroke="#0f1d27" stroke-width="3"/>
      <path d="M344 568 C398 552 620 540 682 560" fill="none" stroke="#a5b7ba" stroke-width="2" opacity=".28"/>
      <!-- 后窗 -->
      <rect x="448" y="590" width="196" height="138" rx="13" fill="#203440" stroke="#0e1c26" stroke-width="4"/>
      <path d="M458 602 H632 V692 H458 Z" fill="#3d5c69" opacity=".56"/>
      <path d="M458 602 H632 V644 C586 636 530 650 458 664 Z" fill="#9b9a91" opacity=".18"/>
      <!-- 车内一个背对的人影 -->
      <g fill="#0e1e29" opacity=".86">
        <ellipse cx="590" cy="630" rx="18" ry="22"/>
        <path d="M560 690 C566 660 578 650 592 650 C608 650 622 666 630 702 Z"/>
        <path d="M570 646 C582 630 600 630 610 642 L606 654 C594 646 582 646 574 656 Z" opacity=".8"/>
      </g>
      <!-- 车顶行李与号牌区域 -->
      <rect x="380" y="550" width="154" height="22" rx="5" fill="#2c404b"/>
      <path d="M394 566 V552 M430 564 V548 M486 560 V546 M512 560 V550" stroke="#14232d" stroke-width="4" opacity=".75"/>
      <!-- 后车灯 -->
      <circle cx="668" cy="744" r="45" fill="url(#stRed)" opacity=".74"/>
      <rect x="655" y="732" width="24" height="42" rx="6" fill="#ff8e74"/>
      <rect x="661" y="740" width="12" height="26" rx="4" fill="#ffd7bd" opacity=".66"/>
      <circle cx="362" cy="750" r="31" fill="url(#stRed)" opacity=".48"/>
      <rect x="350" y="740" width="20" height="34" rx="5" fill="#ee7d68"/>
      <path d="M342 706 H420 M348 698 V712" stroke="#ffca8a" stroke-width="5" stroke-linecap="round" opacity=".45"/>
      <!-- 车轮 -->
      <ellipse cx="376" cy="824" rx="34" ry="20" fill="#08131c"/><ellipse cx="664" cy="812" rx="34" ry="20" fill="#08131c"/>
      <ellipse cx="376" cy="824" rx="14" ry="8" fill="#40525d"/><ellipse cx="664" cy="812" rx="14" ry="8" fill="#40525d"/>
      <!-- 水雾与路光 -->
      <path d="M316 820 C380 836 480 840 580 832" fill="none" stroke="#d3e7e9" stroke-width="9" opacity=".12" filter="url(#blurSmall)"/>
    </g>
  </g>
  <!-- 地面站台 -->
  <path d="M0 850 L720 818 L720 1280 L0 1280 Z" fill="url(#stGround)"/>
  <path d="M0 852 L720 820" stroke="#92a9ad" stroke-width="3" opacity=".28"/>
  <g stroke="#92a9ad" stroke-width="3" opacity=".2" stroke-dasharray="30 22">
    <path d="M0 966 L720 920"/>
  </g>
  <g fill="none" stroke="#0a1821" stroke-width="2" opacity=".36">
    <path d="M0 1040 H720"/><path d="M0 1180 H720"/><path d="M160 850 L70 1280"/><path d="M390 840 L410 1280"/><path d="M596 832 L694 1280"/>
  </g>
  <!-- 站台长椅 -->
  <g fill="#0d1821" opacity=".92">
    <rect x="44" y="846" width="192" height="16" rx="3"/><rect x="54" y="864" width="12" height="76"/><rect x="214" y="864" width="12" height="76"/>
    <rect x="44" y="794" width="192" height="12" rx="3"/><rect x="54" y="784" width="10" height="64"/><rect x="216" y="784" width="10" height="64"/>
    <g stroke="#3e5663" stroke-width="1.5" opacity=".45"><path d="M56 804 H224 M60 824 H218"/></g>
  </g>
  <!-- 地面倒影与水洼 -->
  <ellipse cx="584" cy="980" rx="150" ry="64" fill="#e55d4e" opacity=".13" filter="url(#blurBig)"/>
  <ellipse cx="186" cy="1020" rx="150" ry="78" fill="#f5b870" opacity=".11" filter="url(#blurBig)"/>
  ${refl}
  <g fill="#9cc1ca" opacity=".13">
    <ellipse cx="162" cy="1136" rx="116" ry="14"/><ellipse cx="534" cy="1084" rx="150" ry="18"/><ellipse cx="602" cy="1216" rx="96" ry="12"/><ellipse cx="280" cy="960" rx="84" ry="8"/>
  </g>
  <g fill="none" stroke="#c2dfe5" stroke-width="1.2" opacity=".24">
    ${Array.from({ length: 9 }, () => {
      const x = 60 + rand() * 590;
      const y = 980 + rand() * 220;
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(8 + rand() * 18).toFixed(1)}" ry="${(1.5 + rand() * 2.4).toFixed(1)}"/>`;
    }).join('')}
  </g>
  <!-- 前景雨与落叶 -->
  ${petal(132, 1048, 0.62, 30, 0.54, '#d5a16c')}${petal(454, 1190, 0.52, -28, 0.46, '#c08559')}
  <g filter="url(#blurSmall)">${bokeh(184, 404, 36, '#ffd191', 0.32)}${bokeh(644, 742, 38, '#ff806a', 0.24)}</g>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 13. 旧屋对峙（第四章 · 傍晚） ───────────────────────────

function bgHomeConfront() {
  const defs = `
  <linearGradient id="hcWall" x1="0" y1="0" x2="1" y2=".15">
    <stop offset="0" stop-color="#3c2a24"/><stop offset=".38" stop-color="#2b2327"/><stop offset=".68" stop-color="#1b2835"/><stop offset="1" stop-color="#12202f"/>
  </linearGradient>
  <linearGradient id="hcWainscot" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3a2620"/><stop offset=".45" stop-color="#271e22"/><stop offset="1" stop-color="#121b27"/>
  </linearGradient>
  <linearGradient id="hcFloor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3b2a27"/><stop offset=".4" stop-color="#2a2024"/><stop offset="1" stop-color="#0d1219"/>
  </linearGradient>
  <radialGradient id="hcLamp" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff3d4"/><stop offset=".3" stop-color="#ffcf8a" stop-opacity=".82"/><stop offset=".68" stop-color="#e89a58" stop-opacity=".3"/><stop offset="1" stop-color="#e08a4a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="hcCone" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffd79a" stop-opacity=".42"/><stop offset=".55" stop-color="#ffc27a" stop-opacity=".14"/><stop offset="1" stop-color="#ffc27a" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="hcCold" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#d5ebff" stop-opacity=".9"/><stop offset=".38" stop-color="#7fb3df" stop-opacity=".5"/><stop offset="1" stop-color="#3b6d9e" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="hcDoorGlow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a9d3f5"/><stop offset=".5" stop-color="#6a9cc9"/><stop offset="1" stop-color="#2e5480"/>
  </linearGradient>
  <linearGradient id="hcSpill" x1=".25" y1="0" x2=".55" y2="1">
    <stop offset="0" stop-color="#8fc0ea" stop-opacity=".5"/><stop offset=".5" stop-color="#5f93c6" stop-opacity=".22"/><stop offset="1" stop-color="#4275a8" stop-opacity=".05"/>
  </linearGradient>
  <linearGradient id="hcDoorLeaf" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#1c3042"/><stop offset=".5" stop-color="#0f1d2a"/><stop offset="1" stop-color="#08121b"/>
  </linearGradient>
  <linearGradient id="hcDusk" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3b3d55"/><stop offset=".4" stop-color="#86586a"/><stop offset=".72" stop-color="#d98a6b"/><stop offset="1" stop-color="#f6c48d"/>
  </linearGradient>
  <linearGradient id="hcTableTop" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#5d3c2c"/><stop offset=".38" stop-color="#8c6042"/><stop offset=".72" stop-color="#6f5a54"/><stop offset="1" stop-color="#3e4252"/>
  </linearGradient>
  <linearGradient id="hcLeg" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#7b5238"/><stop offset=".5" stop-color="#4a3127"/><stop offset="1" stop-color="#241a1d"/>
  </linearGradient>
  <linearGradient id="hcChairWood" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#9a6644"/><stop offset=".45" stop-color="#5c3e30"/><stop offset="1" stop-color="#2b2229"/>
  </linearGradient>
  <linearGradient id="hcShade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2a2527"/><stop offset=".5" stop-color="#40332f"/><stop offset="1" stop-color="#9a6844"/>
  </linearGradient>
  <linearGradient id="hcVase" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#a3c9bb"/><stop offset=".45" stop-color="#52888a"/><stop offset="1" stop-color="#1e4249"/>
  </linearGradient>
  <radialGradient id="hcVig" cx=".46" cy=".46" r=".78">
    <stop offset="0" stop-color="#05080d" stop-opacity="0"/><stop offset=".62" stop-color="#05080d" stop-opacity="0"/><stop offset="1" stop-color="#05080d" stop-opacity=".62"/>
  </radialGradient>
  <clipPath id="hcWinClip"><rect x="46" y="198" width="164" height="316"/></clipPath>
  <clipPath id="hcDoorClip"><rect x="478" y="172" width="186" height="758"/></clipPath>`;

  const rand = rng(4317);
  const dust = Array.from({ length: 26 }, () => {
    const x = 120 + rand() * 330;
    const y = 360 + rand() * 560;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.9 + rand() * 1.8).toFixed(1)}" fill="#ffe2b0" opacity="${(0.12 + rand() * 0.3).toFixed(2)}"/>`;
  }).join('');
  const coldMotes = Array.from({ length: 14 }, () => {
    const x = 482 + rand() * 150;
    const y = 220 + rand() * 660;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + rand() * 1.5).toFixed(1)}" fill="#d6eafc" opacity="${(0.1 + rand() * 0.28).toFixed(2)}"/>`;
  }).join('');
  const balusterShadows = Array.from({ length: 9 }, (_, i) => {
    const x = 482 + i * 19;
    return `<path d="M${x} 934 L${(x - 250 - i * 14).toFixed(1)} 1150" stroke="#0a1522" stroke-width="${(2 + (i % 2) * 1.5).toFixed(1)}" opacity=".3"/>`;
  }).join('');
  const body = `
  <rect width="720" height="1280" fill="#141a23"/>
  <!-- 旧屋背墙：左侧被暖灯染成赭褐，右侧沉入冷蓝 -->
  <rect width="720" height="934" fill="url(#hcWall)"/>
  <g stroke="#0b1017" stroke-width="1.4" opacity=".26">
    <path d="M232 0 V650"/><path d="M416 0 V650"/><path d="M600 0 V650"/>
  </g>
  <!-- 起皮的墙纸 -->
  <g fill="#c9a075" opacity=".1">
    <path d="M240 546 C262 532 290 540 296 566 C288 596 262 604 248 588 C238 574 236 558 240 546 Z"/>
    <path d="M236 592 C252 602 270 600 282 614 C264 622 244 616 236 592 Z" opacity=".8"/>
  </g>
  <g fill="none" stroke="#0a0f16" stroke-width="1.6" opacity=".42" stroke-linecap="round">
    <path d="M252 562 L276 580 L270 602 L292 622"/>
    <path d="M648 596 L628 632 L640 664 L618 690"/>
    <path d="M66 236 L84 258 L74 276 L92 300"/>
  </g>
  <!-- 歪斜的旧画框（褪色的木槿印） -->
  <g transform="rotate(3.2 396 302)">
    <rect x="330" y="234" width="132" height="140" rx="3" fill="#1c171a" stroke="#0c0c12" stroke-width="3"/>
    <rect x="346" y="250" width="100" height="108" fill="#6d5a52" opacity=".62"/>
    <path d="M360 344 C376 322 372 306 390 292 C404 280 420 276 434 262 C428 288 412 304 404 320 C394 336 382 346 360 344 Z" fill="#2c3f3c" opacity=".8"/>
    <g fill="#c78586" opacity=".7">
      <ellipse cx="414" cy="300" rx="13" ry="8" transform="rotate(-24 414 300)"/>
      <ellipse cx="398" cy="288" rx="12" ry="7" transform="rotate(38 398 288)"/>
      <ellipse cx="424" cy="280" rx="11" ry="7" transform="rotate(-64 424 280)"/>
    </g>
    <circle cx="407" cy="292" r="4" fill="#e3b287" opacity=".8"/>
    <path d="M368 300 L392 316 M376 334 L404 316" stroke="#e0b78f" stroke-width="1.4" opacity=".22"/>
  </g>
  <!-- 挂钟（停在某个傍晚） -->
  <g opacity=".78" transform="translate(238 142)">
    <circle cx="0" cy="0" r="21" fill="#1b1a20" stroke="#0b0d13" stroke-width="3"/>
    <circle cx="0" cy="0" r="15.5" fill="#b3a38d" opacity=".5"/>
    <path d="M0 0 V-11 M0 0 L8 4" stroke="#1b1a20" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <!-- 护墙板与踢脚线 -->
  <rect x="0" y="676" width="720" height="258" fill="url(#hcWainscot)"/>
  <path d="M0 676 H720" stroke="#7d5b44" stroke-width="2.4" opacity=".4"/>
  <g stroke="#0a0d14" stroke-width="2" opacity=".5">
    <path d="M0 728 H720"/><path d="M120 676 V934"/><path d="M300 676 V934"/><path d="M484 676 V934"/><path d="M600 676 V934"/>
  </g>
  <g fill="none" stroke="#8a6a52" stroke-width="1.4" opacity=".2">
    <path d="M24 704 H104 M136 704 H286 M316 704 H470"/>
  </g>
  <rect x="0" y="912" width="720" height="22" fill="#1a1418"/>
  <path d="M0 913 H462" stroke="#b8805a" stroke-width="1.6" opacity=".32"/>
  <path d="M0 934 H720" stroke="#07090e" stroke-width="3" opacity=".7"/>

  <!-- 左后墙的木窗：最后一抹暮色 -->
  <g>
    <rect x="32" y="182" width="194" height="348" rx="4" fill="#17141a"/>
    <rect x="46" y="198" width="164" height="316" fill="url(#hcDusk)"/>
    <g clip-path="url(#hcWinClip)">
      <circle cx="150" cy="470" r="120" fill="#ffd9a0" opacity=".4"/>
      ${cloud(110, 250, 0.62, '#5d5268', 0.42)}
      ${cloud(174, 306, 0.56, '#b9756f', 0.4)}
      ${cloud(86, 426, 0.7, '#f2b08a', 0.36)}
      <!-- 远处屋檐剪影 -->
      <path d="M40 478 L70 456 L96 464 L120 444 L148 460 L174 448 L216 464 V520 H40 Z" fill="#1d1a25" opacity=".9"/>
      <g fill="#ffdb9e" opacity=".55"><rect x="92" y="478" width="9" height="12"/><rect x="160" y="482" width="8" height="11"/><rect x="184" y="472" width="8" height="10"/></g>
      <!-- 窗外探进来的一枝木槿 -->
      <g stroke="#17161d" fill="none" stroke-linecap="round">
        <path d="M214 250 C196 268 186 292 176 300 C164 310 150 312 138 326" stroke-width="3.2"/>
        <path d="M176 300 C178 322 186 338 180 356" stroke-width="2"/>
      </g>
      ${leaf(178, 306, 0.2, 150, 0.9)}${leaf(160, 320, 0.17, 95, 0.85)}${leaf(190, 336, 0.15, 58, 0.8)}
      ${hibiscus(136, 330, 0.3, -10, 'hibPink', 0.92)}
      <!-- 玻璃反光与细雨 -->
      <path d="M54 198 L88 198 L60 514 L46 514 Z" fill="#ffe9c9" opacity=".1"/>
      <path d="M182 198 L196 198 L170 514 L156 514 Z" fill="#ffe9c9" opacity=".06"/>
      ${rainGroup(46, 198, 164, 316, 26, 4412, 0.22, '#ffe1c4')}
    </g>
    <rect x="124" y="198" width="9" height="316" fill="#17141a"/>
    <rect x="46" y="348" width="164" height="8" fill="#17141a"/>
    <g fill="none" stroke="#4d3a33" stroke-width="1.6" opacity=".55">
      <path d="M50 202 H210 V348 H50 M50 356 V510 H210"/>
    </g>
    <rect x="22" y="514" width="214" height="14" rx="2" fill="#3a2721"/>
    <rect x="22" y="514" width="214" height="2.4" fill="#d9a06a" opacity=".5"/>
    <path d="M40 528 L232 528 L244 548 L32 548 Z" fill="#0d1118" opacity=".5"/>
    <!-- 半旧的窗帘 -->
    <path d="M14 174 C38 180 60 182 72 178 C64 260 48 352 56 432 C60 484 50 540 36 580 L6 580 Z" fill="#6d5349" opacity=".55"/>
    <path d="M212 174 C198 180 190 196 190 216 C194 280 184 332 200 376 C186 424 194 484 202 544 L230 576 L230 174 Z" fill="#57474a" opacity=".5"/>
    <g fill="none" stroke="#e2b48e" stroke-width="1.5" opacity=".2">
      <path d="M34 190 C44 290 26 420 26 560"/><path d="M54 194 C46 300 44 430 48 540"/>
      <path d="M206 196 C202 290 206 400 214 520"/>
    </g>
  </g>

  <!-- 下半部地面 -->
  <rect x="0" y="934" width="720" height="346" fill="url(#hcFloor)"/>
  <g stroke="#080c12" stroke-width="1.8" opacity=".42">
    <path d="M0 990 H720"/><path d="M0 1070 H720"/><path d="M0 1176 H720"/>
    <path d="M0 934 L-150 1280"/><path d="M118 934 L40 1280"/><path d="M238 934 L214 1280"/><path d="M360 934 L360 1280"/><path d="M482 934 L506 1280"/><path d="M602 934 L680 1280"/><path d="M720 934 L870 1280"/>
  </g>
  <!-- 右侧半开的门：冷蓝光倾泻 -->
  <g>
    <rect x="458" y="152" width="228" height="782" rx="2" fill="#111925" stroke="#070c13" stroke-width="3"/>
    <rect x="478" y="172" width="186" height="758" fill="url(#hcDoorGlow)"/>
    <g clip-path="url(#hcDoorClip)">
      <rect x="488" y="252" width="58" height="270" fill="#d9eeff" opacity=".3" filter="url(#blurSmall)"/>
      <path d="M478 172 L600 214 L600 900 L478 934 Z" fill="#e3f2ff" opacity=".12"/>
      <path d="M478 884 L600 868 V934 H478 Z" fill="#cfe6fa" opacity=".26" filter="url(#blurSmall)"/>
      <path d="M540 172 V934" stroke="#2b4c6e" stroke-width="2" opacity=".35"/>
    </g>
    <!-- 半开的门扇 -->
    <path d="M598 176 L664 172 L664 930 L612 926 Z" fill="url(#hcDoorLeaf)" stroke="#09121b" stroke-width="2.5"/>
    <g fill="none" stroke="#3a556d" stroke-width="2" opacity=".6">
      <path d="M612 202 L652 200 L652 516 L615 518 Z"/>
      <path d="M616 560 L652 558 L652 898 L620 896 Z"/>
    </g>
    <g fill="none" stroke="#8fb2cf" stroke-width="1.4" opacity=".4">
      <path d="M601 180 L615 924"/>
    </g>
    <circle cx="622" cy="574" r="6" fill="#9cbdd6" opacity=".85"/>
    <path d="M622 574 L632 582" stroke="#9cbdd6" stroke-width="3" stroke-linecap="round" opacity=".85"/>
    <!-- 门框的冷暖勾边 -->
    <path d="M478 172 V930" stroke="#cfe9ff" stroke-width="2.4" opacity=".65"/>
    <path d="M464 158 V928" stroke="#ffd59a" stroke-width="1.6" opacity=".34"/>
    <rect x="466" y="156" width="12" height="778" fill="#1b2430" opacity=".55"/>
    <circle cx="540" cy="560" r="310" fill="url(#hcCold)" opacity=".4"/>
  </g>
  <!-- 冷光扫过地面，门栏的影子被拉得很长 -->
  <path d="M478 934 L664 934 L590 1280 L46 1280 Z" fill="url(#hcSpill)"/>
  <g>${balusterShadows}</g>
  <path d="M478 934 L664 934 L656 956 L470 956 Z" fill="#bfe0ff" opacity=".3" filter="url(#blurSmall)"/>
  <!-- 桌下与椅子的落影 -->
  <ellipse cx="290" cy="1228" rx="280" ry="36" fill="#03060a" opacity=".6" filter="url(#blurMid)"/>
  <ellipse cx="250" cy="1180" rx="230" ry="60" fill="#ffb974" opacity=".07" filter="url(#blurBig)"/>
  <!-- 吊灯 -->
  <polygon points="246,300 354,300 610,1120 -20,1120" fill="url(#hcCone)" opacity=".75" filter="url(#blurSmall)"/>
  <g>
    <circle cx="300" cy="330" r="300" fill="url(#hcLamp)" opacity=".5"/>
    <path d="M300 0 V204" stroke="#0b1016" stroke-width="3.2"/>
    <rect x="284" y="198" width="32" height="18" rx="4" fill="#1b2426"/>
    <path d="M272 212 L328 212 L364 290 Q300 306 236 290 Z" fill="url(#hcShade)" stroke="#0b1516" stroke-width="2"/>
    <path d="M278 216 L245 288" fill="none" stroke="#e7b07c" stroke-width="1.6" opacity=".42" stroke-linecap="round"/>
    <ellipse cx="300" cy="291" rx="64" ry="13" fill="#ffe7b0"/>
    <ellipse cx="300" cy="291" rx="64" ry="13" fill="none" stroke="#b87a4b" stroke-width="2" opacity=".55"/>
    <ellipse cx="300" cy="293" rx="40" ry="7" fill="#fff6dc" opacity=".9"/>
    <circle cx="300" cy="304" r="17" fill="#fff4d6"/>
    <circle cx="300" cy="304" r="34" fill="url(#hcLamp)" opacity=".85"/>
  </g>
  <!-- 桌后的木椅：端正却歪了一丝 -->
  <g transform="rotate(-2 398 900)">
    <rect x="340" y="800" width="19" height="170" rx="5" fill="url(#hcChairWood)"/>
    <rect x="438" y="800" width="19" height="170" rx="5" fill="url(#hcChairWood)"/>
    <path d="M334 838 C342 796 456 796 464 838 L464 854 C444 832 354 832 334 854 Z" fill="url(#hcChairWood)" stroke="#201518" stroke-width="1.4"/>
    <rect x="354" y="862" width="88" height="12" rx="5" fill="url(#hcChairWood)"/>
    <rect x="354" y="890" width="88" height="12" rx="5" fill="url(#hcChairWood)"/>
    <rect x="354" y="918" width="88" height="12" rx="5" fill="url(#hcChairWood)"/>
    <g fill="none" stroke="#ffd8a4" stroke-width="1.6" opacity=".42" stroke-linecap="round">
      <path d="M343 804 V940"/><path d="M338 836 C348 806 372 800 394 798"/>
    </g>
  </g>
  <!-- 饭桌 -->
  <g>
    <path d="M120 998 L137 998 L137 1120 L120 1120 Z" fill="#1e1517"/>
    <path d="M462 998 L479 998 L479 1120 L462 1120 Z" fill="#1f171a"/>
    <path d="M48 1062 L532 1060 L520 1090 L60 1092 Z" fill="#241718"/>
    <path d="M76 1086 L104 1086 L98 1236 L80 1236 Z" fill="url(#hcLeg)" stroke="#170f12" stroke-width="1.4"/>
    <path d="M478 1086 L506 1086 L502 1236 L484 1236 Z" fill="url(#hcLeg)" stroke="#170f12" stroke-width="1.4"/>
    <path d="M82 1090 L86 1232" stroke="#ffc687" stroke-width="1.4" opacity=".3"/>
    <path d="M110 956 Q300 948 484 956 L540 1054 Q546 1066 532 1066 L36 1066 Q24 1066 30 1054 Z" fill="url(#hcTableTop)" stroke="#170f12" stroke-width="2"/>
    <path d="M110 956 Q300 948 484 956" fill="none" stroke="#ffd49a" stroke-width="2.4" opacity=".42"/>
    <path d="M36 1065 L532 1065" stroke="#0c0b10" stroke-width="3" opacity=".55"/>
    <g fill="none" stroke="#1d1314" stroke-width="1.6" opacity=".34" stroke-linecap="round">
      <path d="M82 996 C180 986 320 990 520 998"/>
      <path d="M66 1026 C190 1014 360 1022 504 1032"/>
      <path d="M78 1046 C160 1038 250 1044 330 1046"/>
    </g>
    <ellipse cx="225" cy="994" rx="185" ry="22" fill="#ffd08a" opacity=".22" filter="url(#blurSmall)"/>
    <!-- 碗与筷 -->
    <g>
      <ellipse cx="184" cy="1000" rx="50" ry="10" fill="#120c0d" opacity=".5"/>
      <path d="M118 986 C124 1008 148 1020 178 1020 C208 1020 228 1008 234 986 Z" fill="#cdbca6" stroke="#6b5c54" stroke-width="1.4"/>
      <ellipse cx="176" cy="986" rx="58" ry="13" fill="#eadcc6"/>
      <ellipse cx="176" cy="987" rx="48" ry="10" fill="#6b4832"/>
      <ellipse cx="158" cy="984" rx="22" ry="3.6" fill="#c19162" opacity=".5"/>
      <path d="M130 1002 C142 1012 158 1017 176 1018" fill="none" stroke="#fff0d8" stroke-width="2" opacity=".42" stroke-linecap="round"/>
      <path d="M198 968 L262 950" stroke="#d2ab78" stroke-width="4" stroke-linecap="round"/>
      <path d="M202 976 L264 958" stroke="#b58c5e" stroke-width="3.6" stroke-linecap="round"/>
    </g>
    <g>
      <ellipse cx="274" cy="1020" rx="34" ry="7" fill="#120c0d" opacity=".45"/>
      <path d="M236 1004 C242 1018 256 1027 272 1027 C288 1027 302 1018 308 1004 Z" fill="#c4b39c" stroke="#6b5c54" stroke-width="1.2"/>
      <ellipse cx="272" cy="1004" rx="36" ry="9" fill="#e4d6bf"/>
      <ellipse cx="272" cy="1005" rx="29" ry="6.5" fill="#563829"/>
    </g>
    <!-- 凉了的信 / 缴费单 -->
    <g transform="rotate(-5 360 1012)">
      <ellipse cx="372" cy="1032" rx="50" ry="5" fill="#120c0d" opacity=".35"/>
      <rect x="314" y="998" width="94" height="30" rx="2" fill="#e3d2b4" stroke="#8a7560" stroke-width="1.2" opacity=".95"/>
      <path d="M314 998 L361 1016 L408 998" fill="none" stroke="#9a8770" stroke-width="1.6" opacity=".8"/>
      <rect x="324" y="1018" width="30" height="3" fill="#9a8770" opacity=".5"/>
      <path d="M370 1019 H396" stroke="#9a8770" stroke-width="2" opacity=".4"/>
    </g>
    <!-- 青瓷瓶里垂落的木槿 -->
    <g>
      <ellipse cx="452" cy="992" rx="30" ry="7" fill="#120c0d" opacity=".5"/>
      <path d="M446 922 C458 906 470 896 486 892" fill="none" stroke="#4f7050" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M446 922 C440 906 430 902 420 900" fill="none" stroke="#4f7050" stroke-width="2.6" stroke-linecap="round"/>
      ${leaf(470, 910, 0.24, -132, 0.95)}${leaf(430, 902, 0.2, 160, 0.9)}${leaf(464, 926, 0.18, -40, 0.85)}
      ${hibiscus(488, 890, 0.46, 34, 'hibPale', 0.95)}
      ${petal(421, 894, 0.42, 40, 0.85, '#f0c4c4')}
      <path d="M432 922 C420 940 418 962 432 978 C440 986 452 986 460 978 C474 962 472 940 458 922 Z" fill="url(#hcVase)" stroke="#1c3b40" stroke-width="1.6"/>
      <ellipse cx="445" cy="922" rx="13" ry="4" fill="#1e464c"/>
      <ellipse cx="445" cy="922" rx="13" ry="4" fill="none" stroke="#cfe6da" stroke-width="1.2" opacity=".6"/>
      <path d="M436 934 C430 948 432 962 440 972" fill="none" stroke="#e3f4ea" stroke-width="2.4" opacity=".4" stroke-linecap="round"/>
      <path d="M462 930 C470 944 470 956 466 966" fill="none" stroke="#9fd0e6" stroke-width="2" opacity=".38" stroke-linecap="round"/>
    </g>
    <!-- 碰倒的茶杯与一小滩凉茶 -->
    <g>
      <ellipse cx="494" cy="1016" rx="32" ry="8" fill="#33201a" opacity=".55" filter="url(#blurSmall)"/>
      <g transform="rotate(64 510 998)">
        <path d="M490 984 L526 984 L522 1012 L494 1012 Z" fill="#d8c8b2" stroke="#7a6a5c" stroke-width="1.2"/>
        <ellipse cx="490" cy="998" rx="6" ry="14" fill="#8d7a68"/>
      </g>
    </g>
    ${petal(506, 1038, 0.5, 24, 0.8, '#eaaab0')}${petal(398, 1048, 0.42, -32, 0.62, '#d99aa2')}
  </g>
  <!-- 前景：翻倒的木椅，冷光勾出边缘 -->
  <ellipse cx="596" cy="1222" rx="150" ry="32" fill="#03070c" opacity=".5" filter="url(#blurMid)"/>
  <g transform="translate(650 1192) rotate(-80) scale(1.03)">
    <g fill="#152230" stroke="#070c12" stroke-width="2">
      <rect x="-60" y="-156" width="17" height="164" rx="5"/>
      <rect x="43" y="-156" width="17" height="164" rx="5"/>
      <path d="M-68 -156 Q0 -172 68 -156 L68 -134 Q0 -148 -68 -134 Z"/>
      <rect x="-45" y="-116" width="90" height="12" rx="4"/>
      <rect x="-45" y="-84" width="90" height="12" rx="4"/>
      <rect x="-45" y="-52" width="90" height="12" rx="4"/>
      <rect x="-66" y="-8" width="132" height="20" rx="5"/>
      <path d="M-62 12 L-46 12 L-44 92 L-58 92 Z"/>
      <path d="M44 12 L60 12 L58 92 L44 92 Z"/>
      <rect x="-60" y="46" width="118" height="8" rx="3"/>
    </g>
    <g fill="none" stroke="#a6cdeb" stroke-width="2.2" opacity=".55" stroke-linecap="round">
      <path d="M-56 -150 L-53 -12"/><path d="M44 -150 L44 -10"/>
      <path d="M-62 -154 Q0 -168 64 -154"/>
      <path d="M-58 14 L-46 14 M-56 90 L-46 90"/>
    </g>
    <path d="M-60 8 L60 8" stroke="#ffcf96" stroke-width="1.8" opacity=".28" fill="none"/>
  </g>
  <!-- 光尘、冷尘与收束的暗角 -->
  ${dust}${coldMotes}
  ${petal(318, 1090, 0.46, 36, 0.42, '#e6a6ac')}
  <rect width="720" height="1280" fill="url(#hcVig)"/>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 14. 灰白天台（无人物） ───────────────────────────

function bgRooftop() {
  const defs = `
  <linearGradient id="rtSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#aebfc2"/><stop offset=".3" stop-color="#c9d4d2"/><stop offset=".58" stop-color="#e2e6de"/>
    <stop offset=".82" stop-color="#ecede3"/><stop offset="1" stop-color="#d5dcd6"/>
  </linearGradient>
  <radialGradient id="rtGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fffaf0" stop-opacity=".85"/><stop offset=".4" stop-color="#fbf3e0" stop-opacity=".4"/><stop offset="1" stop-color="#f4efe2" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="rtHaze" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#eef0e8" stop-opacity=".05"/><stop offset=".55" stop-color="#e6eae2" stop-opacity=".42"/><stop offset="1" stop-color="#dbe2dc" stop-opacity=".1"/>
  </linearGradient>
  <linearGradient id="rtParapet" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#c6cfc9"/><stop offset=".35" stop-color="#a6b4b3"/><stop offset="1" stop-color="#7c8f94"/>
  </linearGradient>
  <linearGradient id="rtFloor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b7c2be"/><stop offset=".3" stop-color="#a2b0b0"/><stop offset=".7" stop-color="#87989d"/><stop offset="1" stop-color="#6c7f87"/>
  </linearGradient>
  <linearGradient id="rtRail" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8b9ea4"/><stop offset=".45" stop-color="#53666f"/><stop offset="1" stop-color="#34454f"/>
  </linearGradient>
  <linearGradient id="rtTank" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#c2d0d0"/><stop offset=".35" stop-color="#93a8ab"/><stop offset=".75" stop-color="#6b8089"/><stop offset="1" stop-color="#566a75"/>
  </linearGradient>
  <linearGradient id="rtCloth" x1="1" y1="0" x2="0" y2=".4">
    <stop offset="0" stop-color="#f6f2e6"/><stop offset=".45" stop-color="#e6e8dd"/><stop offset="1" stop-color="#bfcfd2"/>
  </linearGradient>
  <linearGradient id="rtCloth2" x1="1" y1="0" x2="0" y2=".6">
    <stop offset="0" stop-color="#eef0e4"/><stop offset="1" stop-color="#b4c6cb"/>
  </linearGradient>
  <radialGradient id="rtVig" cx=".5" cy=".42" r=".8">
    <stop offset="0" stop-color="#25343c" stop-opacity="0"/><stop offset=".66" stop-color="#25343c" stop-opacity="0"/><stop offset="1" stop-color="#25343c" stop-opacity=".34"/>
  </radialGradient>`;
  const rand = rng(9091);
  const specks = Array.from({ length: 46 }, () => {
    const x = rand() * 720;
    const y = 892 + rand() * 380;
    const light = rand() > 0.5;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.7 + rand() * 1.7).toFixed(1)}" fill="${light ? '#dbe3dc' : '#566a73'}" opacity="${(0.14 + rand() * 0.24).toFixed(2)}"/>`;
  }).join('');
  const balusters = Array.from({ length: 46 }, (_, i) => {
    const x = 8 + i * 15.6;
    return `<line x1="${x.toFixed(1)}" y1="690" x2="${x.toFixed(1)}" y2="822"/>`;
  }).join('');
  const railShadows = Array.from({ length: 9 }, (_, i) => {
    const x = 22 + i * 84;
    return `<line x1="${x}" y1="884" x2="${(x - 30).toFixed(1)}" y2="${(986 + (i % 3) * 14)}"/>`;
  }).join('');
  const petals = [
    [640, 96, 0.78, 24, 0.82, '#f3cfd0'], [560, 140, 0.55, -30, 0.72, '#f7e3da'], [690, 214, 0.64, 72, 0.7, '#eab2bb'],
    [446, 170, 0.5, 128, 0.62, '#f6dfd9'], [526, 258, 0.86, -64, 0.8, '#f0c0c4'], [610, 318, 0.46, 40, 0.66, '#f8ebe2'],
    [396, 330, 0.62, -18, 0.7, '#edb6bf'], [684, 404, 0.72, 104, 0.74, '#f3cdd0'], [516, 420, 0.5, -86, 0.6, '#f9ece3'],
    [430, 478, 0.4, 58, 0.55, '#eab0b9'], [596, 510, 0.56, 150, 0.66, '#f4d3d2'], [330, 556, 0.44, -42, 0.56, '#f6e0d8'],
    [682, 594, 0.5, 22, 0.62, '#e9aeb8'], [250, 470, 0.36, 90, 0.46, '#f0c6c6'], [120, 360, 0.4, -22, 0.46, '#f4d7d0'],
    [302, 644, 0.42, 118, 0.6, '#f1c2c6'], [180, 630, 0.34, 30, 0.5, '#f7e4db'], [72, 540, 0.44, -72, 0.46, '#ecb8bf'],
    [396, 760, 0.5, 66, 0.62, '#f2c8cb'], [284, 860, 0.4, -28, 0.55, '#f5dcd5'], [660, 936, 0.6, 38, 0.66, '#edbcc2'],
    [500, 1012, 0.44, -62, 0.6, '#f0c4c6'], [344, 1090, 0.36, 102, 0.5, '#f6ddd6'], [614, 1116, 0.5, -18, 0.55, '#eab6be'],
    [230, 1196, 0.42, 44, 0.5, '#f3d0ce'], [470, 1222, 0.34, -84, 0.42, '#f6e2da'], [84, 980, 0.36, 128, 0.42, '#edbcc3'],
  ].map(([x, y, s, rot, op, fill]) => petal(x, y, s, rot, op, fill)).join('');
  const leaves = [
    [676, 268, 0.16, 148, 0.66], [474, 300, 0.13, 214, 0.56], [370, 592, 0.14, 172, 0.58],
    [560, 604, 0.12, 88, 0.52], [226, 742, 0.12, 138, 0.5], [664, 820, 0.15, 204, 0.6],
  ].map(([x, y, s, rot, op]) => leaf(x, y, s, rot, op)).join('');
  const body = `
  <rect width="720" height="1280" fill="#cad5d2"/>
  <!-- 灰白天空 -->
  <rect width="720" height="860" fill="url(#rtSky)"/>
  <circle cx="470" cy="380" r="280" fill="url(#rtGlow)"/>
  ${cloud(140, 210, 2.1, '#a8b9bd', 0.4)}
  ${cloud(560, 372, 1.8, '#aebfc1', 0.34)}
  ${cloud(110, 140, 2.2, '#f3f4ed', 0.66)}
  ${cloud(600, 128, 1.9, '#e9eeea', 0.58)}
  ${cloud(520, 300, 1.9, '#fbfbf4', 0.52)}
  ${cloud(180, 392, 1.8, '#e4ebe7', 0.56)}
  ${cloud(380, 506, 2.4, '#f4f5ee', 0.46)}
  ${cloud(660, 512, 1.5, '#d9e2e0', 0.52)}
  ${cloud(56, 594, 1.4, '#c6d3d3', 0.5)}
  <!-- 几只远处的鸟 -->
  <g fill="none" stroke="#647981" stroke-width="1.9" stroke-linecap="round" opacity=".62">
    <path d="M414 296 q6 -7 13 0 q7 -7 13 0"/><path d="M468 266 q5 -6 10 0 q5 -6 10 0"/><path d="M380 344 q4 -5 9 0 q5 -5 9 0"/>
    <path d="M250 236 q4 -4 8 0 q4 -4 8 0" opacity=".7"/>
  </g>
  <!-- 远景城市：由浅入深的四层 -->
  <g fill="#b3c2c3" opacity=".92">
    <rect x="0" y="660" width="48" height="170"/><rect x="52" y="636" width="34" height="194"/><rect x="98" y="668" width="52" height="162"/>
    <rect x="150" y="596" width="40" height="234"/><rect x="194" y="648" width="28" height="182"/><rect x="236" y="678" width="58" height="152"/>
    <rect x="302" y="622" width="38" height="208"/><rect x="318" y="574" width="7" height="48"/><rect x="331" y="600" width="5" height="26"/>
    <rect x="346" y="664" width="54" height="166"/><rect x="408" y="630" width="34" height="200"/><rect x="448" y="600" width="46" height="230"/>
    <rect x="498" y="670" width="62" height="160"/><rect x="566" y="642" width="36" height="188"/><rect x="616" y="612" width="44" height="218"/>
    <rect x="664" y="656" width="56" height="174"/>
    <path d="M150 596 L170 578 L190 596 Z"/><path d="M616 612 L638 592 L660 612 Z"/>
  </g>
  <g fill="#8ea3a7" opacity=".92">
    <rect x="0" y="720" width="70" height="120"/><rect x="76" y="700" width="42" height="140"/><rect x="142" y="742" width="66" height="98"/>
    <rect x="224" y="712" width="40" height="128"/><rect x="270" y="734" width="62" height="106"/><rect x="358" y="690" width="34" height="150"/>
    <rect x="398" y="724" width="66" height="116"/><rect x="480" y="704" width="44" height="136"/><rect x="540" y="736" width="60" height="104"/>
    <rect x="626" y="700" width="46" height="140"/><rect x="676" y="730" width="44" height="110"/>
    <rect x="366" y="670" width="4" height="20"/><rect x="376" y="678" width="20" height="3"/>
  </g>
  <g fill="#657c84" opacity=".92">
    <rect x="0" y="786" width="106" height="110"/><path d="M0 786 L30 770 L60 786 Z"/><path d="M12 770 V754" stroke="#657c84" stroke-width="3"/>
    <rect x="130" y="802" width="52" height="100"/><rect x="186" y="822" width="34" height="80"/>
    <rect x="520" y="800" width="58" height="100"/><rect x="584" y="776" width="30" height="124"/>
    <rect x="668" y="800" width="52" height="100"/><rect x="700" y="784" width="20" height="14"/>
  </g>
  <!-- 远处楼上的零星窗与空调外机 -->
  <g fill="#eef1e7" opacity=".42">
    <rect x="88" y="716" width="8" height="10"/><rect x="96" y="736" width="8" height="10"/><rect x="158" y="760" width="10" height="10"/><rect x="176" y="760" width="10" height="10"/><rect x="158" y="782" width="10" height="10"/>
    <rect x="236" y="730" width="9" height="10"/><rect x="250" y="730" width="9" height="10"/><rect x="236" y="750" width="9" height="10"/><rect x="286" y="752" width="10" height="9"/><rect x="304" y="752" width="10" height="9"/>
    <rect x="416" y="744" width="9" height="10"/><rect x="430" y="744" width="9" height="10"/><rect x="416" y="766" width="9" height="10"/><rect x="492" y="722" width="9" height="10"/><rect x="506" y="722" width="9" height="10"/>
    <rect x="638" y="718" width="9" height="10"/><rect x="652" y="718" width="9" height="10"/><rect x="638" y="738" width="9" height="10"/><rect x="556" y="758" width="9" height="10"/><rect x="572" y="758" width="9" height="10"/>
  </g>
  <g fill="#4e636d" opacity=".42">
    <rect x="22" y="812" width="10" height="12"/><rect x="46" y="812" width="10" height="12"/><rect x="22" y="836" width="10" height="12"/><rect x="146" y="820" width="10" height="11"/><rect x="160" y="842" width="10" height="11"/><rect x="534" y="822" width="10" height="11"/><rect x="554" y="822" width="10" height="11"/><rect x="682" y="822" width="10" height="11"/><rect x="700" y="842" width="10" height="11"/>
  </g>
  <rect x="0" y="560" width="720" height="330" fill="url(#rtHaze)"/>
  <!-- 屋顶的旧水箱（远景道具，无人物） -->
  <g>
    <g stroke="#5f747d" stroke-width="5" opacity=".85"><path d="M620 642 L608 822"/><path d="M668 642 L684 822"/><path d="M612 760 L678 760 M620 690 L678 690"/></g>
    <rect x="600" y="566" width="90" height="84" rx="10" fill="url(#rtTank)" stroke="#536872" stroke-width="1.6"/>
    <ellipse cx="645" cy="568" rx="44" ry="12" fill="#cfdcd9" stroke="#5a707a" stroke-width="1.4"/>
    <path d="M600 594 Q645 608 690 594 M600 622 Q645 636 690 622" fill="none" stroke="#4d626d" stroke-width="2.4" opacity=".6"/>
    <path d="M612 572 L612 644" stroke="#f0f4ec" stroke-width="2.4" opacity=".4"/>
    <path d="M645 556 V534" stroke="#5b707a" stroke-width="3"/><rect x="631" y="518" width="28" height="18" rx="3" fill="#748993"/>
  </g>
  <!-- 屋顶女儿墙 -->
  <rect x="0" y="822" width="720" height="62" fill="url(#rtParapet)"/>
  <rect x="0" y="822" width="720" height="13" fill="#dde1d8"/>
  <path d="M0 835 H720" stroke="#7f9398" stroke-width="2" opacity=".65"/>
  <path d="M0 884 H720" stroke="#5b7078" stroke-width="3" opacity=".5"/>
  <g stroke="#7a8f95" stroke-width="1.6" opacity=".36"><path d="M62 836 V884"/><path d="M150 836 V884"/><path d="M238 836 V884"/><path d="M326 836 V884"/><path d="M414 836 V884"/><path d="M502 836 V884"/><path d="M590 836 V884"/><path d="M678 836 V884"/></g>
  <g fill="#6b818a" opacity=".22"><ellipse cx="96" cy="866" rx="34" ry="9"/><ellipse cx="388" cy="856" rx="24" ry="6"/><ellipse cx="642" cy="870" rx="40" ry="10"/></g>
  <!-- 天台地面 -->
  <rect x="0" y="884" width="720" height="396" fill="url(#rtFloor)"/>
  <g stroke="#4e646d" stroke-width="2.2" opacity=".42">
    <path d="M0 942 H720"/><path d="M0 1022 H720"/><path d="M0 1122 H720"/><path d="M0 1242 H720"/>
    <path d="M210 884 L0 1280"/><path d="M272 884 L150 1280"/><path d="M360 884 V1280"/><path d="M444 884 L560 1280"/><path d="M510 884 L720 1280"/><path d="M160 884 L-110 1280"/>
  </g>
  <g fill="none" stroke="#dce4de" stroke-width="1.3" opacity=".3">
    <path d="M0 944 H720"/><path d="M0 1024 H720"/><path d="M0 1124 H720"/><path d="M0 1244 H720"/>
  </g>
  <!-- 积水、潮斑与裂纹 -->
  <g filter="url(#blurMid)" opacity=".5"><ellipse cx="270" cy="1060" rx="150" ry="34" fill="#70868d"/><ellipse cx="610" cy="1000" rx="120" ry="26" fill="#758b92"/></g>
  <ellipse cx="164" cy="1120" rx="132" ry="20" fill="#e4ebe6" opacity=".5"/>
  <ellipse cx="164" cy="1120" rx="132" ry="20" fill="none" stroke="#5f7680" stroke-width="1.6" opacity=".4"/>
  <ellipse cx="164" cy="1120" rx="70" ry="9" fill="#f6f8f2" opacity=".4"/>
  <ellipse cx="478" cy="1212" rx="170" ry="26" fill="#dde6e4" opacity=".46"/>
  <ellipse cx="478" cy="1212" rx="170" ry="26" fill="none" stroke="#5c737d" stroke-width="1.8" opacity=".4"/>
  <g fill="none" stroke="#f4f7f1" stroke-width="1.6" opacity=".55">
    <ellipse cx="150" cy="1120" rx="70" ry="8"/><ellipse cx="150" cy="1120" rx="36" ry="4"/><ellipse cx="492" cy="1210" rx="92" ry="10"/><ellipse cx="492" cy="1210" rx="48" ry="5"/>
  </g>
  <g fill="#6c838a" opacity=".3"><rect x="158" y="1125" width="4" height="15"/><rect x="172" y="1124" width="4" height="17"/><rect x="320" y="1200" width="4" height="18"/><rect x="336" y="1200" width="4" height="18"/></g>
  <g fill="none" stroke="#445962" stroke-width="1.6" opacity=".38" stroke-linecap="round">
    <path d="M54 1006 L96 1028 L112 1060 L164 1078 L180 1104"/>
    <path d="M560 1040 L590 1056 L600 1090 L636 1100"/>
    <path d="M300 942 L330 966 L356 970"/>
    <path d="M430 1122 L460 1140 L470 1168"/>
  </g>
  ${specks}
  <!-- 铁栏杆的影子 -->
  <g stroke="#3f555f" stroke-width="3" opacity=".11" stroke-linecap="round">${railShadows}</g>
  <!-- 栏杆 -->
  <g stroke="#556a74" stroke-width="3" opacity=".92">${balusters}</g>
  <g fill="#3f525d" stroke="#2c3c46" stroke-width="1.4">
    <rect x="16" y="672" width="11" height="152" rx="2"/><rect x="102" y="672" width="11" height="152" rx="2"/><rect x="188" y="672" width="11" height="152" rx="2"/><rect x="274" y="672" width="11" height="152" rx="2"/><rect x="360" y="672" width="11" height="152" rx="2"/><rect x="446" y="672" width="11" height="152" rx="2"/><rect x="532" y="672" width="11" height="152" rx="2"/><rect x="618" y="672" width="11" height="152" rx="2"/><rect x="702" y="672" width="11" height="152" rx="2"/>
  </g>
  <g fill="none" stroke="#b6c8cc" stroke-width="1.4" opacity=".5"><path d="M17.5 676 V820"/><path d="M103.5 676 V820"/><path d="M189.5 676 V820"/><path d="M275.5 676 V820"/><path d="M361.5 676 V820"/><path d="M447.5 676 V820"/><path d="M533.5 676 V820"/><path d="M619.5 676 V820"/><path d="M703.5 676 V820"/></g>
  <rect x="0" y="752" width="720" height="6" fill="#4f636d"/>
  <rect x="0" y="806" width="720" height="9" fill="#475b65"/>
  <rect x="0" y="671" width="720" height="16" rx="5" fill="url(#rtRail)"/>
  <rect x="0" y="671" width="720" height="3.2" rx="1.6" fill="#eef2ec" opacity=".6"/>
  <rect x="0" y="684" width="720" height="2" fill="#1f2f39" opacity=".55"/>
  <!-- 栏杆锈迹 -->
  <g fill="#7d6a5b" opacity=".36"><ellipse cx="110" cy="778" rx="5" ry="8"/><ellipse cx="458" cy="712" rx="8" ry="4"/><ellipse cx="622" cy="800" rx="6" ry="5"/><ellipse cx="280" cy="680" rx="10" ry="4"/></g>
  <!-- 风：系在栏杆上的衣角与布条，被吹向左侧 -->
  <g>
    <path d="M560 692 C520 660 478 674 434 654 C400 638 366 654 322 684 C356 682 374 698 406 702 C452 708 492 688 534 704 C546 708 552 702 560 704 Z" fill="url(#rtCloth)" stroke="#8ea2a6" stroke-width="1.1"/>
    <path d="M560 700 C532 714 502 736 466 738 C436 740 412 758 386 784 C416 780 442 776 470 764 C504 750 536 724 562 712 Z" fill="url(#rtCloth2)" opacity=".94" stroke="#8ea2a6" stroke-width="1"/>
    <path d="M556 688 C540 668 520 678 500 676 C476 674 458 658 438 664" fill="none" stroke="#9aafb2" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>
    <path d="M548 698 C520 706 498 720 470 724 C446 728 428 738 412 752" fill="none" stroke="#94a9ad" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>
    <path d="M548 694 C534 684 520 694 506 690" fill="none" stroke="#ffffff" stroke-width="1.4" opacity=".5" stroke-linecap="round"/>
    <g fill="#d6a9ad" opacity=".72"><ellipse cx="478" cy="676" rx="9" ry="5" transform="rotate(-18 478 676)"/><ellipse cx="462" cy="684" rx="8" ry="4.4" transform="rotate(26 462 684)"/><ellipse cx="488" cy="686" rx="8" ry="4.4" transform="rotate(42 488 686)"/><circle cx="476" cy="684" r="2.6" fill="#b77f86"/></g>
    <ellipse cx="561" cy="697" rx="9" ry="12" fill="#eef0e5" stroke="#7f959b" stroke-width="1.4"/>
    <path d="M553 690 Q561 698 570 692 M552 702 Q561 698 570 704" fill="none" stroke="#9bb0b3" stroke-width="1.3" opacity=".7"/>
  </g>
  <!-- 风线 -->
  <g fill="none" stroke="#ffffff" stroke-linecap="round" opacity=".32">
    <path d="M720 232 C612 204 532 250 430 224 C372 210 332 216 288 240" stroke-width="2.2"/>
    <path d="M700 418 C604 398 524 430 432 408" stroke-width="1.8"/>
    <path d="M690 524 C606 520 546 500 484 522" stroke-width="1.6"/>
    <path d="M720 548 C644 560 566 544 504 560" stroke-width="1.4" opacity=".7"/>
    <path d="M420 706 C398 690 372 700 350 722 C374 718 392 720 410 728" stroke-width="1.8"/>
    <path d="M300 750 q-26 -8 -46 6 q-14 10 -34 10" stroke-width="1.4" opacity=".8"/>
  </g>
  <!-- 飘落的花瓣与叶 -->
  ${leaves}${petals}
  <!-- 水泥地上的一朵木槿 -->
  <ellipse cx="150" cy="1108" rx="52" ry="12" fill="#33464f" opacity=".3" filter="url(#blurSmall)"/>
  ${hibiscus(140, 1094, 0.66, -22, 'hibPale', 0.96)}
  ${petal(206, 1112, 0.56, 46, 0.8, '#edbcc2')}${petal(92, 1124, 0.44, -58, 0.7, '#f5dbd4')}
  <rect width="720" height="1280" fill="url(#rtVig)"/>
  `;
  return wrap(body, defs);
}

// ─────────────────────────── 14 个 canonical ID 映射 ───────────────────────────

const BACKGROUND_BUILDERS = {
  title: bgTitle,
  home_dusk: bgHomeDusk,
  home_night: bgHomeNight,
  school_gate: bgSchoolGate,
  workshop: bgWorkshop,
  rain_room: bgRainRoom,
  riverside: bgRiverside,
  home_confront: bgHomeConfront,
  alley_night: bgAlleyNight,
  facility_corridor: bgFacilityCorridor,
  facility_room: bgFacilityRoom,
  return_home: bgReturnHome,
  street_rain: bgStationRain,
  rooftop: bgRooftop,
};

export const BACKGROUND_IDS = Object.freeze(Object.keys(BACKGROUND_BUILDERS));

/**
 * 按 canonical id 生成 720×1280 的背景 SVG。
 * 注意：rooftop_sky / station_rain 不再作为独立 id 输出。
 */
export function buildBackgroundSvg(id) {
  if (!Object.prototype.hasOwnProperty.call(BACKGROUND_BUILDERS, id)) {
    throw new Error(`未知背景 id: ${id}（可用: ${BACKGROUND_IDS.join(', ')}）`);
  }
  return BACKGROUND_BUILDERS[id]();
}

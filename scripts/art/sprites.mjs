/**
 * 《木槿与砚》本地立绘美术生成器
 * ------------------------------------------------------------
 * 纯 SVG 手工程序绘制：透明背景、600×900（2:3）画幅。
 * 6 套基础造型 + 11 张关键表情 / 终局差分（共 17 张），
 * 由 scripts/generate-local-assets.mjs 转成透明 WebP。
 *
 * 说明：这是在无法调用外部生图服务时采用的原创本地占位美术，
 * 所有角色外观锚点均固定在代码中；未来可用 generate-assets.mjs
 * 生成同名文件无缝替换。
 */

const DEFAULT_EXPRESSION = {
  fangjin_teen: 'gentle',
  fangjin_work: 'tired',
  fangjin_patient: 'pain',
  fangjin_return: 'relieved',
  fangyan_child: 'dependent',
  fangyan_school: 'neutral',
  fangyan_injured: 'fear',
  fangyan_leaving: 'resolute',
};

// 眼神、眉毛、嘴型、红晕与泪水组合
const EXPRESSIONS = {
  gentle: { eye: 'soft', clip: 'open', brow: 'gentle', mouth: 'smile_soft', flush: 0.26, highlight: true },
  protective: { eye: 'firm', clip: 'glare', brow: 'firm', mouth: 'firm', flush: 0.12, highlight: true },
  tired: { eye: 'half', clip: 'half', brow: 'gentle', mouth: 'line_soft', flush: 0.1, highlight: true, shadow: 0.6 },
  surprised: { eye: 'wide', clip: 'wide', brow: 'surprised', mouth: 'parted', flush: 0.3, highlight: true, irisScale: 0.8 },
  pain: { eye: 'closed_pain', brow: 'sad', mouth: 'firm_grit', flush: 0.18, highlight: false, browLift: 2 },
  feigned: { eye: 'glare', clip: 'glare', brow: 'firm', mouth: 'cold', flush: 0.03, highlight: false, irisScale: 0.88, shadow: 0.95, eyeShift: 3 },
  relieved: { eye: 'soft', clip: 'open', brow: 'gentle', mouth: 'smile_relieved', flush: 0.3, highlight: true, shadow: 0.55, shimmer: true },
  broken: { eye: 'watery', clip: 'open', brow: 'sad', mouth: 'tremble', flush: 0.42, highlight: true, tears: 'heavy', shadow: 0.85, browLift: 1 },
  empty: { eye: 'half', clip: 'half', brow: 'flat', mouth: 'parted_small', flush: 0.02, highlight: false, irisScale: 0.8, shadow: 1, deadEye: true },
  dependent: { eye: 'sparkle', clip: 'wide', brow: 'gentle', mouth: 'smile_wide', flush: 0.5, highlight: true, irisScale: 1.06, sparkle: true },
  cry: { eye: 'watery', clip: 'open', brow: 'sad', mouth: 'cry', flush: 0.78, highlight: true, tears: 'heavy', rim: true, shadow: 0.35, browLift: 2 },
  neutral: { eye: 'open', clip: 'open', brow: 'neutral', mouth: 'soft', flush: 0.13, highlight: true },
  confession: { eye: 'open', clip: 'open', brow: 'determined', mouth: 'smile_pressed', flush: 0.88, highlight: true, lookShift: 4.2, sparkle: true, rim: true },
  frightened: { eye: 'wide', clip: 'wide', brow: 'surprised', mouth: 'parted', flush: 0.02, highlight: true, irisScale: 0.72, sweat: true, shadow: 0.3, browLift: 2 },
  fear: { eye: 'watery', clip: 'open', brow: 'sad', mouth: 'wavy', flush: 0.05, highlight: true, irisScale: 0.84, shadow: 0.9, rim: true, sweat: true, browLift: 2 },
  angry: { eye: 'glare', clip: 'glare', brow: 'angry', mouth: 'shout', flush: 0.62, highlight: true, irisScale: 0.92, rim: true, shadow: 0.25, tears: 'small', tearShine: true },
  resolute: { eye: 'half', clip: 'half', brow: 'flat', mouth: 'firm', flush: 0.02, highlight: false, irisScale: 0.88, shadow: 0.5, eyeShift: 2 },
};

const LOOKS = {
  fangjin_teen: {
    actor: 'fangjin', look: 'teen', headScale: 1.0, eyeScale: 1.0, eyeY: 245,
    skin: ['#f4d8c3', '#e3b99f', '#c49379'],
    hair: ['#5a473e', '#241f23', '#141218'],
    iris: ['#c9915c', '#8c5c3e', '#3f2a25'],
    cloth: ['#9c725f', '#cf9a80', '#623f36'],
    cloth2: ['#dfd7c5', '#aaa394', '#787268'],
    cloth3: ['#3c5262', '#243443', '#14212c'],
  },
  fangjin_work: {
    actor: 'fangjin', look: 'work', headScale: 1.0, eyeScale: 1.0, eyeY: 245,
    skin: ['#efceb8', '#d8ae94', '#b78b73'],
    hair: ['#50403a', '#201c21', '#121116'],
    iris: ['#bd8658', '#83563d', '#3f2b27'],
    cloth: ['#56747c', '#344e57', '#1b2d35'],
    cloth2: ['#d6cec0', '#aba392', '#777063'],
    cloth3: ['#3c5561', '#263c47', '#152530'],
  },
  fangjin_patient: {
    actor: 'fangjin', look: 'patient', headScale: 1.0, eyeScale: 1.0, eyeY: 245,
    skin: ['#ecdbd5', '#d3b9b3', '#ac918f'],
    hair: ['#4b4241', '#201d22', '#111116'],
    iris: ['#9b8378', '#705a55', '#3a2e31'],
    cloth: ['#d2d9d3', '#aab9b6', '#748b8f'],
    cloth2: ['#dce2dc', '#b6c4c0', '#849a9c'],
    cloth3: ['#859b9d', '#5e767b', '#3d545b'],
  },
  fangjin_return: {
    actor: 'fangjin', look: 'return', headScale: 1.0, eyeScale: 1.0, eyeY: 245,
    skin: ['#eedbd2', '#d3b7b0', '#af9491'],
    hair: ['#4d4441', '#211e23', '#121116'],
    iris: ['#a88c79', '#7b6154', '#3e3030'],
    cloth: ['#697f84', '#43565c', '#27383e'],
    cloth2: ['#d8cfc0', '#b4aa98', '#837a6b'],
    cloth3: ['#465d66', '#2d424c', '#192b35'],
  },
  fangyan_child: {
    actor: 'fangyan', look: 'child', headScale: 1.06, eyeScale: 1.13, eyeY: 252,
    skin: ['#fae3d6', '#e9c2b2', '#c99d8f'],
    hair: ['#53637d', '#222838', '#0f1320'],
    iris: ['#ab8a77', '#725a51', '#36292f'],
    cloth: ['#e2d8c7', '#b9b5ac', '#8d9096'],
    cloth2: ['#8aa3b4', '#607d93', '#3d586d'],
    cloth3: ['#b6c6cf', '#8199a9', '#566f83'],
  },
  fangyan_school: {
    actor: 'fangyan', look: 'school', headScale: 1.0, eyeScale: 1.0, eyeY: 245,
    skin: ['#f6e0d6', '#debeb2', '#be9b95'],
    hair: ['#4e5f76', '#1c2433', '#0a0d17'],
    iris: ['#91aab2', '#57717d', '#283944'],
    cloth: ['#42616c', '#263f4b', '#122631'],
    cloth2: ['#e3dcd1', '#b6aea2', '#817c72'],
    cloth3: ['#51626d', '#303f4b', '#182631'],
  },
  fangyan_injured: {
    actor: 'fangyan', look: 'injured', headScale: 1.0, eyeScale: 1.0, eyeY: 245,
    skin: ['#eddfdd', '#d5bec1', '#af9aa1'],
    hair: ['#4c566c', '#1a2231', '#0a0d17'],
    iris: ['#8997a6', '#536071', '#29313d'],
    cloth: ['#c5cdca', '#9ca8a7', '#6e8083'],
    cloth2: ['#d8d6cf', '#b0adab', '#85858a'],
    cloth3: ['#7f9094', '#596c72', '#394c53'],
  },
  fangyan_leaving: {
    actor: 'fangyan', look: 'leaving', headScale: 1.0, eyeScale: 1.0, eyeY: 245,
    skin: ['#f0dfda', '#d4bfc0', '#b09b9f'],
    hair: ['#485367', '#18202e', '#080b14'],
    iris: ['#7e95a6', '#485e71', '#222f3b'],
    cloth: ['#435560', '#263741', '#101d26'],
    cloth2: ['#556675', '#32424f', '#192630'],
    cloth3: ['#d1b397', '#9c7f65', '#644f3e'],
  },
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function irisGradient(pal, dead = false) {
  const [light, mid, dark] = pal.iris;
  if (dead) {
    return `<radialGradient id="irisG" cx=".46" cy=".38" r=".65">
      <stop offset="0" stop-color="#8f8a86"/><stop offset=".55" stop-color="#5b5659"/><stop offset="1" stop-color="#2c282e"/>
    </radialGradient>`;
  }
  return `<radialGradient id="irisG" cx=".43" cy=".34" r=".68">
    <stop offset="0" stop-color="${light}"/><stop offset=".52" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/>
  </radialGradient>`;
}

function sharedDefs(pal) {
  const [skinHi, skinMid, skinLo] = pal.skin;
  const [hi, main, dark] = pal.hair;
  return `
  <defs>
    <!-- 不再绘制任何背景光晕：透明立绘直接叠在场景上（旧 haloG 径向渐变在光栅化后会产生同心色带） -->
    <radialGradient id="faceG" cx=".42" cy=".33" r=".8">
      <stop offset="0" stop-color="${skinHi}"/><stop offset=".63" stop-color="${skinMid}"/><stop offset="1" stop-color="${skinLo}"/>
    </radialGradient>
    <linearGradient id="skinG" x1=".1" y1="0" x2=".95" y2="1">
      <stop offset="0" stop-color="${skinHi}"/><stop offset=".55" stop-color="${skinMid}"/><stop offset="1" stop-color="${skinLo}"/>
    </linearGradient>
    <linearGradient id="hairG" x1=".2" y1="0" x2=".85" y2="1">
      <stop offset="0" stop-color="${hi}"/><stop offset=".38" stop-color="${main}"/><stop offset="1" stop-color="${dark}"/>
    </linearGradient>
    <linearGradient id="hairSideG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${main}"/><stop offset="1" stop-color="${dark}"/>
    </linearGradient>
    <linearGradient id="clothG" x1=".15" y1="0" x2=".88" y2="1">
      <stop offset="0" stop-color="${pal.cloth[0]}"/><stop offset=".5" stop-color="${pal.cloth[1]}"/><stop offset="1" stop-color="${pal.cloth[2]}"/>
    </linearGradient>
    <linearGradient id="cloth2G" x1=".1" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="${pal.cloth2[0]}"/><stop offset=".55" stop-color="${pal.cloth2[1]}"/><stop offset="1" stop-color="${pal.cloth2[2]}"/>
    </linearGradient>
    <linearGradient id="cloth3G" x1=".1" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="${pal.cloth3[0]}"/><stop offset=".55" stop-color="${pal.cloth3[1]}"/><stop offset="1" stop-color="${pal.cloth3[2]}"/>
    </linearGradient>
    <linearGradient id="metalG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d6c2a5"/><stop offset=".5" stop-color="#9e8569"/><stop offset="1" stop-color="#5b4a3d"/>
    </linearGradient>
    <radialGradient id="blushG" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ec8f88" stop-opacity=".62"/><stop offset=".6" stop-color="#e98f89" stop-opacity=".25"/><stop offset="1" stop-color="#e98f89" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tearG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8fbff" stop-opacity=".94"/><stop offset="1" stop-color="#a6ddec" stop-opacity=".38"/>
    </linearGradient>
    ${irisGradient(pal)}
    <clipPath id="clipOpen"><path d="M-21 0 C-21 -14 -10 -18 1 -17 C13 -17 21 -9 21 0 C21 11 12 17 0 17 C-11 17 -21 10 -21 0 Z"/></clipPath>
    <clipPath id="clipWide"><path d="M-23 0 C-23 -18 -11 -23 1 -22 C15 -21 23 -12 23 0 C23 13 13 19 0 19 C-13 19 -23 12 -23 0 Z"/></clipPath>
    <clipPath id="clipHalf"><path d="M-21 2 C-15 -7 -2 -9 10 -7 C17 -6 22 -2 22 2 C20 11 10 16 0 16 C-10 16 -19 10 -21 2 Z"/></clipPath>
    <clipPath id="clipGlare"><path d="M-22 1 C-12 -3 6 -5 22 -1 C21 10 11 16 0 16 C-11 16 -20 10 -22 1 Z"/></clipPath>
    <filter id="blur8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="blur3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>`;
}

// ─────────────────────────── 眼睛 ───────────────────────────

function eyeGroup({ cx, cy, scale, side, cfg, pal, isChild = false }) {
  const [light, mid, dark] = pal.iris;
  const eye = cfg.eye;
  if (eye === 'closed_pain') {
    return `<g transform="translate(${cx} ${cy}) scale(${scale})">
      <path d="M-20 3 Q0 -9 20 3" fill="none" stroke="#3a2930" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M${side * 21} 3 q${side * 4} -3 ${side * 7} -7" fill="none" stroke="#3a2930" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M-12 11 Q0 17 12 11" fill="none" stroke="#a77e78" stroke-width="1.4" opacity=".36" stroke-linecap="round"/>
    </g>`;
  }
  const clip = cfg.clip;
  const shift = cfg.lookShift ?? cfg.eyeShift ?? 0;
  const irisScale = cfg.irisScale ?? 1;
  const highlight = cfg.highlight;
  let lash;
  if (clip === 'wide') lash = 'M-23 -2 C-21 -19 -9 -24 2 -23 C15 -22 24 -13 24 -3';
  else if (clip === 'half') lash = 'M-22 2 C-14 -8 0 -11 12 -9 C18 -8 22 -4 23 0';
  else if (clip === 'glare') lash = 'M-23 1 C-11 -5 8 -7 23 -2';
  else lash = 'M-21 -1 C-20 -15 -9 -19 2 -18 C14 -18 22 -10 22 -2';
  const lashWidth = isChild ? 3.3 : 3.7;
  const highlightR = eye === 'sparkle' ? 3.4 : 2.7 + irisScale * 0.35;
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">
    <g clip-path="url(#clip${clip[0].toUpperCase()}${clip.slice(1)})">
      <rect x="-28" y="-28" width="56" height="58" fill="#fffaf3"/>
      <path d="M-27 -28 H27 V-10 Q0 -17 -27 -9 Z" fill="#b9a1a5" opacity=".2"/>
      <g transform="translate(${shift} 0.6) scale(${irisScale})">
        <ellipse cx="0" cy="0" rx="11" ry="14.8" fill="url(#irisG)" stroke="${dark}" stroke-opacity=".6" stroke-width="1"/>
        <ellipse cx="0" cy="-0.3" rx="4.5" ry="7" fill="#17141c"/>
        <path d="M-9 -5 A11 14 0 0 1 4 -13" fill="none" stroke="${light}" stroke-width="2" opacity="${cfg.deadEye ? 0.1 : 0.48}" stroke-linecap="round"/>
        ${highlight ? `<circle cx="-4.2" cy="-5.8" r="${highlightR}" fill="#ffffff" opacity="${eye === 'sparkle' ? 0.97 : 0.9}"/><circle cx="4.3" cy="5" r="${eye === 'sparkle' ? 1.8 : 1.3}" fill="${light}" opacity=".86"/>` : ''}
        ${cfg.sparkle || eye === 'sparkle' ? `<circle cx="4.8" cy="-9.2" r="1.5" fill="#ffffff" opacity=".86"/>` : ''}
        ${cfg.shimmer ? `<path d="M-9 9 Q0 16 10 8" fill="none" stroke="#fff" stroke-width="1.3" opacity=".55" stroke-linecap="round"/>` : ''}
      </g>
    </g>
    <path d="${lash}" fill="none" stroke="#2b2028" stroke-width="${lashWidth}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M${side < 0 ? -21 : 21} -2 q${side < 0 ? -5 : 5} -3 ${side < 0 ? -8 : 8} -6" fill="none" stroke="#2b2028" stroke-width="2.1" stroke-linecap="round" opacity=".85"/>
    <path d="M-13 15.4 Q0 19.4 14 15" fill="none" stroke="#8e6261" stroke-width="1.25" opacity="${cfg.rim ? 0.85 : 0.38}" stroke-linecap="round"/>
  </g>`;
}

// ─────────────────────────── 眉毛 ───────────────────────────

const BROWS = {
  gentle: ['M238 203 Q260 194 284 200', 'M316 200 Q340 194 362 203'],
  neutral: ['M237 202 Q261 195 285 201', 'M315 201 Q339 195 363 202'],
  firm: ['M234 195 Q259 199 287 213', 'M366 195 Q341 199 313 213'],
  angry: ['M231 192 Q258 197 288 218', 'M369 192 Q342 197 312 218'],
  determined: ['M236 198 Q260 199 286 207', 'M364 198 Q340 199 314 207'],
  surprised: ['M237 189 Q261 178 285 189', 'M315 189 Q339 178 363 189'],
  sad: ['M234 209 Q260 201 288 190', 'M366 209 Q340 201 312 190'],
  flat: ['M238 203 Q261 201 286 203', 'M314 203 Q339 201 362 203'],
};

function brows(cfg, isChild) {
  const paths = BROWS[cfg.brow] || BROWS.neutral;
  const lift = cfg.browLift || 0;
  const color = isChild ? '#3b3036' : '#2c232b';
  return `<g transform="translate(0 ${-lift})" fill="none" stroke="${color}" stroke-width="${isChild ? 4 : 4.6}" stroke-linecap="round" opacity=".92">
    <path d="${paths[0]}"/><path d="${paths[1]}"/>
  </g>`;
}

// ─────────────────────────── 嘴巴 ───────────────────────────

function mouth(cfg, isChild) {
  const stroke = '#824b4b';
  // 注意：笔画宽度在 base 之外单独给出，供个别表情覆盖（避免同一元素重复写 stroke-width 导致 SVG 解析失败）
  const sw = isChild ? 2.8 : 3;
  const base = `fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`;
  const baseNoWidth = `fill="none" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round"`;
  switch (cfg.mouth) {
    case 'smile_soft':
      return `<path d="M282 304 Q300 316 318 304" ${base}/>
        <path d="M294 320 Q300 322 306 320" fill="none" stroke="#c79288" stroke-width="1.5" opacity=".55" stroke-linecap="round"/>`;
    case 'smile_relieved':
      return `<path d="M279 302 Q300 323 321 302" ${base}/>
        <path d="M287 306 Q300 309 313 306" fill="none" stroke="#fff4e7" stroke-width="1.5" opacity=".34" stroke-linecap="round"/>
        <ellipse cx="300" cy="324" rx="7" ry="2.1" fill="#d59b93" opacity=".32"/>`;
    case 'smile_pressed':
      return `<path d="M282 303 Q300 314 318 303" ${base}/>
        <path d="M289 307 Q300 313 311 307" fill="none" stroke="#d09a91" stroke-width="1.2" opacity=".65" stroke-linecap="round"/>`;
    case 'smile_wide':
      return `<path d="M273 299 Q300 301 327 299 Q322 323 300 328 Q278 323 273 299 Z" fill="#74363d" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M280 304 Q300 308 320 304" fill="none" stroke="#fff2e7" stroke-width="3.4" opacity=".8" stroke-linecap="round"/>
        <path d="M287 320 Q300 313 313 320 Q306 327 300 327 Q293 327 287 320 Z" fill="#d08384" opacity=".8"/>`;
    case 'soft':
      return `<path d="M285 305 Q300 313 316 304" ${base}/>`;
    case 'line_soft':
      return `<path d="M285 307 Q300 309 316 306" ${base} opacity=".88"/>
        <path d="M293 318 Q300 319 307 317" fill="none" stroke="#b07e76" stroke-width="1.4" opacity=".38" stroke-linecap="round"/>`;
    case 'parted':
      return `<ellipse cx="300" cy="311" rx="8.5" ry="10.5" fill="#6d323b" stroke="${stroke}" stroke-width="2.2"/>
        <path d="M292 310 Q300 306 308 310" fill="none" stroke="#f2ded2" stroke-width="1.7" opacity=".55" stroke-linecap="round"/>
        <ellipse cx="300" cy="319" rx="4.5" ry="2" fill="#cf8385" opacity=".6"/>`;
    case 'parted_small':
      return `<path d="M292 307 Q300 309 308 306" ${base} opacity=".8"/>
        <ellipse cx="300" cy="313.5" rx="5.2" ry="3.4" fill="#522b31" opacity=".82"/>`;
    case 'firm':
      return `<path d="M283 308 Q299 306 317 307" ${baseNoWidth} stroke-width="${isChild ? 2.7 : 3.2}"/>
        <path d="M294 318 Q300 317 306 317" fill="none" stroke="#b78379" stroke-width="1.3" opacity=".4" stroke-linecap="round"/>`;
    case 'firm_grit':
      return `<path d="M279 304 Q300 308 321 303 Q317 319 300 320 Q283 319 279 304 Z" fill="#7e4245" stroke="${stroke}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M282 307 Q300 311 318 306" fill="none" stroke="#f0ddd0" stroke-width="3.1" opacity=".7" stroke-linecap="round"/>`;
    case 'cold':
      return `<path d="M285 310 Q300 305 316 307" ${base} opacity=".9"/>`;
    case 'wavy':
      return `<path d="M281 307 Q290 302 298 307 Q305 312 313 306 Q319 303 322 305" ${baseNoWidth} stroke-width="2.7"/>`;
    case 'tremble':
      return `<path d="M279 303 Q288 297 298 303 Q307 309 321 301 Q317 320 302 323 Q287 323 279 303 Z" fill="#73343b" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M286 306 Q300 312 314 304" fill="none" stroke="#f1dcd0" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>`;
    case 'shout':
      return `<path d="M277 301 Q300 295 323 301 Q327 317 315 326 Q301 333 287 326 Q274 318 277 301 Z" fill="#672c35" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M282 304 Q300 300 318 304" fill="none" stroke="#f6e8da" stroke-width="2.8" opacity=".76" stroke-linecap="round"/>
        <path d="M290 321 Q300 315 311 321 Q306 327 300 327 Q294 327 290 321 Z" fill="#cd7f84" opacity=".85"/>`;
    case 'cry':
      return `<path d="M276 301 Q290 296 300 303 Q311 311 325 300 Q320 323 300 327 Q280 325 276 301 Z" fill="#73343c" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M283 305 Q300 311 318 304" fill="none" stroke="#f4e1d3" stroke-width="2.8" opacity=".75" stroke-linecap="round"/>
        <path d="M290 321 Q300 315 311 321 Q306 327 300 327 Q294 327 290 321 Z" fill="#ce8387" opacity=".82"/>`;
    default:
      return `<path d="M285 306 Q300 312 315 305" ${base}/>`;
  }
}

// ─────────────────────────── 头发 ───────────────────────────

function hairBack(actor, look, pal) {
  const fill = 'url(#hairG)';
  if (actor === 'fangyan' && look === 'child') {
    // 童年短发：侧后发贴着头侧收短，只到耳下
    return `<path d="M204 246 C193 172 228 108 300 102 C372 108 407 172 396 246 C395 262 393 276 388 290 C384 280 381 270 376 260 L230 258 C224 270 219 280 213 290 C207 276 203 262 204 246 Z" fill="${fill}"/>`;
  }
  if (actor === 'fangyan') {
    // 少年短碎发：侧后发贴着耳后/脸侧收短，不再向外炸成两撮
    const wisps = look === 'leaving'
      ? '<path d="M208 268 C204 278 203 288 206 296 C211 290 215 280 218 272 Z" fill="url(#hairSideG)"/><path d="M392 268 C396 278 397 288 394 296 C389 290 385 280 382 272 Z" fill="url(#hairSideG)"/>'
      : '';
    return `<path d="M207 250 C193 189 214 131 258 109 C284 95 324 93 351 106 C394 127 411 181 397 249 C396 266 393 280 387 292 C384 282 381 272 376 262 L372 252 L228 252 L224 262 C219 272 216 282 213 292 C207 280 204 266 207 250 Z" fill="${fill}"/>${wisps}`;
  }
  // 方槿：黑褐色微长碎发——耳后到颈侧多留一段，但贴着脖子，不向外翘
  return `<path d="M203 250 C188 188 206 128 254 104 C286 86 334 88 363 109 C407 134 421 190 405 263 C402 282 399 298 393 314 C389 302 386 290 380 280 L372 262 L228 262 L220 280 C214 290 210 302 206 314 C200 298 198 278 203 250 Z" fill="${fill}"/>
    <path d="M390 276 C394 286 393 296 391 304 C387 294 385 284 383 276 Z" fill="url(#hairSideG)"/>
    <path d="M210 276 C206 286 207 296 209 304 C213 294 215 284 217 276 Z" fill="url(#hairSideG)"/>`;
}

function hairFront(actor, look, pal) {
  const fill = 'url(#hairG)';
  if (actor === 'fangyan' && look === 'child') {
    return `<path d="M210 238 C206 170 240 120 300 114 C360 120 394 170 390 238 C378 216 362 202 343 194 C333 211 320 220 302 227 C288 216 274 207 256 200 C240 212 223 224 210 238 Z" fill="${fill}"/>
      <path d="M260 126 C243 148 230 173 224 201 C239 183 257 162 279 144 Z" fill="${pal.hair[1]}" opacity=".9"/>
      <path d="M339 128 C356 148 369 171 376 196 C363 179 347 161 325 144 Z" fill="${pal.hair[1]}" opacity=".9"/>
      <g fill="none" stroke="${pal.hair[0]}" stroke-linecap="round" opacity=".38">
        <path d="M270 126 C248 143 233 164 223 188" stroke-width="2.6"/>
        <path d="M318 122 C342 136 360 156 371 181" stroke-width="2.4"/>
        <path d="M301 120 C299 140 302 160 311 178" stroke-width="2"/>
      </g>
      <path d="M286 133 C282 152 286 170 298 186" fill="none" stroke="${pal.hair[2]}" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>`;
  }
  if (actor === 'fangyan') {
    const extra = look === 'leaving'
      ? '<path d="M214 238 C206 258 210 279 224 297 C220 276 222 256 229 239 Z" fill="url(#hairSideG)"/><path d="M386 238 C394 258 390 279 377 297 C380 276 378 256 371 239 Z" fill="url(#hairSideG)"/>'
      : '';
    return `<path d="M214 234 C209 170 240 123 300 112 C360 119 394 164 388 234 C378 205 360 184 337 168 C328 190 312 204 293 214 C286 191 277 174 262 160 C253 182 235 201 216 221 Z" fill="${fill}"/>
      <path d="M294 123 C317 143 331 169 334 198 C322 181 307 157 294 139 Z" fill="${pal.hair[1]}" opacity=".92"/>
      <path d="M254 132 C236 153 226 177 223 202 C238 183 250 162 266 148 Z" fill="${pal.hair[1]}" opacity=".9"/>
      <g fill="none" stroke="${pal.hair[0]}" stroke-linecap="round" opacity=".42">
        <path d="M283 123 C257 139 242 165 229 192" stroke-width="2.4"/>
        <path d="M323 123 C346 139 362 159 372 186" stroke-width="2.5"/>
        <path d="M303 120 C325 134 344 154 354 174" stroke-width="2"/>
        <path d="M272 134 C260 154 250 174 247 191" stroke-width="1.8"/>
      </g>${extra}`;
  }
  // 方槿：微长碎发、额前分束
  return `<path d="M211 238 C206 176 228 128 268 111 C288 99 324 97 350 107 C389 121 407 165 401 226 C392 203 378 186 361 169 C356 190 344 208 323 219 C325 194 316 176 302 163 C285 186 259 206 233 216 C228 225 219 232 211 238 Z" fill="${fill}"/>
    <path d="M259 133 C240 159 231 189 234 214 C244 196 256 175 272 160 Z" fill="${pal.hair[1]}" opacity=".9"/>
    <path d="M322 124 C344 143 357 167 362 190 C359 165 343 134 322 124 Z" fill="${pal.hair[1]}" opacity=".92"/>
    <g fill="none" stroke="${pal.hair[0]}" stroke-linecap="round" opacity=".42">
      <path d="M282 125 C257 144 245 170 242 192" stroke-width="2.5"/>
      <path d="M316 120 C339 132 360 158 371 184" stroke-width="2.6"/>
      <path d="M299 117 C296 138 299 157 308 173" stroke-width="2"/>
      <path d="M352 132 C372 150 385 174 390 202" stroke-width="1.8"/>
      <path d="M235 158 C224 180 217 202 213 223" stroke-width="2.1"/>
    </g>
    <path d="M291 132 C280 152 279 176 292 195" fill="none" stroke="${pal.hair[2]}" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>`;
}

// ─────────────────────────── 面部 ───────────────────────────

function headMarkup(pal, look, cfg, isChild) {
  const { actor } = pal;
  const eyeY = isChild ? 250 : 245;
  const eyeScale = isChild ? 1.12 : 1.0;
  const leftX = isChild ? 259 : 262;
  const rightX = isChild ? 341 : 338;
  const cheekY = isChild ? 293 : 291;
  const skinStroke = '#75585a';
  const flush = cfg.flush ?? 0.15;
  let extras = '';

  // 眼下疲惫阴影
  if (cfg.shadow) {
    extras += `<g opacity="${clamp(cfg.shadow, 0, 1)}" filter="url(#blur3)">
      <path d="M${leftX - 24} ${eyeY + 24} Q${leftX} ${eyeY + 33} ${leftX + 25} ${eyeY + 24}" fill="none" stroke="#75606f" stroke-width="6" opacity=".32" stroke-linecap="round"/>
      <path d="M${rightX - 25} ${eyeY + 24} Q${rightX} ${eyeY + 33} ${rightX + 24} ${eyeY + 24}" fill="none" stroke="#75606f" stroke-width="6" opacity=".32" stroke-linecap="round"/>
    </g>`;
  }

  // 泪水
  if (cfg.tears === 'heavy') {
    extras += `<g opacity=".88">
      <path d="M${leftX - 16} ${eyeY + 14} C${leftX - 20} ${eyeY + 30} ${leftX - 22} ${eyeY + 48} ${leftX - 19} ${eyeY + 65} C${leftX - 12} ${eyeY + 48} ${leftX - 11} ${eyeY + 30} ${leftX - 16} ${eyeY + 14} Z" fill="url(#tearG)"/>
      <path d="M${rightX + 17} ${eyeY + 15} C${rightX + 21} ${eyeY + 33} ${rightX + 23} ${eyeY + 53} ${rightX + 19} ${eyeY + 72} C${rightX + 12} ${eyeY + 53} ${rightX + 11} ${eyeY + 33} ${rightX + 17} ${eyeY + 15} Z" fill="url(#tearG)"/>
      <path d="M${rightX + 17} ${eyeY + 79} q-3 8 0 11 q4 -4 0 -11 Z" fill="#c8edf7" opacity=".8"/>
      <path d="M${leftX - 20} ${eyeY + 13} Q${leftX} ${eyeY + 20} ${leftX + 18} ${eyeY + 13}" fill="none" stroke="#e4f9ff" stroke-width="2" opacity=".8" stroke-linecap="round"/>
      <path d="M${rightX - 18} ${eyeY + 13} Q${rightX} ${eyeY + 20} ${rightX + 20} ${eyeY + 13}" fill="none" stroke="#e4f9ff" stroke-width="2" opacity=".8" stroke-linecap="round"/>
    </g>`;
  } else if (cfg.tears === 'small') {
    extras += `<g opacity=".8">
      <path d="M${leftX - 17} ${eyeY + 15} C${leftX - 20} ${eyeY + 27} ${leftX - 20} ${eyeY + 36} ${leftX - 18} ${eyeY + 45} C${leftX - 12} ${eyeY + 34} ${leftX - 11} ${eyeY + 24} ${leftX - 17} ${eyeY + 15} Z" fill="url(#tearG)"/>
    </g>`;
  }
  if (cfg.tearShine) {
    extras += `<path d="M${leftX - 18} ${eyeY + 13} Q${leftX} ${eyeY + 20} ${leftX + 17} ${eyeY + 13}" fill="none" stroke="#fff4ee" stroke-width="1.7" opacity=".7" stroke-linecap="round"/>`;
  }

  // 脸颊红晕
  const blush = flush > 0
    ? `<ellipse cx="${isChild ? 244 : 246}" cy="${cheekY}" rx="${isChild ? 24 : 22}" ry="${isChild ? 11 : 9.5}" fill="url(#blushG)" opacity="${clamp(flush, 0, 1)}"/>
       <ellipse cx="${isChild ? 356 : 354}" cy="${cheekY}" rx="${isChild ? 24 : 22}" ry="${isChild ? 11 : 9.5}" fill="url(#blushG)" opacity="${clamp(flush, 0, 1)}"/>`
    : '';
  // 漫画式害羞斜线
  const blushLines = flush > 0.65
    ? `<g stroke="#d67e7e" stroke-width="1.2" opacity=".48" stroke-linecap="round">
        ${[-12, -4, 4, 12].map((d) => `<path d="M${248 + d} ${cheekY - 4} l-4 8"/>`).join('')}
        ${[-12, -4, 4, 12].map((d) => `<path d="M${352 + d} ${cheekY - 4} l-4 8"/>`).join('')}
      </g>`
    : '';

  const facePath = isChild
    ? 'M300 342 C251 341 220 304 216 256 C212 197 242 126 300 119 C358 126 388 197 384 256 C380 304 349 341 300 342 Z'
    : 'M300 345 C258 342 227 308 220 260 C214 232 215 201 223 175 C239 130 271 110 300 110 C329 110 361 130 377 175 C385 201 386 232 380 260 C373 308 342 342 300 345 Z';
  const eyeCfg = { ...cfg };
  return `
    <!-- 耳朵 -->
    <g fill="url(#skinG)" stroke="${skinStroke}" stroke-opacity=".3" stroke-width="1.3">
      <path d="M220 229 C198 220 195 253 208 272 C214 281 221 284 228 281 L230 244 Z"/>
      <path d="M380 229 C402 220 405 253 392 272 C386 281 379 284 372 281 L370 244 Z"/>
    </g>
    <path d="M212 242 C204 248 207 262 216 268" fill="none" stroke="#a97c76" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>
    <path d="M388 242 C396 248 393 262 384 268" fill="none" stroke="#a97c76" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>
    <!-- 脸 -->
    <path d="${facePath}" fill="url(#faceG)" stroke="${skinStroke}" stroke-opacity=".35" stroke-width="1.5"/>
    <path d="M236 318 C254 335 276 342 300 343 C324 342 346 335 364 318 C344 332 324 337 300 338 C276 337 256 332 236 318 Z" fill="#7d5d66" opacity=".16"/>
    <!-- 颧骨与下颌阴影 -->
    <path d="M225 282 C230 304 243 321 258 330 C244 312 239 296 237 278 Z" fill="#86636b" opacity=".13"/>
    <path d="M375 282 C370 304 357 321 342 330 C356 312 361 296 363 278 Z" fill="#86636b" opacity=".13"/>
    ${blush}${blushLines}
    ${extras.replace(/extras/g, '')}
    <!-- 鼻子 -->
    <path d="M300 251 C299 263 297 275 294 281" fill="none" stroke="#b78d82" stroke-width="1.35" opacity=".35" stroke-linecap="round"/>
    <path d="M294 285 C298 289 303 288 306 284" fill="none" stroke="#9e6f69" stroke-width="1.8" opacity=".65" stroke-linecap="round"/>
    <!-- 眼与眉 -->
    ${brows(cfg, isChild)}
    ${eyeGroup({ cx: leftX, cy: eyeY, scale: eyeScale, side: -1, cfg: eyeCfg, pal, isChild })}
    ${eyeGroup({ cx: rightX, cy: eyeY, scale: eyeScale, side: 1, cfg: eyeCfg, pal, isChild })}
    <!-- 嘴 -->
    ${mouth(cfg, isChild)}
    <!-- 下颌点状阴影 -->
    <path d="M287 322 Q300 325 313 322" fill="none" stroke="#c39186" stroke-width="1.4" opacity=".28" stroke-linecap="round"/>
  `;
}

// 冷汗：画在刘海与侧发之上（太阳穴外侧），否则会被头发遮住而不可见
function sweatMarkup() {
  return `<g opacity=".9">
    <path d="M389 162 C381 178 382 191 391 197 C400 191 401 177 389 162 Z" fill="url(#tearG)"/>
    <path d="M390 171 C386 180 387 186 389 190" fill="none" stroke="#ffffff" stroke-width="1.5" opacity=".68" stroke-linecap="round"/>
  </g>`;
}

// ─────────────────────────── 服装：方槿 ───────────────────────────

const FOLD = (d, color = '#0e1b21', width = 2, op = 0.28) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${op}" stroke-linecap="round"/>`;

function clothingFangjinTeen(pal) {
  return `
    <!-- 露出的手臂 -->
    <path d="M132 600 C116 680 108 790 104 900 L168 900 C168 800 176 704 194 624 Z" fill="url(#skinG)" stroke="#7b5a55" stroke-opacity=".32" stroke-width="1.4"/>
    <path d="M468 600 C484 680 492 790 496 900 L432 900 C432 800 424 704 406 624 Z" fill="url(#skinG)" stroke="#7b5a55" stroke-opacity=".32" stroke-width="1.4"/>
    <!-- 旧校服短袖衬衫 -->
    <path d="M206 460 C166 474 122 510 106 580 C132 598 164 592 192 566 L192 900 L408 900 L408 566 C436 592 468 598 494 580 C478 510 434 474 394 460 C366 444 336 436 300 436 C264 436 234 444 206 460 Z" fill="url(#cloth2G)" stroke="#615c58" stroke-opacity=".4" stroke-width="1.6"/>
    <!-- 袖口 -->
    <path d="M106 580 C134 598 166 592 192 566 L198 618 C166 642 132 646 104 626 Z" fill="url(#cloth2G)" stroke="#6d6863" stroke-opacity=".32" stroke-width="1.3"/>
    <path d="M494 580 C466 598 434 592 408 566 L402 618 C434 642 468 646 496 626 Z" fill="url(#cloth2G)" stroke="#6d6863" stroke-opacity=".32" stroke-width="1.3"/>
    <path d="M106 606 C134 624 166 620 197 598" fill="none" stroke="#7d766b" stroke-width="1.6" opacity=".55"/>
    <path d="M494 606 C466 624 434 620 403 598" fill="none" stroke="#7d766b" stroke-width="1.6" opacity=".55"/>
    <!-- 白衬衫阴影褶皱 -->
    ${FOLD('M182 548 C178 620 176 720 172 820', '#786e62', 2, 0.24)}
    ${FOLD('M427 558 C432 640 438 730 446 820', '#786e62', 2, 0.22)}
    ${FOLD('M224 660 C238 682 254 690 270 694', '#8f8578', 2.3, 0.36)}
    ${FOLD('M374 668 C358 694 338 704 320 708', '#8f8578', 2.3, 0.32)}
    <!-- 领口露出的颈部皮肤 -->
    <path d="M268 435 C279 454 288 492 300 514 C312 492 321 454 332 435 C321 442 310 446 300 446 C290 446 279 442 268 435 Z" fill="url(#skinG)"/>
    <!-- 水手式藏青翻领 -->
    <path d="M270 428 C248 438 220 458 194 486 L242 546 C270 512 292 472 301 451 Z" fill="url(#cloth3G)" stroke="#13212d" stroke-opacity=".45" stroke-width="1.4"/>
    <path d="M330 428 C352 438 380 458 406 486 L358 546 C330 512 308 472 299 451 Z" fill="url(#cloth3G)" stroke="#13212d" stroke-opacity=".45" stroke-width="1.4"/>
    <path d="M236 472 C250 486 260 502 266 518" fill="none" stroke="#e1d8c8" stroke-width="2" opacity=".76" stroke-linecap="round"/>
    <path d="M364 472 C350 486 340 502 334 518" fill="none" stroke="#e1d8c8" stroke-width="2" opacity=".76" stroke-linecap="round"/>
    <!-- 门襟纽扣 -->
    <path d="M292 510 L308 510 L320 900 L280 900 Z" fill="#d9cfbd" opacity=".42"/>
    <path d="M301 516 L301 900" fill="none" stroke="#8c8173" stroke-width="1.3" opacity=".55"/>
    ${[556, 624, 698, 772, 846].map((y) => `<circle cx="302" cy="${y}" r="4.4" fill="url(#metalG)" stroke="#6f5c4b" stroke-opacity=".5" stroke-width="1"/>`).join('')}
    <!-- 胸袋 -->
    <path d="M334 584 H384 V632 Q359 642 334 632 Z" fill="none" stroke="#857c70" stroke-width="1.6" opacity=".62"/>
    <!-- 旧书包背带 -->
    <path d="M218 470 C208 590 238 738 274 900 L298 900 C260 748 236 598 240 486 Z" fill="#263641" opacity=".88"/>
    <path d="M223 474 C214 592 240 734 276 900" fill="none" stroke="#53666d" stroke-width="2" opacity=".5"/>
    <rect x="222" y="570" width="20" height="30" rx="3" transform="rotate(-12 232 585)" fill="#a98b6e" opacity=".75"/>
  `;
}

function clothingFangjinWork(pal, variant = 'work') {
  const isReturn = variant === 'return';
  const top = isReturn ? 197 : 199;
  const spread = isReturn ? 5 : 0;
  return `
    <!-- 外套轮廓 -->
    <path d="M${top} 460 C${150 - spread} 480 ${116 - spread} 526 ${100 - spread} 604 L${isReturn ? 82 : 90} 900 L${isReturn ? 518 : 510} 900 L${494 + spread} 604 C${478 + spread} 526 ${452 + spread} 480 401 460 C368 443 333 434 300 434 C267 434 232 443 ${top} 460 Z" fill="url(#clothG)" stroke="#14232a" stroke-opacity=".55" stroke-width="1.8"/>
    <!-- 内搭旧 T 恤 -->
    <path d="M258 438 C251 486 245 534 236 584 C228 690 228 800 230 900 L370 900 C372 800 372 690 364 584 C355 534 349 486 342 438 C329 448 315 453 300 453 C285 453 271 448 258 438 Z" fill="url(#cloth2G)" stroke="#5e594f" stroke-opacity=".38" stroke-width="1.3"/>
    <path d="M265 442 Q300 469 335 442" fill="none" stroke="#8a8275" stroke-width="4" opacity=".58" stroke-linecap="round"/>
    <path d="M262 446 Q300 475 338 446" fill="none" stroke="#ded6c8" stroke-width="1.5" opacity=".34" stroke-linecap="round"/>
    ${FOLD('M272 546 C264 650 264 765 268 868', '#7c766b', 2.3, 0.35)}
    ${FOLD('M330 566 C339 670 342 786 338 882', '#7c766b', 2.4, 0.32)}
    ${FOLD('M248 654 C270 674 300 680 324 674', '#9c9485', 2.1, 0.32)}
    ${FOLD('M292 718 C310 726 332 720 350 710', '#9c9485', 1.9, 0.25)}
    <!-- 外套领片 -->
    <path d="M260 431 C230 444 203 470 184 504 L249 592 C264 551 282 513 301 479 L271 457 Z" fill="url(#cloth3G)" stroke="#15252d" stroke-opacity=".5" stroke-width="1.5"/>
    <path d="M340 431 C370 444 397 470 416 504 L351 592 C336 551 318 513 299 479 L329 457 Z" fill="url(#cloth3G)" stroke="#15252d" stroke-opacity=".5" stroke-width="1.5"/>
    <path d="M204 490 C232 498 258 484 278 466" fill="none" stroke="#b9c6c4" stroke-width="1.8" opacity=".28" stroke-linecap="round"/>
    <path d="M396 490 C368 498 342 484 322 466" fill="none" stroke="#b9c6c4" stroke-width="1.8" opacity=".28" stroke-linecap="round"/>
    <!-- 门襟边缘 -->
    <path d="M236 584 C226 690 226 800 228 900" fill="none" stroke="#16272e" stroke-width="2.4" opacity=".72"/>
    <path d="M364 584 C374 690 374 800 372 900" fill="none" stroke="#16272e" stroke-width="2.4" opacity=".72"/>
    <path d="M222 590 C214 700 214 804 216 900" fill="none" stroke="#89a0a4" stroke-width="1.3" opacity=".24"/>
    <!-- 纽扣 -->
    ${[656, 730, 802].map((y) => `<g><circle cx="221" cy="${y}" r="4.8" fill="#1b2c34" stroke="#6f8589" stroke-opacity=".45" stroke-width="1.2"/><circle cx="219.7" cy="${y - 1.4}" r="1.45" fill="#eff0dd" opacity=".32"/></g>`).join('')}
    <!-- 胸袋与小工具 -->
    <path d="M392 592 H444 V646 H392 Z" fill="#2a434c" opacity=".55" stroke="#172a32" stroke-width="1.5" stroke-opacity=".75"/>
    <path d="M392 604 H444" fill="none" stroke="#7f989d" stroke-width="1.2" opacity=".42"/>
    <path d="M418 589 L426 558" fill="none" stroke="#c8b18e" stroke-width="4.2" stroke-linecap="round" opacity=".9"/>
    <circle cx="418" cy="589" r="4.8" fill="none" stroke="#b29b7c" stroke-width="2.4" opacity=".9"/>
    <!-- 外套褶皱与光 -->
    ${FOLD('M154 552 C144 650 132 766 124 868', '#102229', 3, 0.36)}
    ${FOLD('M448 552 C460 650 470 766 478 862', '#102229', 3, 0.34)}
    ${FOLD('M178 630 C200 642 220 640 234 632', '#8ba3a6', 1.8, 0.26)}
    ${FOLD('M364 632 C382 646 404 650 426 640', '#8ba3a6', 1.8, 0.24)}
    ${FOLD('M174 742 C196 752 216 750 232 744', '#13252c', 2.2, 0.32)}
    ${FOLD('M426 752 C404 762 384 762 368 754', '#13252c', 2.2, 0.3)}
    <path d="M126 840 C160 854 192 852 224 840" fill="none" stroke="#93abad" stroke-width="2.1" opacity=".25" stroke-linecap="round"/>
    <path d="M474 840 C440 854 408 852 376 840" fill="none" stroke="#93abad" stroke-width="2.1" opacity=".25" stroke-linecap="round"/>
    <path d="M132 880 C162 886 188 884 216 878" fill="none" stroke="#102229" stroke-width="2" opacity=".45" stroke-linecap="round"/>
    <path d="M468 880 C438 886 412 884 384 878" fill="none" stroke="#102229" stroke-width="2" opacity=".4" stroke-linecap="round"/>
    ${isReturn ? `
      <path d="M247 612 C259 638 265 666 262 692" fill="none" stroke="#15262d" stroke-width="2.4" opacity=".3" stroke-linecap="round"/>
      <path d="M352 620 C341 648 335 676 337 702" fill="none" stroke="#15262d" stroke-width="2.2" opacity=".28" stroke-linecap="round"/>
      <path d="M244 760 C270 774 286 770 300 758" fill="none" stroke="#13262d" stroke-width="2.2" opacity=".27" stroke-linecap="round"/>
    ` : ''}
  `;
}

function gownFangjin(pal) {
  return `
    <path d="M205 454 C161 474 122 520 106 606 L88 900 L512 900 L494 606 C477 520 439 474 395 454 C361 437 334 428 300 428 C266 428 239 437 205 454 Z" fill="url(#clothG)" stroke="#50666a" stroke-opacity=".48" stroke-width="1.8"/>
    <!-- 宽大领口处的锁骨 -->
    <path d="M250 432 C266 469 279 490 300 502 C321 490 334 469 350 432 C336 422 320 418 300 418 C280 418 264 422 250 432 Z" fill="url(#skinG)"/>
    <path d="M266 462 C270 478 278 488 289 490 M334 462 C330 478 322 488 311 490" fill="none" stroke="#a77f7d" stroke-width="1.8" opacity=".35" stroke-linecap="round"/>
    <path d="M246 431 C263 479 282 504 300 506 C318 504 337 479 354 431" fill="none" stroke="#90a2a3" stroke-width="6.2" opacity=".9" stroke-linecap="round"/>
    <path d="M246 438 C264 485 283 510 300 512 C317 510 336 485 354 438" fill="none" stroke="#dbe3df" stroke-width="1.7" opacity=".5" stroke-linecap="round"/>
    <!-- 病号服褶皱 -->
    ${FOLD('M168 512 C164 610 148 748 122 890', '#526c72', 2.7, 0.46)}
    ${FOLD('M432 512 C436 610 452 748 478 890', '#526c72', 2.7, 0.42)}
    ${FOLD('M190 566 C220 592 252 604 282 610', '#eef3ec', 2.2, 0.48)}
    ${FOLD('M410 566 C380 592 348 604 318 610', '#eef3ec', 2.2, 0.42)}
    ${FOLD('M186 636 C222 664 262 676 302 682', '#617b80', 2.7, 0.45)}
    ${FOLD('M414 636 C378 664 340 676 300 682', '#617b80', 2.5, 0.4)}
    ${FOLD('M178 726 C210 752 240 762 272 764', '#f1f5ee', 1.9, 0.36)}
    ${FOLD('M422 726 C390 752 362 762 330 764', '#f1f5ee', 1.9, 0.34)}
    ${FOLD('M154 806 C186 828 220 838 256 840', '#526c72', 2.5, 0.38)}
    ${FOLD('M446 806 C414 828 380 838 344 840', '#526c72', 2.5, 0.34)}
    <!-- 下摆皱缩 -->
    <path d="M116 880 C160 862 196 886 236 876 C272 866 296 890 332 878 C366 866 404 888 444 874 C470 866 492 874 508 880" fill="none" stroke="#526c72" stroke-width="2.4" opacity=".36" stroke-linecap="round"/>
    <!-- 袖口与手腕淤青（意象化，不直白） -->
    <g transform="translate(472 708) rotate(4)">
      <path d="M-20 0 C-22 28 -20 58 -18 88 C-8 96 10 96 20 88 C21 58 23 28 22 0 Z" fill="url(#skinG)" stroke="#8a6e6e" stroke-opacity=".4" stroke-width="1.4"/>
      <ellipse cx="-5" cy="22" rx="12" ry="8" fill="#806c88" opacity=".34"/>
      <ellipse cx="6" cy="42" rx="11" ry="7" fill="#7a6784" opacity=".28" transform="rotate(24 6 42)"/>
      <ellipse cx="-3" cy="58" rx="10" ry="6" fill="#8d7b95" opacity=".25"/>
      <path d="M-19 61 Q0 66 21 60" fill="none" stroke="#e5e1d7" stroke-width="4.2" opacity=".7" stroke-linecap="round"/>
      <path d="M-14 34 Q0 28 16 34" fill="none" stroke="#876d6d" stroke-width="1.5" opacity=".3" stroke-linecap="round"/>
    </g>
    <path d="M448 696 C462 710 488 714 509 702 L514 760 C490 778 456 768 444 744 Z" fill="url(#clothG)" stroke="#617b80" stroke-opacity=".4" stroke-width="1.3"/>
    <path d="M450 704 C466 716 486 720 508 710" fill="none" stroke="#e2eae4" stroke-width="1.7" opacity=".42" stroke-linecap="round"/>
  `;
}

// ─────────────────────────── 服装：方砚 ───────────────────────────

function clothingFangyanChild(pal) {
  return `
    <!-- 儿童柔软的肩线 -->
    <path d="M218 470 C181 486 156 528 146 596 L138 900 L462 900 L454 596 C444 528 420 486 382 470 C355 453 329 446 300 446 C271 446 245 453 218 470 Z" fill="url(#clothG)" stroke="#6e6961" stroke-opacity=".42" stroke-width="1.6"/>
    <!-- 领口 -->
    <path d="M264 452 Q300 485 336 452" fill="none" stroke="#8c867b" stroke-width="6.5" opacity=".68" stroke-linecap="round"/>
    <path d="M263 448 Q300 480 337 448" fill="none" stroke="#ede3d3" stroke-width="1.7" opacity=".45" stroke-linecap="round"/>
    <!-- 洗得发白的条纹与补丁 -->
    <path d="M198 600 C238 614 274 616 302 616 C342 616 382 606 416 590" fill="none" stroke="url(#cloth2G)" stroke-width="25" opacity=".52"/>
    <path d="M194 624 C240 638 280 640 308 638 C344 636 378 628 414 614" fill="none" stroke="url(#cloth3G)" stroke-width="8" opacity=".42"/>
    <path d="M186 662 C156 752 150 826 148 900" fill="none" stroke="#8e887e" stroke-width="2.1" opacity=".33" stroke-linecap="round"/>
    <path d="M414 662 C444 752 450 826 452 900" fill="none" stroke="#8e887e" stroke-width="2.1" opacity=".33" stroke-linecap="round"/>
    ${FOLD('M202 556 C212 662 208 790 204 886', '#858178', 2.3, 0.36)}
    ${FOLD('M400 566 C390 668 394 790 398 886', '#858178', 2.3, 0.34)}
    ${FOLD('M232 690 C252 704 272 708 294 710', '#9c978d', 2.2, 0.34)}
    ${FOLD('M364 700 C344 714 324 718 306 720', '#9c978d', 2.2, 0.32)}
    <!-- 补丁 -->
    <g transform="rotate(-3 255 648)">
      <rect x="226" y="620" width="58" height="50" rx="5" fill="#b7c0c2" opacity=".75" stroke="#7e8c92" stroke-width="1.4" stroke-dasharray="4 3"/>
      <path d="M232 630 H278 M232 660 H278" fill="none" stroke="#eff2ef" stroke-width="1.2" opacity=".4" stroke-dasharray="3 3"/>
    </g>
    <!-- 袖口 -->
    <path d="M146 806 C164 822 188 826 210 816 L208 852 C184 862 160 858 142 844 Z" fill="url(#cloth2G)" opacity=".55"/>
    <path d="M454 806 C436 822 412 826 390 816 L392 852 C416 862 440 858 458 844 Z" fill="url(#cloth2G)" opacity=".55"/>
    <path d="M150 812 C170 828 190 830 210 822" fill="none" stroke="#7e8c92" stroke-width="1.8" opacity=".45"/>
    <path d="M450 812 C430 828 410 830 390 822" fill="none" stroke="#7e8c92" stroke-width="1.8" opacity=".45"/>
    <!-- 胸前一朵歪歪扭扭的小花刺绣 -->
    <g transform="translate(380 640) rotate(12)" opacity=".78">
      <g fill="none" stroke="#c98b87" stroke-width="2">
        <circle cx="0" cy="-7" r="5"/><circle cx="7" cy="-2" r="5"/><circle cx="4" cy="6" r="5"/><circle cx="-4" cy="6" r="5"/><circle cx="-7" cy="-2" r="5"/>
      </g>
      <circle cx="0" cy="0" r="3" fill="#d8ad7e"/>
      <path d="M0 10 C-3 20 2 26 0 34" fill="none" stroke="#88a18f" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  `;
}

function clothingFangyanSchool(pal) {
  return `
    <!-- 连帽衫主体 -->
    <path d="M199 464 C158 482 124 524 108 602 L98 900 L502 900 L492 602 C476 524 442 482 401 464 C368 447 334 438 300 438 C266 438 232 447 199 464 Z" fill="url(#clothG)" stroke="#0e1d26" stroke-opacity=".55" stroke-width="1.8"/>
    <!-- 连帽帽沿 -->
    <path d="M269 426 C226 430 192 452 168 492 C206 500 244 484 274 452 Z" fill="url(#cloth3G)" stroke="#132530" stroke-opacity=".48" stroke-width="1.5"/>
    <path d="M331 426 C374 430 408 452 432 492 C394 500 356 484 326 452 Z" fill="url(#cloth3G)" stroke="#132530" stroke-opacity=".48" stroke-width="1.5"/>
    <!-- 白色衬衫 -->
    <path d="M265 438 C258 492 252 548 246 600 C240 700 240 806 242 900 L358 900 C360 806 360 700 354 600 C348 548 342 492 335 438 C323 448 311 453 300 453 C289 453 277 448 265 438 Z" fill="url(#cloth2G)" stroke="#6d665c" stroke-opacity=".38" stroke-width="1.3"/>
    ${FOLD('M278 560 C270 662 270 776 276 884', '#958e82', 2.2, 0.36)}
    ${FOLD('M328 570 C338 670 341 782 336 882', '#958e82', 2.2, 0.34)}
    <!-- 衬衫领 -->
    <path d="M266 433 L300 478 L280 506 L246 450 Z" fill="#e6dfd2" stroke="#7c756b" stroke-opacity=".48" stroke-width="1.4"/>
    <path d="M334 433 L300 478 L320 506 L354 450 Z" fill="#e6dfd2" stroke="#7c756b" stroke-opacity=".48" stroke-width="1.4"/>
    <!-- 深色校服领带 / 细带 -->
    <path d="M294 480 H306 V506 L318 572 L300 588 L282 572 L294 506 Z" fill="#263c49" stroke="#12232c" stroke-opacity=".55" stroke-width="1.3"/>
    <path d="M296 488 L301 572" fill="none" stroke="#78919a" stroke-width="1.3" opacity=".45"/>
    <!-- 拉链与抽绳 -->
    <path d="M254 506 C248 620 240 766 238 900" fill="none" stroke="#86a0a7" stroke-width="2.1" opacity=".42"/>
    <path d="M346 506 C352 620 360 766 362 900" fill="none" stroke="#86a0a7" stroke-width="2.1" opacity=".4"/>
    <path d="M276 484 C274 528 276 558 280 584" fill="none" stroke="#d8c6a8" stroke-width="3.2" opacity=".86" stroke-linecap="round"/>
    <path d="M324 484 C326 528 324 558 320 584" fill="none" stroke="#d8c6a8" stroke-width="3.2" opacity=".86" stroke-linecap="round"/>
    <circle cx="280" cy="588" r="4.2" fill="#b9a27f"/><circle cx="320" cy="588" r="4.2" fill="#b9a27f"/>
    <!-- 校徽刺绣 -->
    <g transform="translate(399 613)" opacity=".8">
      <path d="M0 -24 L22 -16 V6 C20 20 10 28 0 32 C-10 28 -20 20 -22 6 V-16 Z" fill="#1a303b" stroke="#b8a17e" stroke-width="1.8"/>
      <path d="M0 -12 V19 M-10 -2 L10 -2" fill="none" stroke="#d7bc91" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="3.5" fill="#b86f66"/>
    </g>
    <!-- 褶皱 -->
    ${FOLD('M152 538 C138 640 126 764 120 876', '#0e2029', 3, 0.4)}
    ${FOLD('M448 538 C462 640 474 764 480 876', '#0e2029', 3, 0.38)}
    ${FOLD('M172 608 C202 626 220 632 242 630', '#7f9ba4', 1.9, 0.3)}
    ${FOLD('M428 614 C398 632 376 638 354 634', '#7f9ba4', 1.9, 0.28)}
    ${FOLD('M158 746 C190 760 214 752 234 740', '#0b1d26', 2.5, 0.34)}
    ${FOLD('M442 748 C410 762 386 754 366 742', '#0b1d26', 2.5, 0.32)}
    <path d="M120 850 C160 862 198 854 236 840" fill="none" stroke="#7f9ba4" stroke-width="2" opacity=".22" stroke-linecap="round"/>
    <path d="M480 850 C440 862 402 854 364 840" fill="none" stroke="#7f9ba4" stroke-width="2" opacity=".22" stroke-linecap="round"/>
  `;
}

function handInjury(offsetX = 0, offsetY = 0, rot = 0) {
  return `<g transform="translate(${432 + offsetX} ${684 + offsetY}) rotate(${rot})">
    <path d="M-22 4 C-28 24 -25 48 -12 62 C3 74 24 63 30 42 C35 24 31 6 22 -9 Z" fill="url(#skinG)" stroke="#846b6e" stroke-opacity=".45" stroke-width="1.4"/>
    <path d="M-19 6 C-10 -2 6 2 18 8 L20 25 C8 20 -8 18 -21 24 Z" fill="#e4dfd6" opacity=".9"/>
    <path d="M-21 38 C-8 44 10 48 25 42 L26 55 C12 62 -8 58 -18 51 Z" fill="#e4dfd6" opacity=".86"/>
    <ellipse cx="-8" cy="32" rx="8" ry="5" fill="#7d6988" opacity=".36"/>
    <ellipse cx="14" cy="24" rx="8" ry="5" fill="#78668a" opacity=".32"/>
    <path d="M-10 37 C-5 30 4 28 12 31" fill="none" stroke="#aa6f77" stroke-width="1.9" opacity=".6" stroke-linecap="round"/>
    <path d="M2 52 C8 46 15 45 21 47" fill="none" stroke="#aa6f77" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>
    <path d="M5 9 C12 18 18 26 22 36" fill="none" stroke="#b58a86" stroke-width="1.2" opacity=".3" stroke-linecap="round"/>
  </g>`;
}

function gownFangyan(pal) {
  return `
    <path d="M210 460 C170 479 136 522 122 604 L112 900 L488 900 L478 604 C464 522 430 479 390 460 C360 445 332 438 300 438 C268 438 240 445 210 460 Z" fill="url(#clothG)" stroke="#52656b" stroke-opacity=".48" stroke-width="1.7"/>
    <!-- 锁骨 -->
    <path d="M254 436 C270 468 281 489 300 500 C319 489 330 468 346 436 C334 427 318 424 300 424 C282 424 266 427 254 436 Z" fill="url(#skinG)"/>
    <path d="M270 462 C274 476 280 484 290 487 M330 462 C326 476 320 484 310 487" fill="none" stroke="#aa8082" stroke-width="1.7" opacity=".34" stroke-linecap="round"/>
    <path d="M250 434 C267 477 284 502 300 504 C316 502 333 477 350 434" fill="none" stroke="#8b9c9d" stroke-width="5.8" opacity=".88" stroke-linecap="round"/>
    ${FOLD('M174 526 C168 626 156 760 132 892', '#4f666c', 2.7, 0.44)}
    ${FOLD('M426 526 C432 626 444 760 468 892', '#4f666c', 2.7, 0.4)}
    ${FOLD('M196 578 C222 600 248 610 278 614', '#eff2ee', 2, 0.45)}
    ${FOLD('M404 582 C378 604 350 612 322 616', '#eff2ee', 2, 0.4)}
    ${FOLD('M190 656 C222 680 260 690 302 694', '#5d7479', 2.4, 0.4)}
    ${FOLD('M410 660 C380 684 342 692 302 696', '#5d7479', 2.3, 0.36)}
    ${FOLD('M190 760 C220 780 250 788 280 790', '#e9eeea', 1.8, 0.3)}
    ${FOLD('M410 764 C384 784 354 792 326 794', '#e9eeea', 1.8, 0.28)}
    <path d="M136 882 C176 864 212 888 250 878 C286 868 312 892 346 880 C380 868 416 888 452 876 C470 870 484 874 490 880" fill="none" stroke="#4f666c" stroke-width="2.3" opacity=".36" stroke-linecap="round"/>
    <!-- 袖口与受伤的手 -->
    <path d="M434 704 C450 720 476 726 500 714 L506 760 C482 778 450 770 432 748 Z" fill="url(#clothG)" stroke="#5b7277" stroke-opacity=".42" stroke-width="1.3"/>
    ${handInjury(0, 12, -8)}
  `;
}

function clothingFangyanLeaving(pal) {
  return `
    <!-- 深色长外套 -->
    <path d="M198 466 C156 486 122 530 108 612 L94 900 L506 900 L492 612 C478 530 444 486 402 466 C370 450 334 440 300 440 C266 440 230 450 198 466 Z" fill="url(#clothG)" stroke="#08141c" stroke-opacity=".6" stroke-width="1.9"/>
    <!-- 深灰高领 / 内搭 -->
    <path d="M261 420 C258 446 264 478 274 500 L326 500 C336 478 342 446 339 420 C329 434 315 441 300 441 C285 441 271 434 261 420 Z" fill="#1c2a34" stroke="#0d1820" stroke-opacity=".6" stroke-width="1.5"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${267 + i * 1.5} ${432 + i * 12} Q300 ${443 + i * 12} ${333 - i * 1.5} ${432 + i * 12}" fill="none" stroke="#657580" stroke-width="1.4" opacity=".38"/>`).join('')}
    <!-- 衬衫 / 内层衣襟 -->
    <path d="M262 440 C257 500 254 574 252 646 L264 900 L336 900 L348 646 C346 574 343 500 338 440 C326 450 312 454 300 454 C288 454 274 450 262 440 Z" fill="url(#cloth2G)" opacity=".95" stroke="#162630" stroke-opacity=".42" stroke-width="1.5"/>
    <path d="M300 520 L300 900" fill="none" stroke="#172832" stroke-width="1.8" opacity=".5"/>
    ${[584, 664, 744, 824].map((y) => `<circle cx="300" cy="${y}" r="4.4" fill="#91a2a7" stroke="#1f323d" stroke-opacity=".6" stroke-width="1.1"/>`).join('')}
    <!-- 大衣翻领 -->
    <path d="M260 433 C228 446 197 478 183 524 L252 608 C270 562 286 516 301 480 L271 458 Z" fill="url(#cloth2G)" stroke="#13232d" stroke-opacity=".55" stroke-width="1.5"/>
    <path d="M340 433 C372 446 403 478 417 524 L348 608 C330 562 314 516 299 480 L329 458 Z" fill="url(#cloth2G)" stroke="#13232d" stroke-opacity=".55" stroke-width="1.5"/>
    <path d="M206 506 C234 514 260 498 280 478" fill="none" stroke="#9cb0b5" stroke-width="1.8" opacity=".3" stroke-linecap="round"/>
    <path d="M394 506 C366 514 340 498 320 478" fill="none" stroke="#9cb0b5" stroke-width="1.8" opacity=".3" stroke-linecap="round"/>
    <!-- 双排扣 -->
    ${[[246, 632], [224, 704], [208, 786], [354, 632], [376, 704], [392, 786]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.3" fill="#24343e" stroke="#85979c" stroke-opacity=".48" stroke-width="1.3"/><circle cx="${x - 1.4}" cy="${y - 1.6}" r="1.5" fill="#dce3df" opacity=".24"/>`).join('')}
    <!-- 腰带 -->
    <path d="M148 736 C230 758 372 758 454 732 L458 772 C374 796 226 796 142 774 Z" fill="#1b2c37" opacity=".92" stroke="#0a161e" stroke-opacity=".6" stroke-width="1.4"/>
    <rect x="282" y="752" width="40" height="31" rx="4" fill="none" stroke="#9ba9a7" stroke-width="4.2" opacity=".75"/>
    <!-- 大衣褶皱 -->
    ${FOLD('M154 548 C138 650 124 768 114 878', '#08151d', 3.1, 0.44)}
    ${FOLD('M168 618 C190 630 208 634 226 632', '#7f949b', 1.8, 0.24)}
    ${FOLD('M432 620 C410 632 392 636 374 632', '#7f949b', 1.8, 0.22)}
    ${FOLD('M172 812 C204 828 226 824 246 812', '#08151d', 2.3, 0.36)}
    ${FOLD('M434 812 C406 826 382 822 362 812', '#08151d', 2.3, 0.34)}
    <!-- 拉着行李箱的右臂 -->
    <path d="M420 520 C452 544 478 592 486 640 C490 660 492 680 495 696 L524 688 C522 662 518 634 510 608 C496 560 466 512 432 486 Z" fill="url(#clothG)" stroke="#0a1720" stroke-opacity=".6" stroke-width="1.6"/>
    <path d="M424 526 C454 550 474 594 482 636" fill="none" stroke="#8ea2a8" stroke-width="1.8" opacity=".26" stroke-linecap="round"/>
    <path d="M488 680 C493 676 499 678 502 684 L524 680 L527 698 L498 704 C490 700 486 688 488 680 Z" fill="url(#skinG)" stroke="#8a6d70" stroke-opacity=".42" stroke-width="1.3"/>
    <!-- 旧旅行箱 -->
    <g transform="rotate(2.5 496 806)">
      <rect x="418" y="716" width="158" height="190" rx="16" fill="#1a2b37" stroke="#09141c" stroke-width="2.2"/>
      <rect x="429" y="730" width="136" height="162" rx="10" fill="none" stroke="#405763" stroke-width="2" opacity=".75"/>
      <path d="M432 842 H562" fill="none" stroke="#0b1820" stroke-width="2.4" opacity=".6"/>
      <path d="M440 736 C470 764 520 764 552 736" fill="none" stroke="#6a808b" stroke-width="1.6" opacity=".25" stroke-linecap="round"/>
      <path d="M458 718 V686 C458 676 466 670 476 670 H516 C526 670 534 676 534 686 V718" fill="none" stroke="#2f4654" stroke-width="8" stroke-linecap="round"/>
      <path d="M460 718 V690 C460 681 465 677 474 677 H518 C527 677 532 682 532 690 V718" fill="none" stroke="#7c9199" stroke-width="1.8" opacity=".45"/>
      <path d="M496 676 V718" fill="none" stroke="#172832" stroke-width="6"/>
      <!-- 磨损与贴纸 -->
      <path d="M440 756 C456 772 460 800 452 824" fill="none" stroke="#5f7681" stroke-width="2.4" opacity=".35" stroke-linecap="round"/>
      <path d="M538 862 C544 874 542 884 534 890" fill="none" stroke="#5f7681" stroke-width="2.2" opacity=".3" stroke-linecap="round"/>
      <g transform="translate(526 786) rotate(-11)" opacity=".8">
        <path d="M0 -10 C8 -14 16 -6 10 2 C4 10 -6 14 -12 8 C-16 2 -8 -6 0 -10 Z" fill="#c98b8c"/>
        <path d="M-7 11 C-10 18 -8 22 -4 25" fill="none" stroke="#a9b8a9" stroke-width="2" stroke-linecap="round"/>
      </g>
      <circle cx="439" cy="904" r="10" fill="#0c1820" stroke="#425865" stroke-width="2"/>
      <circle cx="556" cy="904" r="10" fill="#0c1820" stroke="#425865" stroke-width="2"/>
    </g>
    <!-- 握在拉杆上的手 -->
    <path d="M490 674 C502 666 519 668 527 677 C531 684 526 689 519 688 L499 694 C491 692 487 683 490 674 Z" fill="url(#skinG)" stroke="#8a6d70" stroke-opacity=".42" stroke-width="1.3"/>
  `;
}

// ─────────────────────────── 组装 ───────────────────────────

export function buildSpriteSvg(actor, look, expression = 'default') {
  const key = `${actor}_${look}`;
  const pal = LOOKS[key];
  if (!pal) throw new Error(`未知立绘：${key}`);
  const exprName = expression === 'default' ? DEFAULT_EXPRESSION[key] : expression;
  const cfg = EXPRESSIONS[exprName] || EXPRESSIONS.neutral;
  const isChild = key === 'fangyan_child';
  const isInstitution = key === 'fangjin_patient' || key === 'fangyan_injured';

  let clothing;
  if (key === 'fangjin_teen') clothing = clothingFangjinTeen(pal);
  else if (key === 'fangjin_work') clothing = clothingFangjinWork(pal, 'work');
  else if (key === 'fangjin_return') clothing = clothingFangjinWork(pal, 'return');
  else if (key === 'fangjin_patient') clothing = gownFangjin(pal);
  else if (key === 'fangyan_child') clothing = clothingFangyanChild(pal);
  else if (key === 'fangyan_school') clothing = clothingFangyanSchool(pal);
  else if (key === 'fangyan_injured') clothing = gownFangyan(pal);
  else if (key === 'fangyan_leaving') clothing = clothingFangyanLeaving(pal);
  else throw new Error(`未定义造型服装：${key}`);

  // 成年角色头部整体略微下移（≈8px），配合领口上提缩短可见颈部
  const headTransform = isChild ? 'translate(300 355) scale(1.055) translate(-300 -355)' : 'translate(0 8)';
  // 服装整体做轻微比例整形：肩线加宽 ≈6.5%、领口/肩部上提 ≈12px（下摆锚定在 y=900，不露底）
  // 离开造型带行李箱，只做纵向拉伸，避免箱子被画幅裁切或与手错位
  const clothingTransform = key === 'fangyan_leaving'
    ? 'translate(0 900) scale(1 1.028) translate(0 -900)'
    : 'translate(300 900) scale(1.065 1.028) translate(-300 -900)';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
  ${sharedDefs(pal)}
  <!-- 后发 -->
  ${hairBack(actor, look, pal)}
  <!-- 颈部：略加宽、下端被上提后的领口遮住，显得更短而有力 -->
  <path d="M260 320 C260 350 257 386 247 420 C277 440 323 440 353 420 C343 386 340 350 340 320 Z" fill="url(#skinG)" stroke="#89686a" stroke-opacity=".3" stroke-width="1.4"/>
  <path d="M267 338 C284 360 316 362 335 338 L332 372 C315 389 285 387 266 370 Z" fill="#76515b" opacity=".22"/>
  ${isChild ? '<path d="M269 393 Q300 408 331 393" fill="none" stroke="#d3a59a" stroke-width="2" opacity=".3"/>' : ''}
  <!-- 服装 -->
  <g transform="${clothingTransform}">
    ${clothing}
  </g>
  <!-- 头部 -->
  <g transform="${headTransform}">
    ${headMarkup(pal, look, cfg, isChild)}
    ${hairFront(actor, look, pal)}
    ${cfg.sweat ? sweatMarkup() : ''}
    ${isInstitution ? `<g opacity=".7">
      <path d="M228 302 C218 312 214 324 218 336" fill="none" stroke="#8e7d8a" stroke-width="1.8" opacity=".5" stroke-linecap="round"/>
      <path d="M373 305 C382 311 386 320 384 329" fill="none" stroke="#8e7d8a" stroke-width="1.6" opacity=".42" stroke-linecap="round"/>
    </g>` : ''}
  </g>
</svg>`;
}

export { DEFAULT_EXPRESSION as SPRITE_DEFAULT_EXPRESSIONS };

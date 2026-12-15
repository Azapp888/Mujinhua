#!/usr/bin/env node
/**
 * 《木槿与砚》火山方舟（Seedream）生图脚本
 * ==========================================================================
 * 用法：
 *   npm run generate:assets -- --dry-run
 *   npm run generate:assets -- --dry-run --only=bg_title,fangjin_teen
 *   npm run generate:assets -- --only=bg_title
 *   npm run generate:assets                    # 生成全部 31 项（14 背景 + 17 立绘）
 *
 * 说明：
 * - 仅开发期 Node 脚本使用；前端运行时零 AI 调用，dist 不包含任何密钥。
 * - 配置来自项目根 .env（手写解析）与进程环境变量；process.env 优先。
 * - 密钥只放进请求头，绝不打印，也不出现在报告、图片或日志中。
 * - 流程：6 张基础锚点 → 2 张终局造型 → 9 张表情差分 → 14 张背景（title 优先）。
 *   立绘差分引用其基础锚点，背景引用 title 作为配色/光影风格参考；
 *   只有配置了 VOLCENGINE_IMAGE_BASE_URL 且参考图已存在、本轮未失败时才发送 image 数组。
 * - 任一失败（网络/超时/HTTP/审核/空结果/解析失败/图片处理失败）都不会中断批次：
 *   保留同名已有文件；若不存在则生成简单渐变/SVG 占位并记录 fallback。
 * - 每次运行都会把结果写入 public/assets/generate-report.json（dry-run 写 skipped 计划）。
 */
import { access, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');

export const DEFAULT_MODEL = 'doubao-seedream-5-5-261028';
export const DEFAULT_ENDPOINT = 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
export const DEFAULT_TIMEOUT_MS = 180000;
export const REPORT_VERSION = 1;
export const REPORT_REL_PATH = 'public/assets/generate-report.json';
const REPORT_PATH = path.join(PROJECT_ROOT, 'public', 'assets', 'generate-report.json');

const BG_SIZE = { width: 1080, height: 1920 };
const SPRITE_SIZE = { width: 720, height: 1080 };

/* ──────────────────────────── 风格与提示词 ──────────────────────────── */

const BG_STYLE =
  '竖屏9:16构图，统一电影感叙事插画，墨青、暖金、木槿胭脂配色，柔和逆光，细腻光影与场景质感。';
const SPRITE_STYLE =
  '竖屏9:16构图，统一电影感叙事插画，墨青、暖金、木槿胭脂配色，柔和逆光，细腻人物与服饰纹理。';
const NO_NEGATIVE = '画面无文字、水印、logo、血迹、电击器械与坠落画面。';

const bgPrompt = (body) => `${body}${BG_STYLE}${NO_NEGATIVE}`;
const spritePrompt = (body) => `${body}${SPRITE_STYLE}${NO_NEGATIVE}`;

/*
 * 立绘顺序：6 基础锚点 → 2 终局造型 → 9 表情差分。
 * 角色锚点：方槿——黑褐微长碎发、偏瘦、沉静隐忍；方砚（阿砚）——黑发、冷白清秀、小五岁。
 */
const SPRITE_DEFS = [
  // ── 基础锚点：方槿 teen / work / patient ──
  {
    id: 'fangjin_teen',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261001,
    references: [],
    body: '少年方槿（约十五六岁）：黑褐微长碎发被风轻轻吹乱，身形偏瘦，眉眼沉静隐忍。穿洗得发白的旧校服外套与白衬衫，领口略松，双肩微微绷紧像在护住什么，双手自然垂在身侧。单人全身立绘，透明背景，正面站立，居中完整入画，头顶与脚底留出空隙；柔和逆光在发梢与肩线勾出暖金轮廓。',
  },
  {
    id: 'fangjin_work',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261011,
    references: [],
    body: '青年方槿（二十岁出头）：黑褐微长碎发，身形清瘦，眼神温和而坚韧，带着早熟的疲惫。穿深青灰衬衫外套，袖口挽到小臂，内搭浅色旧T恤，衣角有细密褶皱，站姿沉稳，右手自然垂落。单人全身立绘，透明背景，正面微侧，居中完整入画；柔和逆光勾出暖金轮廓。',
  },
  {
    id: 'fangjin_patient',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261021,
    references: [],
    body: '戒同所时期的方槿（二十二岁）：黑褐微长碎发略短而凌乱，面色苍白，瘦削，嘴唇抿紧，眼神隐忍而倔强。穿宽大单薄的灰白病号服，领口松垮，袖口露出手腕上一圈淡淡的淤青，双手抱臂像在强撑。单人全身立绘，透明背景，正面站立，居中完整入画；冷青环境光中留一点微弱暖金；不出现束缚具与器械细节。',
  },
  // ── 基础锚点：方砚 child / school / injured ──
  {
    id: 'fangyan_child',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261101,
    references: [],
    body: '童年方砚（约十岁）：黑发柔软微乱，冷白皮肤，五官清秀，眼睛大而清澈，脸颊带一点自然的柔软红晕。穿洗得发旧起球的米灰色圆领衫与深色短裤，袖口略大，双手轻轻攥着衣角，微微仰头，神情黏人又依赖。单人全身立绘，透明背景，正面站立，居中完整入画；柔和逆光，暖金轮廓。',
  },
  {
    id: 'fangyan_school',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261111,
    references: [],
    body: '高中时期的方砚（十七八岁）：黑发清利而柔软，冷白肤色，眉目清秀，眼里有少年人的明亮与倔强。穿敞开的深蓝校服外套，里面是浅色连帽衫，拉链半开，肩线清瘦，一只手插兜，微侧身看向镜头。单人全身立绘，透明背景，正面微侧，居中完整入画；柔和逆光，暖金轮廓。',
  },
  {
    id: 'fangyan_injured',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261121,
    references: [],
    body: '创伤后的方砚（十八岁）：黑发微乱失去光泽，脸色冷白近乎透明，眼下泛青，清秀的眉眼间藏着惊惧与戒备。穿宽大的灰蓝病号服，领口松散，手腕缠着薄纱布并透出淡淡淤青，一只手护在身前，像受惊后竖起尖刺。单人全身立绘，透明背景，正面站立，居中完整入画；冷青侧光，发丝边缘一点微暖。',
  },
  // ── 终局造型 ──
  {
    id: 'fangjin_return',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261031,
    references: ['fangjin_patient'],
    body: '终局归家时的方槿（二十二岁）：同一张脸，黑褐微长碎发凌乱地贴在额前，身形更加清瘦，脸色苍白憔悴，眼窝泛青，勉强挤出温柔的笑，眼里却盛满疲惫与不安。穿沾着风雨尘土的深色旧外套与衬衫，袖口磨损，双手无措地垂着。单人全身立绘，透明背景，正面站立，居中完整入画；身后柔和逆光，暖金与墨青交织，气质脆弱。',
  },
  {
    id: 'fangyan_leaving',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261131,
    references: ['fangyan_school'],
    body: '终局离开时的方砚（十八岁）：同一张脸，黑发被雨雾打湿，皮肤冷白，清秀的侧脸绷得很紧，眉眼冷硬，眼里压着恐惧、厌恶与决绝，没有回头。穿深灰长外套与冷色高领内搭，肩背笔直，一只手拉着贴有褪色贴纸的旧行李箱，脚步向前。单人全身立绘，透明背景，侧身面向画面外，居中完整入画；冷青雨夜色调，暖金路灯在发梢与箱棱勾边。',
  },
  // ── 表情 / 状态差分 ──
  {
    id: 'fangjin_teen_protective',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261002,
    references: ['fangjin_teen'],
    body: '少年方槿的守护差分：同一张脸、同一件旧校服。身体微微弓起向前，把身后护在臂弯与肩背之间，下颌收紧，眉头微蹙，眼神从隐忍转为坚定的护卫，一只手向后护住。单人全身立绘，透明背景，正面微侧，居中完整入画；柔和逆光，暖金轮廓。',
  },
  {
    id: 'fangjin_work_surprised',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261012,
    references: ['fangjin_work'],
    body: '青年方槿的惊讶差分：同一张脸、同一件深青灰衬衫外套与挽起的袖口。双眼微微睁大，眉毛抬起，嘴唇微张，整个人怔在原地，肩膀轻轻一颤。单人全身立绘，透明背景，正面微侧，居中完整入画；柔和逆光，暖金轮廓。',
  },
  {
    id: 'fangjin_patient_feigned',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261022,
    references: ['fangjin_patient'],
    body: '戒同所时期方槿假装痊愈的差分：同一张苍白瘦削的脸与灰白病号服。头偏向一侧，刻意躲开视线，眉头嫌恶地皱起，嘴唇向下一撇，下颌紧绷，交叠的手指却用力泛白，眼里压着演出来的厌恶与隐藏的痛楚。单人全身立绘，透明背景，正面微侧，居中完整入画；冷青色调，边光微暖；不出现照片文字与器械细节。',
  },
  {
    id: 'fangjin_return_broken',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261032,
    references: ['fangjin_return'],
    body: '终局方槿崩溃差分：同一张苍白憔悴的脸与沾着风雨的深色旧外套。肩膀止不住地发抖，眼眶通红湿润，泪水在眼里打转却强忍，眉宇因自责与绝望拧紧，一只手无力捂住胸口，另一只手垂落。单人全身立绘，透明背景，正面站立，居中完整入画；冷暗墨青中一丝凄暖逆光。',
  },
  {
    id: 'fangjin_return_empty',
    group: 'fangjin',
    kind: 'sprite',
    seed: 261033,
    references: ['fangjin_return'],
    body: '终局方槿空洞差分：同一张苍白憔悴的脸与深色旧外套。双眼失焦地望向远方，眼眸里没有光，嘴唇毫无血色地微张，眉头松开成一片死寂的茫然，双肩垮下，手臂软软垂着。单人全身立绘，透明背景，正面站立，居中完整入画；冷青灰调，发梢一点微弱暖金。',
  },
  {
    id: 'fangyan_child_cry',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261102,
    references: ['fangyan_child'],
    body: '童年方砚哭泣差分：同一张冷白清秀的小脸与洗旧的米灰色圆领衫。眼眶通红，大颗泪水滚落脸颊，鼻尖泛红，嘴唇委屈地瘪着，一只手用袖口胡乱擦泪，另一只手紧紧攥着衣角，仰起头不肯松手。单人全身立绘，透明背景，正面站立，居中完整入画；柔和逆光，暖金轮廓。',
  },
  {
    id: 'fangyan_school_confession',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261112,
    references: ['fangyan_school'],
    body: '高中方砚告白差分：同一张清秀的脸、深蓝校服外套与浅色连帽衫。微微仰脸靠近镜头，脸颊浮起薄红，眼睛明亮湿润，带着认真又忐忑的爱意，嘴唇轻启像刚说出藏在心里的话，一只手不自觉地攥紧衣摆。单人全身立绘，透明背景，正面微侧，居中完整入画；黄昏暖金与木槿胭脂柔光。',
  },
  {
    id: 'fangyan_school_frightened',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261113,
    references: ['fangyan_school'],
    body: '高中方砚受惊差分：同一张清秀的脸、深蓝校服外套与浅色连帽衫。脸色刷白，瞳孔微缩，眼睛睁大，嘴唇轻轻发抖，肩膀向内缩起，一只手慌乱地抬起护在额前，身体下意识想往后退。单人全身立绘，透明背景，正面微侧，居中完整入画；冷青色调压下来，发梢只余一点暖光。',
  },
  {
    id: 'fangyan_injured_angry',
    group: 'fangyan',
    kind: 'sprite',
    seed: 261122,
    references: ['fangyan_injured'],
    body: '创伤后方砚愤怒差分：同一张冷白消瘦的脸、灰蓝病号服与手腕薄纱布。眉头狠狠压低，眼神像受伤的小兽般锐利而充满厌恶，牙关紧咬，下颌绷紧，一只手用力向前甩开，既抗拒又防备。单人全身立绘，透明背景，正面微侧，居中完整入画；冷青侧光，轮廓一点微暖；不出现束缚具、血迹或器械细节。',
  },
];

/*
 * 背景顺序：title 优先（其余场景以 title 作为配色/光影参考），随后按剧情顺序。
 * 所有家暴 / 戒同所 / 天台画面均为意象化表达；背景不含人物（rooftop 仅远景背影剪影）。
 */
const BG_DEFS = [
  {
    id: 'title',
    seed: 262001,
    references: [],
    body: '小说标题底图：黄昏与夜雨交界的旧窗前，一枝盛放的木槿花斜探入画，窗台上放着一方旧砚与半干的毛笔；窗外湿润青石巷灯火朦胧，雨丝细密，墨青暗部透出暖金窗光与木槿胭脂色花瓣，宁静怅惘，上方留出标题空间。',
  },
  {
    id: 'home_dusk',
    seed: 262002,
    references: ['title'],
    body: '黄昏的旧屋客厅：木桌、竹椅与半开的木窗，暖金斜光穿过窗棂落在地上，尘埃在光里浮动；木桌一角放着一方旧砚，院中木槿的枝叶探进窗沿，陈设简朴清贫，留出人物站位，画面中不出现人物。',
  },
  {
    id: 'home_night',
    seed: 262003,
    references: ['title'],
    body: '雨夜里的旧屋：昏黄灯泡下木质家具投出拉长的阴影，墙上一道压迫性的暗影，翻倒的木椅与散落的旧报纸，门外雨声淅沥，窗玻璃爬满水痕；压抑用阴影与空椅表现，画面中不出现人物与冲突伤口。',
  },
  {
    id: 'school_gate',
    seed: 262004,
    references: ['title'],
    body: '放学后的老校门口：铁艺校门与砖墙斜映在秋日余晖里，梧桐叶落在人行道，远处教学楼轮廓与暖橙晚霞，少年们散去后的空荡校门，怀旧而温煦。',
  },
  {
    id: 'workshop',
    seed: 262005,
    references: ['title'],
    body: '老街清晨的修理铺：半卷的卷帘门内摆着旧钟表、收音机与工具，木架上的零件错落，晨光从门口斜铺到工作台，空气里浮着细小尘埃，墨青阴影泛着暖金，安静朴素、有烟火气。',
  },
  {
    id: 'rain_room',
    seed: 262006,
    references: ['title'],
    body: '雨夜里狭小的出租屋：单人床、旧书桌与一盏暖黄台灯，桌上摊着课本和一只搪瓷杯，玻璃窗上雨痕纵横，窗外城市灯火晕成模糊光斑；墨青清冷里台灯圈出一小片暖金的安稳，留出床前人物站位。',
  },
  {
    id: 'riverside',
    seed: 262007,
    references: ['title'],
    body: '傍晚河岸与一墙盛放的木槿花：粉胭脂与暖白花朵在晚风中轻摇，河面映着橘粉紫的晚霞碎光，远处城市轮廓温柔，花瓣随风飘落，青春、心动而短暂的美。',
  },
  {
    id: 'home_confront',
    seed: 262008,
    references: ['title'],
    body: '傍晚旧屋的门口：母亲的怒意化作半开门后一道高高压下的剪影，翻倒的椅子与散落在地的旧相框，暖光被门缝切成锋利的亮线，屋内阴影浓重，气氛紧绷如弦；纯意象表现，不出现人物面容与肢体冲突。',
  },
  {
    id: 'alley_night',
    seed: 262009,
    references: ['title'],
    body: '雨夜的窄巷：湿漉漉的青石板反射昏黄路灯与远处招牌的暖光，屋檐滴水连成细线，巷子深处一片墨青，尽头透出一点模糊的橘色光晕，安静潮湿、带着未知的压迫感。',
  },
  {
    id: 'facility_corridor',
    seed: 262010,
    references: ['title'],
    body: '冷白的漫长走廊：两侧是一扇扇紧闭的灰白房门，头顶灯管发出冷青白光，其中一盏微微闪烁，地面反光如镜，空无一人，透视线向深处收窄，冰冷规整、令人窒息。',
  },
  {
    id: 'facility_room',
    seed: 262011,
    references: ['title'],
    body: '冷白的空房间：一张窄床铺着灰白床单，一把空椅子，高处小窗透进一线冷光，墙面素净，灯光惨白泛青，门外走廊的微光从门缝渗入，安静得发冷，不出现人物与器械。',
  },
  {
    id: 'return_home',
    seed: 262012,
    references: ['title'],
    body: '初秋旧屋餐厅：木桌上有两只碗筷和一方旧砚，一旁是打包到一半的行李箱与纸箱，空椅子，窗外木槿枝摇曳，淡金斜光穿过窗棂，尘埃在光里浮动，寂寥却留着有人生活过的痕迹，画面中不出现人物。',
  },
  {
    id: 'street_rain',
    seed: 262013,
    references: ['title'],
    body: '雨夜旧街：一辆亮着红色尾灯的公交车在雨雾中渐渐远去，湿润路面倒映暖橙与胭脂色车灯，路旁候车亭与一只孤零零的行李箱，无清晰人脸，雨丝斜落，冷青夜色里一抹暖光，离别与远行的气息。',
  },
  {
    id: 'rooftop',
    seed: 262014,
    references: ['title'],
    body: '灰白空旷的天台：铅灰云层低垂，宽阔的水泥地面与金属栏杆向画面深处延伸，风中飘落衣角与几片木槿花瓣，远处是朦胧的城市剪影，灰白天空大面积留白；无人物的空景，无少年背影，无攀爬、坠落或危险动作，克制安静悲伤。',
  },
];

function makeSpriteItem(def) {
  const outputRelDir = 'public/assets/images/sprites';
  const urlDir = 'assets/images/sprites';
  return {
    id: def.id,
    group: def.group,
    kind: def.kind,
    filename: `${def.id}.webp`,
    prompt: spritePrompt(def.body),
    seed: def.seed,
    references: def.references,
    width: SPRITE_SIZE.width,
    height: SPRITE_SIZE.height,
    relPath: `${outputRelDir}/${def.id}.webp`,
    urlPath: `${urlDir}/${def.id}.webp`,
    absPath: path.join(PROJECT_ROOT, outputRelDir, `${def.id}.webp`),
  };
}

function makeBgItem(def) {
  const outputRelDir = 'public/assets/images/bg';
  const urlDir = 'assets/images/bg';
  return {
    id: def.id,
    group: 'scene',
    kind: 'background',
    filename: `bg_${def.id}.webp`,
    prompt: bgPrompt(def.body),
    seed: def.seed,
    references: def.references,
    width: BG_SIZE.width,
    height: BG_SIZE.height,
    relPath: `${outputRelDir}/bg_${def.id}.webp`,
    urlPath: `${urlDir}/bg_${def.id}.webp`,
    absPath: path.join(PROJECT_ROOT, outputRelDir, `bg_${def.id}.webp`),
  };
}

/** 资产计划（与 src/assets-manifest.js 对齐）：先立绘锚点/终局/差分，再背景。 */
export const ASSET_PLAN = Object.freeze([...SPRITE_DEFS.map(makeSpriteItem), ...BG_DEFS.map(makeBgItem)]);
const ITEM_BY_ID = new Map(ASSET_PLAN.map((item) => [item.id, item]));

/** --only 可同时接受资产 id 与输出文件名（去扩展名），例如 title / bg_title、fangjin_teen。 */
const SELECTOR_MAP = new Map();
for (const item of ASSET_PLAN) {
  SELECTOR_MAP.set(item.id, item.id);
  SELECTOR_MAP.set(item.filename.replace(/\.webp$/i, ''), item.id);
}

export const ASSET_SELECTORS = Object.freeze({
  ids: ASSET_PLAN.map((item) => item.id),
  aliases: ASSET_PLAN.filter((item) => item.kind === 'background').map((item) => item.filename.replace(/\.webp$/i, '')),
});

/* ──────────────────────────── 配置：.env / 环境变量 / CLI ──────────────────────────── */

/** 手写解析 .env 文本（KEY=VALUE、导出前缀、引号、行内注释、CRLF/BOM）。 */
export function parseDotEnv(content) {
  const out = {};
  const lines = String(content ?? '').replace(/^\uFEFF/, '').split(/\r?\n/);
  for (let raw of lines) {
    let line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (/^export\s+/i.test(line)) line = line.replace(/^export\s+/i, '').trim();
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    let value = line.slice(eq + 1).trim();
    const quote = value[0];
    if ((quote === '"' || quote === "'") && value.length >= 2) {
      const end = value.lastIndexOf(quote);
      if (end > 0) {
        value = value.slice(1, end);
        if (quote === '"') {
          value = value
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/\\"/g, '"')
            .replace(/\\\\/g, '\\');
        }
      }
    } else {
      const commentAt = value.search(/\s#/);
      if (commentAt !== -1) value = value.slice(0, commentAt).trim();
    }
    out[key] = value;
  }
  return out;
}

/** 进程环境变量（只要存在即优先，哪怕为空串）优先于 .env 文件。 */
function pickEnv(processEnv, fileEnv, name) {
  if (Object.prototype.hasOwnProperty.call(processEnv, name) && processEnv[name] !== undefined) {
    return String(processEnv[name]);
  }
  if (Object.prototype.hasOwnProperty.call(fileEnv, name) && fileEnv[name] !== undefined) {
    return String(fileEnv[name]);
  }
  return undefined;
}

function parseBoolFlag(value) {
  return ['1', 'true', 'yes', 'on'].includes(String(value ?? '').trim().toLowerCase());
}

function parseCliArgs(argv) {
  const parsed = { dryRun: false, only: undefined, help: false, unknown: [] };
  const list = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < list.length; i += 1) {
    const arg = String(list[i]);
    if (arg === '--dry-run') parsed.dryRun = true;
    else if (arg === '--help' || arg === '-h') parsed.help = true;
    else if (arg.startsWith('--only=')) parsed.only = arg.slice('--only='.length);
    else if (arg === '--only') {
      const next = list[i + 1];
      if (next !== undefined && !String(next).startsWith('--')) {
        parsed.only = String(next);
        i += 1;
      } else {
        parsed.only = '';
      }
    } else parsed.unknown.push(arg);
  }
  return parsed;
}

/** 把 CLI 选择器 / VOLCENGINE_ONLY 解析为计划条目（保留计划顺序）。 */
export function selectItems(onlyValue) {
  const raw = String(onlyValue ?? '').trim();
  if (!raw) return { selected: [...ASSET_PLAN], unknown: [] };
  const tokens = raw
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const wantedIds = new Set();
  const unknown = [];
  for (const token of tokens) {
    const id = SELECTOR_MAP.get(token) || SELECTOR_MAP.get(token.toLowerCase());
    if (id) wantedIds.add(id);
    else unknown.push(token);
  }
  const selected = ASSET_PLAN.filter((item) => wantedIds.has(item.id));
  return { selected, unknown };
}

export function resolveConfig({ argv = process.argv.slice(2), processEnv = process.env, fileEnv = {} } = {}) {
  const cli = parseCliArgs(argv);
  const errors = [];
  const warnings = [];
  for (const arg of cli.unknown) warnings.push(`忽略未知参数：${arg}`);

  const dryRun = cli.dryRun || parseBoolFlag(pickEnv(processEnv, fileEnv, 'VOLCENGINE_DRY_RUN'));

  const keyRaw = pickEnv(processEnv, fileEnv, 'VOLCENGINE_API_KEY');
  const apiKey = String(keyRaw ?? '').trim();
  const model = String(pickEnv(processEnv, fileEnv, 'VOLCENGINE_MODEL_ID') ?? '').trim() || DEFAULT_MODEL;
  const endpointRaw = String(pickEnv(processEnv, fileEnv, 'VOLCENGINE_ENDPOINT') ?? '').trim() || DEFAULT_ENDPOINT;

  let endpoint = endpointRaw;
  try {
    const parsedUrl = new URL(endpointRaw);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      errors.push('VOLCENGINE_ENDPOINT 必须是 http(s) 地址');
    }
  } catch {
    errors.push('VOLCENGINE_ENDPOINT 不是合法的 URL');
  }

  const baseRaw = String(pickEnv(processEnv, fileEnv, 'VOLCENGINE_IMAGE_BASE_URL') ?? '').trim();
  let imageBaseUrl = null;
  if (baseRaw) {
    try {
      const u = new URL(baseRaw);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') {
        warnings.push('VOLCENGINE_IMAGE_BASE_URL 不是 http(s) 地址，已忽略，参考图不发送');
      } else {
        u.search = '';
        u.hash = '';
        imageBaseUrl = u.href.endsWith('/') ? u.href : `${u.href}/`;
      }
    } catch {
      warnings.push('VOLCENGINE_IMAGE_BASE_URL 不是合法 URL，已忽略，参考图不发送');
    }
  }

  let timeoutMs = DEFAULT_TIMEOUT_MS;
  const timeoutRaw = pickEnv(processEnv, fileEnv, 'VOLCENGINE_TIMEOUT_MS');
  if (timeoutRaw !== undefined && String(timeoutRaw).trim() !== '') {
    const n = Number(timeoutRaw);
    if (Number.isFinite(n) && n >= 1000) timeoutMs = Math.round(n);
    else warnings.push(`VOLCENGINE_TIMEOUT_MS 无效（${String(timeoutRaw).trim()}），使用默认 ${DEFAULT_TIMEOUT_MS}ms`);
  }

  const onlySource = cli.only !== undefined ? cli.only : pickEnv(processEnv, fileEnv, 'VOLCENGINE_ONLY');
  const { selected, unknown } = selectItems(onlySource);
  if (unknown.length) warnings.push(`未知的 --only 选择器（已忽略）：${unknown.join(', ')}`);
  if (String(onlySource ?? '').trim() && selected.length === 0) {
    errors.push(`--only / VOLCENGINE_ONLY 没有匹配到任何资产；可用 id：${ASSET_SELECTORS.ids.join(', ')}`);
  }

  return {
    help: cli.help,
    dryRun,
    apiKey,
    model,
    endpoint,
    endpointDisplay: sanitizeEndpoint(endpointRaw),
    imageBaseUrl,
    imageBaseDisplay: imageBaseUrl ? sanitizeEndpoint(imageBaseUrl) : null,
    timeoutMs,
    onlyRaw: String(onlySource ?? '').trim(),
    selected,
    warnings,
    errors,
  };
}

export function sanitizeEndpoint(endpoint) {
  try {
    const u = new URL(endpoint);
    u.username = '';
    u.password = '';
    u.search = '';
    u.hash = '';
    return u.href;
  } catch {
    return '(invalid endpoint)';
  }
}

/* ──────────────────────────── 请求尺寸与模型能力 ──────────────────────────── */

/**
 * 请求给 Seedream 的尺寸（最终再经 sharp 输出 1080×1920 背景 / 720×1080 立绘）：
 * - 统一请求 1440×2560（9:16，3,686,400 像素），不直接请求 1080×1920，
 *   避免低于最小边 / 最小像素限制（2026-12-15 实测 doubao-seedream-5-5-261028
 *   以 1440×2560 返回 HTTP 200 与 data[0].b64_json）。
 * - Seedream 5.5：显式宽高总像素范围 [1280×720, 2880×2880]，宽高比 [1/16, 16]，1440×2560 合法。
 * - Seedream 5.0 flash / pro / lite：最小总像素 2560×1440 = 3,686,400，1440×2560 恰为下限，合法。
 * - 生成结果统一由 sharp 缩放/裁切：背景 cover → 1080×1920 WebP；立绘 → 720×1080 WebP。
 */
export function getRequestSize(model) {
  void model;
  return '1440x2560';
}

/** 启动时校验请求尺寸是否落在目标模型家族的官方约束内（宽高比 + 总像素范围）。 */
export function validateRequestSize(model, size) {
  const match = /^(\d{2,5})x(\d{2,5})$/.exec(String(size ?? '').trim());
  if (!match) return { ok: false, reason: `尺寸格式应为 宽x高，收到 ${size}` };
  const width = Number(match[1]);
  const height = Number(match[2]);
  const total = width * height;
  const ratio = width / height;
  const m = String(model ?? '').toLowerCase();
  let minTotal = 512 * 512;
  let maxTotal = 4096 * 4096;
  let family = '通用';
  if (/seedream-5-5/.test(m)) {
    family = 'Seedream 5.5';
    minTotal = 1280 * 720;
    maxTotal = 2880 * 2880;
  } else if (/seedream-5-0-(flash|lite|pro)/.test(m)) {
    family = 'Seedream 5.0';
    minTotal = 2560 * 1440;
    maxTotal = 2048 * 2048 * 1.1025;
  } else if (/seedream-4/.test(m)) {
    family = 'Seedream 4.x';
    minTotal = 1280 * 720;
    maxTotal = 4096 * 4096;
  } else if (/seedream-3/.test(m)) {
    family = 'Seedream 3.x';
    minTotal = 512 * 512;
    maxTotal = 2048 * 2048;
    if (width > 2048 || height > 2048) {
      return { ok: false, reason: `${family} 单边不得超过 2048 像素（当前 ${width}x${height}）；请改用 Seedream 5.5 / 5.0 模型` };
    }
  }
  if (ratio < 1 / 16 || ratio > 16) {
    return { ok: false, reason: `${family} 宽高比 ${ratio.toFixed(4)} 超出 [1/16, 16]` };
  }
  if (total < minTotal || total > maxTotal) {
    return {
      ok: false,
      reason: `${family} 总像素 ${total} 超出允许范围 [${minTotal}, ${Math.floor(maxTotal)}]`,
    };
  }
  return { ok: true, width, height, total, ratio, family };
}

function supportsNativeRgba(model) {
  return /seedream-5-5/i.test(String(model ?? ''));
}

/* ──────────────────────────── 参考图与请求体 ──────────────────────────── */

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function referenceUrl(imageBaseUrl, refItem) {
  // imageBaseUrl 指向部署后的 public/ 根目录；refItem.urlPath 形如 assets/images/sprites/x.webp
  return new URL(refItem.urlPath, imageBaseUrl).href;
}

/**
 * 解析某条目可用的参考图 URL。
 * refItem 不存在 / 参考图本地文件不存在 / 本轮该参考图生成失败（failed_fallback）→ 跳过该参考图。
 */
async function collectReferenceUrls(item, { imageBaseUrl, resultsById }) {
  const wanted = Array.isArray(item.references) ? item.references : [];
  if (!wanted.length || !imageBaseUrl) return [];
  const urls = [];
  for (const refId of wanted) {
    const refItem = ITEM_BY_ID.get(refId);
    if (!refItem) continue;
    const prior = resultsById?.get(refId);
    if (prior && prior.status !== 'generated') continue;
    if (!(await fileExists(refItem.absPath))) continue;
    urls.push(referenceUrl(imageBaseUrl, refItem));
  }
  return urls;
}

/** 构造单次图片生成请求体（不包含任何密钥）。 */
export function buildRequestBody(item, { model, requestSize, referenceUrls = [] }) {
  const body = {
    model,
    prompt: item.prompt,
    size: requestSize,
    response_format: 'b64_json',
    watermark: false,
    seed: item.seed,
  };
  if (item.kind === 'sprite' && supportsNativeRgba(model)) {
    // Seedream 5.5 原生 RGBA：透明背景 + PNG 输出，便于保留立绘 alpha；
    // 其他模型 / 接入点不附带这些字段，若返回不透明图由 sharp 做 cover 裁切并在报告标记 opaque。
    body.background = 'transparent';
    body.output_format = 'png';
  }
  if (referenceUrls.length) body.image = referenceUrls;
  return body;
}

/* ──────────────────────────── 错误处理与脱敏 ──────────────────────────── */

function shorten(text, max = 500) {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

export function redactSecrets(text, apiKey) {
  let out = String(text ?? '');
  const key = String(apiKey ?? '');
  if (key) out = out.split(key).join('***');
  out = out.replace(/Bearer\s+[A-Za-z0-9._~+\/-]+=*/gi, 'Bearer ***');
  out = out.replace(/Authorization\s*[:=]\s*[^\s,;"'}]+/gi, 'Authorization: ***');
  return out;
}

function describeError(error) {
  if (!error) return '未知错误';
  if (typeof error === 'string') return error;
  const msg = error.message || String(error);
  if (error.code && !String(msg).includes(String(error.code))) return `${msg}（${error.code}）`;
  return msg;
}

function extractApiError(payload) {
  if (!payload || typeof payload !== 'object') return '';
  const err = payload.error ?? payload;
  if (typeof err === 'string') return shorten(err, 400);
  if (err && typeof err === 'object') {
    const code = err.code ?? err.type ?? '';
    const message = err.message ?? err.msg ?? '';
    if (code || message) return shorten([code, message].filter(Boolean).join(' | '), 400);
  }
  return '';
}

/* ──────────────────────────── 网络调用 ──────────────────────────── */

/**
 * 调用图片生成接口，返回原始图片字节（Buffer）。
 * 兼容 data[0].b64_json 与 data[0].url；任何异常都抛出可读错误，由调用方降级。
 */
export async function callImageApi({ endpoint, apiKey, body, timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = fetch }) {
  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new Error(`请求超时（${timeoutMs}ms）`);
    }
    throw new Error(`网络请求失败：${describeError(error?.cause ?? error)}`);
  }

  let rawText = '';
  try {
    rawText = await response.text();
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new Error(`读取响应超时（${timeoutMs}ms）`);
    }
    throw new Error(`读取响应失败：${describeError(error)}`);
  }

  let json = null;
  try {
    json = rawText ? JSON.parse(rawText) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    const detail = extractApiError(json) || shorten(rawText, 240) || response.statusText || '空响应';
    throw new Error(`HTTP ${response.status}：${detail}`);
  }
  if (!json || typeof json !== 'object') {
    throw new Error('响应解析失败：响应体不是合法 JSON');
  }
  if (json.error) {
    throw new Error(`接口返回错误：${extractApiError(json) || '未知错误'}`);
  }

  const first = Array.isArray(json.data) ? json.data[0] : null;
  if (!first || typeof first !== 'object') {
    throw new Error('响应解析失败：data 为空或缺少第一张图片');
  }
  if (first.error) {
    throw new Error(`图片未生成（可能为审核未通过）：${extractApiError({ error: first.error }) || '未知错误'}`);
  }

  const b64 = typeof first.b64_json === 'string' ? first.b64_json.trim() : '';
  if (b64) {
    const cleaned = b64.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '').replace(/\s+/g, '');
    const buffer = Buffer.from(cleaned, 'base64');
    if (!buffer || buffer.length < 32) throw new Error('响应解析失败：b64_json 解码为空');
    return buffer;
  }

  const url = typeof first.url === 'string' ? first.url.trim() : '';
  if (url) return downloadImage(url, timeoutMs, fetchImpl);

  throw new Error('响应解析失败：data[0] 缺少 b64_json 或 url');
}

/** 下载 URL 形式的结果图；不向第三方下载地址发送 Authorization。 */
async function downloadImage(url, timeoutMs, fetchImpl = fetch) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('下载生成结果失败：返回的图片 URL 无效');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('下载生成结果失败：图片 URL 协议不受支持');
  }

  let response;
  try {
    response = await fetchImpl(parsed.href, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new Error(`下载生成结果超时（${timeoutMs}ms）`);
    }
    throw new Error(`下载生成结果失败：${describeError(error?.cause ?? error)}`);
  }
  if (!response.ok) throw new Error(`下载生成结果失败：HTTP ${response.status}`);

  let arrayBuffer;
  try {
    arrayBuffer = await response.arrayBuffer();
  } catch (error) {
    throw new Error(`读取生成结果失败：${describeError(error)}`);
  }
  if (!arrayBuffer || arrayBuffer.byteLength < 32) {
    throw new Error('下载生成结果失败：内容为空');
  }
  return Buffer.from(arrayBuffer);
}

/* ──────────────────────────── 图片处理（sharp） ──────────────────────────── */

/**
 * 将原始生成图转换为目标 WebP：
 * - 背景：cover 裁切到 1080×1920，压平为不透明，quality 88。
 * - 立绘：检测真实 alpha（stats.isOpaque / metadata.hasAlpha）。
 *     含透明像素 → contain 放入 720×1080 透明画布，保留 alpha，输出带 alpha 的 WebP；
 *     不含透明像素 → cover 居中裁切到 720×1080，移除 alpha，并在结果中标记 opaque: true。
 * 返回 { buffer, opaque }，其中背景 opaque 为 undefined。
 */
export async function processImage(item, sourceBuffer) {
  if (!Buffer.isBuffer(sourceBuffer) || sourceBuffer.length < 32) {
    throw new Error('图片处理失败：源图片为空');
  }
  const meta = await sharp(sourceBuffer, { failOn: 'error' }).metadata();
  if (!meta?.width || !meta?.height) throw new Error('图片处理失败：未能识别图片尺寸');

  if (item.kind === 'background') {
    const buffer = await sharp(sourceBuffer, { failOn: 'error' })
      .rotate()
      .resize(item.width, item.height, { fit: 'cover', position: 'centre' })
      .flatten({ background: '#081013' })
      .webp({ quality: 88, effort: 4 })
      .toBuffer();
    const outMeta = await sharp(buffer).metadata();
    if (outMeta.width !== item.width || outMeta.height !== item.height) {
      throw new Error(`图片处理失败：背景输出尺寸 ${outMeta.width}x${outMeta.height} 不符`);
    }
    return { buffer, opaque: undefined };
  }

  const hasAlpha = Boolean(meta.hasAlpha);
  let alphaIsOpaque = true;
  if (hasAlpha) {
    try {
      const stats = await sharp(sourceBuffer, { failOn: 'error' }).stats();
      alphaIsOpaque = stats.isOpaque === undefined ? false : Boolean(stats.isOpaque);
    } catch {
      alphaIsOpaque = false;
    }
  }
  const opaque = !hasAlpha || alphaIsOpaque;

  let pipeline = sharp(sourceBuffer, { failOn: 'error' }).rotate();
  if (opaque) {
    pipeline = pipeline
      .resize(item.width, item.height, { fit: 'cover', position: 'centre' })
      .removeAlpha();
  } else {
    pipeline = pipeline
      .ensureAlpha()
      .resize(item.width, item.height, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      });
  }
  const buffer = await pipeline.webp({ quality: 90, alphaQuality: 100, effort: 4 }).toBuffer();
  const outMeta = await sharp(buffer).metadata();
  if (outMeta.width !== item.width || outMeta.height !== item.height) {
    throw new Error(`图片处理失败：立绘输出尺寸 ${outMeta.width}x${outMeta.height} 不符`);
  }
  return { buffer, opaque };
}

async function writeAssetAtomic(targetPath, buffer) {
  await mkdir(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp-${process.pid}-${Date.now()}`;
  try {
    await writeFile(tmpPath, buffer);
    await rename(tmpPath, targetPath);
  } catch (error) {
    await rm(tmpPath, { force: true }).catch(() => {});
    throw error;
  }
}

/* ──────────────────────────── 占位兜底（渐变 / SVG → WebP） ──────────────────────────── */

const BG_PLACEHOLDER_PALETTES = {
  title: ['#0b2026', '#1f4a50', '#d4887b'],
  home_dusk: ['#3a2c25', '#8b6246', '#f0c38a'],
  home_night: ['#0b1018', '#1d2838', '#4a4f5a'],
  school_gate: ['#1c3140', '#436173', '#e3b16f'],
  workshop: ['#1b3038', '#41616a', '#c7a77a'],
  rain_room: ['#0c1924', '#223849', '#7d5b53'],
  riverside: ['#2b355f', '#775983', '#f1978f'],
  home_confront: ['#1a1418', '#4a2b2b', '#c98b6b'],
  alley_night: ['#07151c', '#122e38', '#df9a54'],
  facility_corridor: ['#6d8c8e', '#a6bfbd', '#d9e5df'],
  facility_room: ['#718d8e', '#a8c0bc', '#d6e2dc'],
  return_home: ['#27333a', '#647471', '#bdb59e'],
  street_rain: ['#101e2c', '#2c4254', '#d28b62'],
  rooftop: ['#63767f', '#9baeb0', '#e3e0d4'],
};

export function buildPlaceholderSvg(item) {
  if (item.kind === 'background') {
    const [c1, c2, c3] = BG_PLACEHOLDER_PALETTES[item.id] || ['#0b2026', '#1f4a50', '#d4887b'];
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${item.width}" height="${item.height}" viewBox="0 0 1080 1920">`,
      '<defs>',
      '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">',
      `<stop offset="0" stop-color="${c1}"/><stop offset="0.55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/>`,
      '</linearGradient>',
      '<radialGradient id="h" cx="0.5" cy="0.42" r="0.55">',
      `<stop offset="0" stop-color="${c3}" stop-opacity="0.5"/><stop offset="1" stop-color="${c3}" stop-opacity="0"/>`,
      '</radialGradient>',
      '</defs>',
      '<rect width="1080" height="1920" fill="url(#g)"/>',
      '<rect width="1080" height="1920" fill="url(#h)"/>',
      '<path d="M0 1380 C260 1240 420 1300 600 1220 C780 1140 920 1240 1080 1180 L1080 1920 L0 1920 Z" fill="#000000" opacity="0.22"/>',
      '<circle cx="540" cy="800" r="260" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="3"/>',
      '</svg>',
    ].join('');
  }
  const accent = item.group === 'fangyan' ? '#d9a3a6' : '#d4a373';
  const base = item.group === 'fangyan' ? '#1b2532' : '#16262b';
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${item.width}" height="${item.height}" viewBox="0 0 720 1080">`,
    '<defs>',
    '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
    `<stop offset="0" stop-color="${accent}" stop-opacity="0.72"/><stop offset="1" stop-color="${base}" stop-opacity="0.88"/>`,
    '</linearGradient>',
    '</defs>',
    `<ellipse cx="360" cy="430" rx="230" ry="360" fill="${accent}" opacity="0.14"/>`,
    '<path d="M150 1080 C140 830 160 690 285 640 C305 630 320 610 322 570 L398 570 C400 610 415 630 435 640 C560 690 580 830 570 1080 Z" fill="url(#g)" opacity="0.86"/>',
    '<ellipse cx="360" cy="440" rx="118" ry="142" fill="url(#g)" opacity="0.9"/>',
    '</svg>',
  ].join('');
}

/**
 * 失败降级：同名文件已存在 → 原样保留，记录 fallback:'local-placeholder'；
 * 不存在 → 生成简单渐变/SVG 占位 WebP，记录 fallback:'generated-placeholder'。
 * 返回 { fallback, fallbackError? }。
 */
export async function ensureFallback(item, targetPath = item.absPath) {
  if (await fileExists(targetPath)) {
    return { fallback: 'local-placeholder' };
  }
  try {
    const svg = buildPlaceholderSvg(item);
    const buffer = await sharp(Buffer.from(svg))
      .resize(item.width, item.height, { fit: 'fill' })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
    await writeAssetAtomic(targetPath, buffer);
    return { fallback: 'generated-placeholder' };
  } catch (error) {
    return { fallback: 'none', fallbackError: `简单占位也未能生成：${describeError(error)}` };
  }
}

/* ──────────────────────────── 报告 ──────────────────────────── */

function summarize(results) {
  const summary = { total: results.length, generated: 0, failed_fallback: 0, skipped: 0 };
  for (const r of results) {
    if (r.status === 'generated') summary.generated += 1;
    else if (r.status === 'failed_fallback') summary.failed_fallback += 1;
    else if (r.status === 'skipped') summary.skipped += 1;
  }
  return summary;
}

async function writeReport(report) {
  await mkdir(path.dirname(REPORT_PATH), { recursive: true });
  const tmpPath = `${REPORT_PATH}.tmp-${process.pid}`;
  const text = `${JSON.stringify(report, null, 2)}\n`;
  try {
    await writeFile(tmpPath, text, 'utf8');
    await rename(tmpPath, REPORT_PATH);
  } catch (error) {
    await rm(tmpPath, { force: true }).catch(() => {});
    throw error;
  }
}

/* ──────────────────────────── 控制台输出 ──────────────────────────── */

function printHelp() {
  console.log(
    [
      '《木槿与砚》火山方舟 Seedream 生图脚本',
      '',
      '用法：',
      '  npm run generate:assets -- --dry-run [--only=id1,id2]',
      '  npm run generate:assets -- --only=bg_title',
      '  npm run generate:assets',
      '',
      '参数：',
      '  --dry-run           不调用 API、不保存图片；只打印计划并把 skipped 计划写入报告。',
      '  --only=<选择器>     仅处理指定资产（逗号分隔）。接受资产 id 或输出文件名（不含 .webp），',
      '                      例如 title 与 bg_title 等价；也支持 VOLCENGINE_ONLY 环境变量。',
      '  --help, -h          显示本帮助。',
      '',
      '环境变量（项目根 .env 或进程环境变量，后者优先）：',
      '  VOLCENGINE_API_KEY、VOLCENGINE_MODEL_ID、VOLCENGINE_ENDPOINT、',
      '  VOLCENGINE_IMAGE_BASE_URL、VOLCENGINE_ONLY、VOLCENGINE_DRY_RUN、VOLCENGINE_TIMEOUT_MS',
      '',
      `资产 id（共 ${ASSET_PLAN.length} 项）：`,
      `  立绘：${ASSET_PLAN.filter((i) => i.kind === 'sprite').map((i) => i.id).join(', ')}`,
      `  背景：${ASSET_PLAN.filter((i) => i.kind === 'background').map((i) => i.id).join(', ')}`,
    ].join('\n'),
  );
}

/* ──────────────────────────── 主流程 ──────────────────────────── */

export async function main(argv = process.argv.slice(2), processEnv = process.env) {
  const dotenvPath = path.join(PROJECT_ROOT, '.env');
  let fileEnv = {};
  let dotenvExists = false;
  try {
    fileEnv = parseDotEnv(await readFile(dotenvPath, 'utf8'));
    dotenvExists = true;
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      console.warn(`读取项目根 .env 失败（${error?.code || 'unknown'}），仅使用进程环境变量。`);
    }
  }

  const cfg = resolveConfig({ argv, processEnv, fileEnv });

  if (cfg.help) {
    printHelp();
    return 0;
  }

  for (const warning of cfg.warnings) console.warn(`提示：${warning}`);
  if (cfg.errors.length) {
    for (const err of cfg.errors) console.error(`配置错误：${err}`);
    return 1;
  }

  // 启动时校验请求尺寸（按模型家族）
  const requestSize = getRequestSize(cfg.model);
  const sizeCheck = validateRequestSize(cfg.model, requestSize);
  if (!sizeCheck.ok) {
    console.error(`配置错误：请求尺寸 ${requestSize} 对模型 ${cfg.model} 不合法（${sizeCheck.reason}）。`);
    return 1;
  }

  console.log('《木槿与砚》素材生成');
  console.log(`  .env：${dotenvExists ? '已读取项目根 .env（进程环境变量优先）' : '未找到（使用默认值与进程环境变量；可先复制 .env.example 为 .env）'}`);
  console.log(`  API Key：${cfg.apiKey ? '已配置（不显示）' : '未配置'}`);
  console.log(`  模型：${cfg.model}`);
  console.log(`  接口：${cfg.endpointDisplay}`);
  console.log(`  请求尺寸：${requestSize}（${sizeCheck.family}，总像素 ${sizeCheck.total}，9:16 校验通过）`);
  console.log(`  参考图基底：${cfg.imageBaseUrl ? cfg.imageBaseDisplay : '未配置（仅文字提示词 + 固定 seed）'}`);
  console.log(`  超时：${cfg.timeoutMs}ms`);
  console.log(`  模式：${cfg.dryRun ? 'DRY-RUN（不调用 API、不保存图片）' : '实际生成（将调用 API 并覆盖同名 WebP）'}`);
  console.log(`  选中：${cfg.selected.length}/${ASSET_PLAN.length} 项${cfg.onlyRaw ? `（--only=${cfg.onlyRaw}）` : ''}`);
  console.log(`  报告：${REPORT_REL_PATH}`);

  if (!cfg.dryRun && !cfg.apiKey) {
    console.error('未检测到 VOLCENGINE_API_KEY。请复制 .env.example 为 .env 并填写密钥，或先运行：npm run generate:assets -- --dry-run');
    return 1;
  }

  const report = {
    version: REPORT_VERSION,
    generatedAt: new Date().toISOString(),
    model: cfg.model,
    endpoint: cfg.endpointDisplay,
    requestSize,
    dryRun: cfg.dryRun,
    results: [],
  };

  // ── dry-run：只输出计划摘要并写入 skipped 结果 ──
  if (cfg.dryRun) {
    console.log('\n── DRY-RUN 计划（不调用 API；仅输出并把计划写入报告） ──');
    for (let i = 0; i < cfg.selected.length; i += 1) {
      const item = cfg.selected[i];
      const refs = item.references || [];
      let refNote = '无';
      if (refs.length) {
        if (!cfg.imageBaseUrl) {
          refNote = `${refs.join(', ')}（未配置 VOLCENGINE_IMAGE_BASE_URL，仅用文字+seed）`;
        } else {
          const urls = await collectReferenceUrls(item, { imageBaseUrl: cfg.imageBaseUrl, resultsById: new Map() });
          refNote = `${refs.join(', ')} → ${urls.length ? urls.join(', ') : '参考图本地文件尚不存在，本次仅用文字+seed'}`;
        }
      }
      console.log(
        `\n[${String(i + 1).padStart(2, '0')}/${cfg.selected.length}] ${item.id} · ${item.kind} · group=${item.group}`,
      );
      console.log(`  输出：${item.relPath}（最终 ${item.width}x${item.height}；请求 size=${requestSize}）`);
      console.log(`  seed：${item.seed}`);
      console.log(`  参考图：${refNote}`);
      console.log(`  提示词（${item.prompt.length} 字）：${item.prompt}`);
      report.results.push({
        id: item.id,
        group: item.group,
        kind: item.kind,
        status: 'skipped',
        file: item.relPath,
        reason: 'dry-run',
        seed: item.seed,
        references: item.references,
        requestSize,
        prompt: item.prompt,
      });
    }
    report.summary = summarize(report.results);
    report.generatedAt = new Date().toISOString();
    try {
      await writeReport(report);
    } catch (error) {
      console.error(`写入报告失败：${describeError(error)}`);
      return 1;
    }
    console.log(
      `\ndry-run 完成：共 ${report.results.length} 项（skipped=${report.summary.skipped}）。未调用任何 API，未写入任何图片；计划摘要已写入 ${REPORT_REL_PATH}。`,
    );
    return 0;
  }

  // ── 实际生成：逐项调用，单项失败不影响批次 ──
  console.log(`\n开始生成 ${cfg.selected.length} 项（失败项保留占位并继续下一项）...`);
  const resultsById = new Map();
  let reportWriteFailed = false;

  for (let i = 0; i < cfg.selected.length; i += 1) {
    const item = cfg.selected[i];
    console.log(`\n[${i + 1}/${cfg.selected.length}] ${item.id}（${item.kind}）`);
    let result;
    try {
      const referenceUrls = await collectReferenceUrls(item, { imageBaseUrl: cfg.imageBaseUrl, resultsById });
      const body = buildRequestBody(item, { model: cfg.model, requestSize, referenceUrls });
      console.log(
        `  请求：model=${cfg.model} size=${requestSize} seed=${item.seed}` +
          `${referenceUrls.length ? ` image=${referenceUrls.length} 张` : ''}${body.background ? ' background=transparent' : ''}`,
      );
      const source = await callImageApi({
        endpoint: cfg.endpoint,
        apiKey: cfg.apiKey,
        body,
        timeoutMs: cfg.timeoutMs,
      });
      const processed = await processImage(item, source);
      await writeAssetAtomic(item.absPath, processed.buffer);
      result = {
        id: item.id,
        group: item.group,
        kind: item.kind,
        status: 'generated',
        file: item.relPath,
        seed: item.seed,
        references: item.references,
        requestSize,
        width: item.width,
        height: item.height,
      };
      if (processed.opaque !== undefined) result.opaque = processed.opaque;
      console.log(
        `  成功 → ${item.relPath}` +
          (processed.opaque === true
            ? '（返回图不含透明通道：已 cover 裁切并标记 opaque:true）'
            : processed.opaque === false
              ? '（已保留 alpha）'
              : ''),
      );
    } catch (rawError) {
      const message = shorten(redactSecrets(describeError(rawError), cfg.apiKey), 600);
      let fb;
      try {
        fb = await ensureFallback(item);
      } catch (fallbackError) {
        fb = { fallback: 'none', fallbackError: describeError(fallbackError) };
      }
      result = {
        id: item.id,
        group: item.group,
        kind: item.kind,
        status: 'failed_fallback',
        file: item.relPath,
        seed: item.seed,
        references: item.references,
        requestSize,
        error: message,
        fallback: fb.fallback,
      };
      if (fb.fallbackError) result.fallbackError = shorten(redactSecrets(fb.fallbackError, cfg.apiKey), 300);
      console.error(`  失败 → fallback=${fb.fallback}；原因：${message}`);
    }

    resultsById.set(item.id, result);
    report.results.push(result);
    report.summary = summarize(report.results);
    report.generatedAt = new Date().toISOString();
    try {
      await writeReport(report);
    } catch (error) {
      reportWriteFailed = true;
      console.error(`写入报告失败：${describeError(error)}`);
    }
  }

  report.summary = summarize(report.results);
  report.generatedAt = new Date().toISOString();
  if (!reportWriteFailed) {
    try {
      await writeReport(report);
    } catch (error) {
      reportWriteFailed = true;
      console.error(`写入最终报告失败：${describeError(error)}`);
    }
  }

  const { generated, failed_fallback: failed, total } = report.summary;
  console.log(
    `\n生成完成：共 ${total} 项，成功 ${generated}，失败降级 ${failed}。报告：${REPORT_REL_PATH}` +
      (failed ? '（失败项已保留占位；详见报告 error / fallback 字段）' : ''),
  );
  return failed > 0 || reportWriteFailed ? 1 : 0;
}

/* ──────────────────────────── 入口 ──────────────────────────── */

function isDirectRun() {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return path.resolve(entry) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  main().then(
    (code) => {
      process.exitCode = typeof code === 'number' ? code : 0;
    },
    (error) => {
      // 理论上主流程已逐项兜底；此处只处理极端未捕获错误，且仍做密钥脱敏。
      console.error(`脚本异常终止：${shorten(redactSecrets(describeError(error), process.env.VOLCENGINE_API_KEY), 500)}`);
      process.exitCode = 1;
    },
  );
}

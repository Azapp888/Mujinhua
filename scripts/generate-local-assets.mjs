#!/usr/bin/env node
/**
 * 《木槿与砚》本地美术素材生成器（零外部 API，纯 SVG → sharp → WebP/PNG）
 * ----------------------------------------------------------------------
 * 产物（相对 game/）：
 *   public/assets/images/bg/bg_<id>.webp          14 张，1080×1920，WebP q80 effort5
 *   public/assets/images/sprites/<name>.webp      17 张，720×1080，WebP q85 alphaQuality95 effort5（透明）
 *   public/assets/icons/icon-192.png 等 4 个 PNG   180 / 192 / 512
 *   public/assets/local-generation-report.json    生成清单（generatedAt / backgrounds / sprites / icons）
 *
 * 用法：
 *   node scripts/generate-local-assets.mjs                 生成全部
 *   node scripts/generate-local-assets.mjs --only=bg:title
 *   node scripts/generate-local-assets.mjs --only=sprite:fangjin_return
 *   node scripts/generate-local-assets.mjs --only=icons
 *   node scripts/generate-local-assets.mjs --only=bg:rooftop,bg:home_confront
 *   （--only 可重复或逗号分隔；可混用 bg:<id> / sprite:<name> / icons）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BACKGROUND_IDS, buildBackgroundSvg } from './art/backgrounds.mjs';
import { buildSpriteSvg } from './art/sprites.mjs';
import { buildIconSvg, ICON_FILES } from './art/icons.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const BG_DIR = path.join(PUBLIC_DIR, 'assets', 'images', 'bg');
const SPRITE_DIR = path.join(PUBLIC_DIR, 'assets', 'images', 'sprites');
const ICON_DIR = path.join(PUBLIC_DIR, 'assets', 'icons');
const REPORT_PATH = path.join(PUBLIC_DIR, 'assets', 'local-generation-report.json');

const BG_SIZE = { width: 1080, height: 1920 };
const BG_WEBP = { quality: 80, effort: 5 };
const SPRITE_SIZE = { width: 720, height: 1080 };
const SPRITE_WEBP = { quality: 85, alphaQuality: 95, effort: 5 };

/** 17 张立绘：name（输出文件名）→ buildSpriteSvg(actor, look, expression) */
const SPRITE_BUILDERS = [
  // 基础 6
  { name: 'fangjin_teen', actor: 'fangjin', look: 'teen', expression: 'default' },
  { name: 'fangjin_work', actor: 'fangjin', look: 'work', expression: 'default' },
  { name: 'fangjin_patient', actor: 'fangjin', look: 'patient', expression: 'default' },
  { name: 'fangyan_child', actor: 'fangyan', look: 'child', expression: 'default' },
  { name: 'fangyan_school', actor: 'fangyan', look: 'school', expression: 'default' },
  { name: 'fangyan_injured', actor: 'fangyan', look: 'injured', expression: 'default' },
  // 差分 11
  { name: 'fangjin_teen_protective', actor: 'fangjin', look: 'teen', expression: 'protective' },
  { name: 'fangjin_work_surprised', actor: 'fangjin', look: 'work', expression: 'surprised' },
  { name: 'fangjin_patient_feigned', actor: 'fangjin', look: 'patient', expression: 'feigned' },
  { name: 'fangjin_return', actor: 'fangjin', look: 'return', expression: 'default' },
  { name: 'fangjin_return_broken', actor: 'fangjin', look: 'return', expression: 'broken' },
  { name: 'fangjin_return_empty', actor: 'fangjin', look: 'return', expression: 'empty' },
  { name: 'fangyan_child_cry', actor: 'fangyan', look: 'child', expression: 'cry' },
  { name: 'fangyan_school_confession', actor: 'fangyan', look: 'school', expression: 'confession' },
  { name: 'fangyan_school_frightened', actor: 'fangyan', look: 'school', expression: 'frightened' },
  { name: 'fangyan_injured_angry', actor: 'fangyan', look: 'injured', expression: 'angry' },
  { name: 'fangyan_leaving', actor: 'fangyan', look: 'leaving', expression: 'default' },
];

const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

function usage() {
  console.log('用法: node scripts/generate-local-assets.mjs [--only=bg:<id>|sprite:<name>|icons][,...]');
  console.log(`  背景 id (${BACKGROUND_IDS.length}): ${BACKGROUND_IDS.join(', ')}`);
  console.log(`  立绘 name (${SPRITE_BUILDERS.length}): ${SPRITE_BUILDERS.map((s) => s.name).join(', ')}`);
}

function parseArgs(argv) {
  const jobs = [];
  let onlyMode = false;
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    }
    if (!arg.startsWith('--only=')) {
      console.error(`[error] 未知参数: ${arg}`);
      usage();
      process.exit(1);
    }
    onlyMode = true;
    for (const raw of arg.slice('--only='.length).split(',')) {
      const token = raw.trim();
      if (!token) continue;
      if (token === 'icons') {
        if (!jobs.some((j) => j.type === 'icons')) jobs.push({ type: 'icons' });
      } else if (token.startsWith('bg:')) {
        const id = token.slice(3);
        if (!BACKGROUND_IDS.includes(id)) {
          console.error(`[error] 未知背景 id: ${id}`);
          console.error(`可用: ${BACKGROUND_IDS.join(', ')}`);
          process.exit(1);
        }
        jobs.push({ type: 'bg', id });
      } else if (token.startsWith('sprite:')) {
        const name = token.slice('sprite:'.length);
        if (!SPRITE_BUILDERS.some((s) => s.name === name)) {
          console.error(`[error] 未知立绘 name: ${name}`);
          console.error(`可用: ${SPRITE_BUILDERS.map((s) => s.name).join(', ')}`);
          process.exit(1);
        }
        jobs.push({ type: 'sprite', name });
      } else {
        console.error(`[error] 未知 --only 目标: ${token}（应为 bg:<id> / sprite:<name> / icons）`);
        usage();
        process.exit(1);
      }
    }
  }
  if (!onlyMode) {
    for (const id of BACKGROUND_IDS) jobs.push({ type: 'bg', id });
    for (const s of SPRITE_BUILDERS) jobs.push({ type: 'sprite', name: s.name });
    jobs.push({ type: 'icons' });
  }
  // 去重
  const seen = new Set();
  return jobs.filter((j) => {
    const key = j.type === 'bg' ? `bg:${j.id}` : j.type === 'sprite' ? `sprite:${j.name}` : 'icons';
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function generateBackground(id) {
  const svg = buildBackgroundSvg(id);
  const out = path.join(BG_DIR, `bg_${id}.webp`);
  await sharp(Buffer.from(svg), { density: 72 })
    .resize(BG_SIZE.width, BG_SIZE.height, { fit: 'fill' })
    .removeAlpha()
    .webp(BG_WEBP)
    .toFile(out);
  return out;
}

async function generateSprite(def) {
  const svg = buildSpriteSvg(def.actor, def.look, def.expression);
  const out = path.join(SPRITE_DIR, `${def.name}.webp`);
  await sharp(Buffer.from(svg), { density: 72 })
    .resize(SPRITE_SIZE.width, SPRITE_SIZE.height, { fit: 'fill' })
    .webp(SPRITE_WEBP) // sharp 保留 SVG 的 alpha 通道，alphaQuality 控制透明边缘质量
    .toFile(out);
  return out;
}

async function generateIcons() {
  const outs = [];
  for (const icon of ICON_FILES) {
    const svg = buildIconSvg(icon.kind);
    const out = path.join(ICON_DIR, icon.name);
    await sharp(Buffer.from(svg), { density: 72 })
      .resize(icon.size, icon.size, { fit: 'fill' })
      .png({ compressionLevel: 9 })
      .toFile(out);
    outs.push(out);
  }
  return outs;
}

/** 读取磁盘上的真实文件元数据，保证报告与产物一致（--only 运行时其余条目也照实列出） */
async function describe(file, extra) {
  try {
    const stat = fs.statSync(file);
    if (!stat.size) return null;
    const meta = await sharp(file).metadata();
    return {
      ...extra,
      file: rel(file),
      width: meta.width,
      height: meta.height,
      format: meta.format,
      bytes: stat.size,
      hasAlpha: Boolean(meta.hasAlpha),
    };
  } catch {
    return null;
  }
}

async function buildReport() {
  const backgrounds = [];
  for (const id of BACKGROUND_IDS) {
    const entry = await describe(path.join(BG_DIR, `bg_${id}.webp`), { id });
    if (entry) backgrounds.push(entry);
  }
  const sprites = [];
  for (const def of SPRITE_BUILDERS) {
    const entry = await describe(path.join(SPRITE_DIR, `${def.name}.webp`), {
      name: def.name,
      actor: def.actor,
      look: def.look,
      expression: def.expression,
    });
    if (entry) sprites.push(entry);
  }
  const icons = [];
  for (const icon of ICON_FILES) {
    const entry = await describe(path.join(ICON_DIR, icon.name), {
      name: icon.name,
      purpose: icon.purpose,
      maskable: icon.kind === 'maskable',
    });
    if (entry) icons.push(entry);
  }
  return { generatedAt: new Date().toISOString(), backgrounds, sprites, icons };
}

async function main() {
  const jobs = parseArgs(process.argv.slice(2));
  const fullRun = jobs.length === BACKGROUND_IDS.length + SPRITE_BUILDERS.length + 1;
  fs.mkdirSync(BG_DIR, { recursive: true });
  fs.mkdirSync(SPRITE_DIR, { recursive: true });
  fs.mkdirSync(ICON_DIR, { recursive: true });

  const t0 = Date.now();
  for (const job of jobs) {
    if (job.type === 'bg') {
      const out = await generateBackground(job.id);
      console.log(`  bg      ${rel(out)}`);
    } else if (job.type === 'sprite') {
      const out = await generateSprite(SPRITE_BUILDERS.find((s) => s.name === job.name));
      console.log(`  sprite  ${rel(out)}`);
    } else if (job.type === 'icons') {
      for (const out of await generateIcons()) console.log(`  icon    ${rel(out)}`);
    }
  }

  const report = await buildReport();
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log('\n── 背景（1080×1920 WebP q80 effort5）──');
  let bgBytes = 0;
  for (const b of report.backgrounds) {
    bgBytes += b.bytes;
    console.log(`  ${b.id.padEnd(18)} ${b.width}×${b.height}  ${String(b.format).toUpperCase()}  ${kb(b.bytes)}`);
  }
  console.log(`  背景合计: ${report.backgrounds.length} 张, ${kb(bgBytes)}`);

  console.log('\n── 立绘（720×1080 WebP q85 alphaQuality95 effort5，透明）──');
  let spBytes = 0;
  for (const s of report.sprites) {
    spBytes += s.bytes;
    console.log(`  ${s.name.padEnd(28)} ${s.width}×${s.height}  alpha=${s.hasAlpha}  ${kb(s.bytes)}`);
  }
  console.log(`  立绘合计: ${report.sprites.length} 张, ${kb(spBytes)}`);

  console.log('\n── 图标（PNG）──');
  let icBytes = 0;
  for (const i of report.icons) {
    icBytes += i.bytes;
    console.log(`  ${i.name.padEnd(26)} ${i.width}×${i.height}  ${String(i.format).toUpperCase()}  ${kb(i.bytes)}`);
  }
  console.log(`  图标合计: ${report.icons.length} 个, ${kb(icBytes)}`);
  console.log(`\n报告: ${rel(REPORT_PATH)}  （用时 ${((Date.now() - t0) / 1000).toFixed(1)}s，本次生成 ${jobs.length} 项任务）`);

  // 校验（全量运行时必须完整、尺寸正确、立绘带 alpha）
  const problems = [];
  if (fullRun) {
    if (report.backgrounds.length !== BACKGROUND_IDS.length) problems.push(`背景数量 ${report.backgrounds.length}/${BACKGROUND_IDS.length}`);
    if (report.sprites.length !== SPRITE_BUILDERS.length) problems.push(`立绘数量 ${report.sprites.length}/${SPRITE_BUILDERS.length}`);
    if (report.icons.length !== ICON_FILES.length) problems.push(`图标数量 ${report.icons.length}/${ICON_FILES.length}`);
  }
  for (const b of report.backgrounds) if (b.width !== BG_SIZE.width || b.height !== BG_SIZE.height) problems.push(`${b.file} 尺寸 ${b.width}×${b.height}`);
  for (const s of report.sprites) {
    if (s.width !== SPRITE_SIZE.width || s.height !== SPRITE_SIZE.height) problems.push(`${s.file} 尺寸 ${s.width}×${s.height}`);
    if (!s.hasAlpha) problems.push(`${s.file} 丢失 alpha 通道`);
  }
  for (const i of report.icons) {
    const expect = ICON_FILES.find((f) => f.name === i.name)?.size;
    if (i.width !== expect || i.height !== expect) problems.push(`${i.file} 尺寸 ${i.width}×${i.height}`);
  }
  if (problems.length) {
    console.error(`\n[校验失败] ${problems.join('；')}`);
    process.exit(1);
  }
  console.log('[校验通过] 文件存在、非空、尺寸与 alpha 均符合预期。');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const DIST = path.join(ROOT, 'dist');
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');
const countFiles = (...parts) => fs.readdirSync(path.join(ROOT, ...parts)).filter((name) =>
  fs.statSync(path.join(ROOT, ...parts, name)).isFile());

const {
  BACKGROUNDS, SPRITES, BGM, ASSET_COUNTS,
} = await import(pathToFileURL(path.join(ROOT, 'src', 'assets-manifest.js')).href);

function walkFiles(dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walkFiles(full));
    else if (entry.isFile()) found.push(full);
  }
  return found;
}

const SECRET_PATTERNS = [
  ['Ark API key', /ark-[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4,12}){3,6}/g],
  ['Bearer credential', /Bearer\s+[A-Za-z0-9._~+/-]{20,}=*/g],
  ['sk-style credential', /sk-[A-Za-z0-9_-]{20,}/g],
];

function findSecrets(text, label) {
  const hits = [];
  for (const [kind, pattern] of SECRET_PATTERNS) {
    pattern.lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
      hits.push(`${label}: ${kind} (${match[0].slice(0, 6)}…)`);
    }
  }
  return hits;
}

test('素材清单：14 背景、17 立绘、6 BGM 的 id 与计数一致', () => {
  assert.equal(Object.keys(BACKGROUNDS).length, 14);
  assert.equal(Object.keys(BGM).length, 6);
  assert.deepEqual(ASSET_COUNTS, { backgrounds: 14, sprites: 17, bgm: 6 });
  const sprites = [];
  for (const [actor, cfg] of Object.entries(SPRITES)) {
    assert.ok(cfg.name && cfg.seal, `${actor} 缺少角色元信息`);
    for (const [look, lookCfg] of Object.entries(cfg.looks)) {
      assert.ok(lookCfg.base.endsWith('.webp'), `${actor}:${look} base 应为 webp`);
      sprites.push(lookCfg.base);
      for (const [expression, file] of Object.entries(lookCfg.expressions)) {
        assert.ok(file.endsWith('.webp'), `${actor}:${look}:${expression} 应为 webp`);
        sprites.push(file);
      }
    }
  }
  assert.equal(sprites.length, 17);
  assert.equal(new Set(sprites).size, 17);
});

test('14 张背景：文件齐备、恰为清单内 14 张、均为 1080×1920 WebP', async () => {
  const dir = path.join(PUBLIC, 'assets', 'images', 'bg');
  const expected = Object.values(BACKGROUNDS).map((cfg) => cfg.file).sort();
  const actual = countFiles('public', 'assets', 'images', 'bg').sort();
  assert.deepEqual(actual, expected, '背景目录应与清单严格一一对应');
  let total = 0;
  for (const [id, cfg] of Object.entries(BACKGROUNDS)) {
    const file = path.join(dir, cfg.file);
    assert.ok(fs.existsSync(file), `缺少背景 ${id}: ${cfg.file}`);
    const stat = fs.statSync(file);
    total += stat.size;
    assert.ok(stat.size > 10_000, `背景 ${id} 文件过小 (${stat.size}B)`);
    const meta = await sharp(file).metadata();
    assert.equal(meta.format, 'webp', `${id} 格式`);
    assert.equal(meta.width, 1080, `${id} 宽度`);
    assert.equal(meta.height, 1920, `${id} 高度`);
  }
  assert.ok(total > 1_000_000, `14 张背景合计体量异常: ${total}B`);
});

test('17 张立绘：文件齐备、恰为清单内 17 张、均为 720×1080 透明 WebP', async () => {
  const dir = path.join(PUBLIC, 'assets', 'images', 'sprites');
  const expectedSet = [];
  for (const cfg of Object.values(SPRITES)) {
    for (const lookCfg of Object.values(cfg.looks)) {
      expectedSet.push(lookCfg.base, ...Object.values(lookCfg.expressions));
    }
  }
  const actual = countFiles('public', 'assets', 'images', 'sprites').sort();
  assert.deepEqual(actual, [...expectedSet].sort(), '立绘目录应与清单严格一一对应');
  for (const name of expectedSet) {
    const file = path.join(dir, name);
    assert.ok(fs.existsSync(file), `缺少立绘 ${name}`);
    assert.ok(fs.statSync(file).size > 5_000, `立绘 ${name} 文件过小`);
    const meta = await sharp(file).metadata();
    assert.equal(meta.format, 'webp', `${name} 格式`);
    assert.equal(meta.width, 720, `${name} 宽度`);
    assert.equal(meta.height, 1080, `${name} 高度`);
    assert.equal(meta.hasAlpha, true, `${name} 必须保留 alpha 通道`);
  }
});

test('6 段 BGM 齐备且为有效体量的 MP3；4 个 PWA 图标为有效 PNG', async () => {
  const bgmDir = path.join(PUBLIC, 'assets', 'audio', 'bgm');
  const expectedBgm = Object.values(BGM).map((cfg) => cfg.file).sort();
  assert.equal(expectedBgm.length, 6);
  assert.deepEqual(countFiles('public', 'assets', 'audio', 'bgm').sort(), expectedBgm);
  let totalBgm = 0;
  for (const [name, cfg] of Object.entries(BGM)) {
    const file = path.join(bgmDir, cfg.file);
    const stat = fs.statSync(file);
    totalBgm += stat.size;
    assert.ok(stat.size > 100_000, `${name} 音频仅 ${stat.size}B`);
    const head = fs.readFileSync(file).subarray(0, 4);
    const isId3 = head.subarray(0, 3).toString('latin1') === 'ID3';
    const isFrameSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
    assert.ok(isId3 || isFrameSync, `${name} 缺少 MP3 帧/ID3 头`);
  }
  assert.ok(totalBgm > 2_000_000, `6 段 BGM 合计体量异常: ${totalBgm}B`);

  const iconDir = path.join(PUBLIC, 'assets', 'icons');
  const expectedIcons = {
    'icon-192.png': [192, 192],
    'icon-512.png': [512, 512],
    'icon-maskable-512.png': [512, 512],
    'apple-touch-icon.png': [180, 180],
  };
  assert.deepEqual(countFiles('public', 'assets', 'icons').sort(), Object.keys(expectedIcons).sort());
  for (const [name, [width, height]] of Object.entries(expectedIcons)) {
    const file = path.join(iconDir, name);
    assert.ok(fs.statSync(file).size > 10_000, `${name} 文件过小`);
    const meta = await sharp(file).metadata();
    assert.equal(meta.format, 'png', `${name} 格式`);
    assert.equal(meta.width, width, `${name} 宽度`);
    assert.equal(meta.height, height, `${name} 高度`);
  }
});

test('PWA manifest JSON 合法，字段与三个图标声明有效且本地文件可解析', async () => {
  const manifestPath = path.join(PUBLIC, 'manifest.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.name, '木槿与砚');
  assert.equal(manifest.short_name, '木槿与砚');
  assert.equal(manifest.lang, 'zh-CN');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.id, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.orientation, 'portrait-primary');
  assert.equal(manifest.background_color, '#081013');
  assert.equal(manifest.theme_color, '#111a1c');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length === 3);
  assert.equal(manifest.prefer_related_applications, false);
  for (const icon of manifest.icons) {
    assert.equal(typeof icon.src, 'string');
    assert.ok(icon.src.startsWith('assets/icons/'), `图标应为本地相对路径: ${icon.src}`);
    assert.equal(/^[a-z]+:\/\//i.test(icon.src), false, `图标不得为外链: ${icon.src}`);
    assert.equal(icon.type, 'image/png');
    assert.match(icon.sizes, /^\d+x\d+$/);
    const file = path.join(PUBLIC, ...icon.src.split('/'));
    assert.ok(fs.existsSync(file), `manifest 引用的图标不存在: ${icon.src}`);
    const [width, height] = icon.sizes.split('x').map(Number);
    const meta = await sharp(file).metadata();
    assert.equal(meta.format, 'png');
    assert.equal(meta.width, width);
    assert.equal(meta.height, height);
  }
  const bySize = new Map(manifest.icons.map((icon) => [icon.sizes, icon]));
  assert.ok(bySize.has('192x192'));
  assert.ok(bySize.has('512x512'));
  assert.equal(bySize.get('192x192').purpose, 'any');
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'maskable' && icon.sizes === '512x512'));
  const html = read('index.html');
  assert.match(html, /<link rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /<meta name="theme-color" content="#111a1c"/);
});

test('Service Worker 语法有效，含 install/fetch/activate 与带版本的缓存约定', () => {
  const scriptPath = path.join(PUBLIC, 'sw.js');
  const sw = read('public', 'sw.js');
  const syntax = spawnSync(process.execPath, ['--check', scriptPath], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(syntax.status, 0, `node --check public/sw.js 失败:\n${syntax.stderr}`);

  assert.match(sw, /self\.addEventListener\(\s*['"]install['"]/);
  assert.match(sw, /self\.addEventListener\(\s*['"]fetch['"]/);
  assert.match(sw, /self\.addEventListener\(\s*['"]activate['"]/);
  assert.match(sw, /const VERSION = ['"]v\d+\.\d+\.\d+['"];/);
  assert.match(sw, /const CACHE_PREFIX = ['"]mujin-yuyan-['"];/);
  assert.match(sw, /const CACHE_NAME = `\$\{CACHE_PREFIX\}\$\{VERSION\}`;/);
  for (const required of [
    './', './index.html', './manifest.webmanifest',
    './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/icons/icon-maskable-512.png',
  ]) {
    assert.ok(sw.includes(`'${required}'`), `预缓存列表缺少 ${required}`);
  }
  assert.match(sw, /self\.skipWaiting\(\)/);
  assert.match(sw, /self\.clients\.claim\(\)/);
  assert.match(sw, /caches\.keys\(\)/);
  assert.match(sw, /caches\.delete\(/);
  assert.match(sw, /key\.startsWith\(CACHE_PREFIX\)/);
});

test('.env.example 无密钥值；生图脚本、运行时代码与报告不含真实字面密钥', () => {
  const envExample = read('.env.example');
  const keyLine = envExample.match(/^VOLCENGINE_API_KEY=(.*)$/m);
  assert.ok(keyLine, '.env.example 应包含 VOLCENGINE_API_KEY 变量');
  assert.equal(keyLine[1].trim(), '', '.env.example 的 API Key 必须留空');
  for (const name of [
    'VOLCENGINE_MODEL_ID', 'VOLCENGINE_ENDPOINT', 'VOLCENGINE_IMAGE_BASE_URL',
    'VOLCENGINE_ONLY', 'VOLCENGINE_DRY_RUN', 'VOLCENGINE_TIMEOUT_MS',
  ]) {
    assert.match(envExample, new RegExp(`^${name}=`, 'm'), `.env.example 缺少 ${name}`);
  }

  const filesToScan = [
    '.env.example', 'README.md', 'index.html',
    path.join('scripts', 'generate-assets.mjs'),
    path.join('public', 'sw.js'), path.join('public', 'manifest.webmanifest'),
    path.join('public', 'assets', 'generate-report.json'),
    ...walkFiles(path.join(ROOT, 'src')),
  ];
  const hits = [];
  for (const relOrAbs of filesToScan) {
    const absolute = path.isAbsolute(relOrAbs) ? relOrAbs : path.join(ROOT, relOrAbs);
    const label = path.relative(ROOT, absolute).replaceAll('\\', '/');
    hits.push(...findSecrets(fs.readFileSync(absolute, 'utf8'), label));
  }
  assert.deepEqual(hits, [], `源码/文档中发现疑似真实字面密钥:\n${hits.join('\n')}`);

  // 运行时源码与构建图不应引用开发期生图变量或接口。
  const script = read('scripts', 'generate-assets.mjs');
  assert.match(script, /VOLCENGINE_API_KEY/, '生图脚本应只从环境/.env 读取 Key 变量');
  const runtimeFiles = [
    path.join(ROOT, 'index.html'),
    ...walkFiles(path.join(ROOT, 'src')),
    path.join(ROOT, 'public', 'sw.js'),
    path.join(ROOT, 'public', 'manifest.webmanifest'),
  ];
  for (const file of runtimeFiles) {
    const text = fs.readFileSync(file, 'utf8');
    assert.equal(text.includes('VOLCENGINE_API_KEY'), false, `运行时文件不应引用密钥变量: ${path.relative(ROOT, file)}`);
    assert.equal(text.includes('ark.cn-beijing.volces.com'), false, `运行时文件不应引用生图接口: ${path.relative(ROOT, file)}`);
  }
});

test('generate-assets.mjs 语法有效且全量 dry-run 可运行（不调用 API、不改图、恢复原报告）', () => {
  const scriptPath = path.join(ROOT, 'scripts', 'generate-assets.mjs');
  const reportPath = path.join(PUBLIC, 'assets', 'generate-report.json');
  const syntax = spawnSync(process.execPath, ['--check', scriptPath], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(syntax.status, 0, `node --check scripts/generate-assets.mjs 失败:\n${syntax.stderr}`);

  const originalReport = fs.readFileSync(reportPath);
  const imageDirs = [
    path.join(PUBLIC, 'assets', 'images', 'bg'),
    path.join(PUBLIC, 'assets', 'images', 'sprites'),
  ];
  const snapshot = () => imageDirs.flatMap((dir) => fs.readdirSync(dir).sort().map((name) => {
    const stat = fs.statSync(path.join(dir, name));
    return `${dir}|${name}|${stat.size}|${stat.mtimeMs}`;
  }));
  const beforeImages = snapshot();
  let run;
  try {
    run = spawnSync(process.execPath, [scriptPath, '--dry-run'], {
      cwd: ROOT,
      encoding: 'utf8',
      timeout: 60_000,
      maxBuffer: 4 * 1024 * 1024,
    });
    assert.equal(run.error, undefined, `dry-run 启动失败: ${run.error}`);
    assert.equal(run.status, 0, `dry-run 退出码 ${run.status}\nstdout:\n${run.stdout}\nstderr:\n${run.stderr}`);
    assert.match(run.stdout, /共 31 项/, 'dry-run 应列出 31 项计划');
    assert.match(run.stdout, /skipped=31/, '全量 dry-run 应跳过 31 项');
    assert.match(run.stdout, /未调用任何 API/);
    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    assert.equal(report.dryRun, true);
    assert.equal(report.requestSize, '1440x2560');
    assert.equal(report.summary.total, 31);
    assert.equal(report.summary.generated, 0);
    assert.equal(report.summary.failed_fallback, 0);
    assert.equal(report.summary.skipped, 31);
    assert.equal(report.results.length, 31);
    assert.ok(report.results.every((item) => item.status === 'skipped' && item.reason === 'dry-run'));
    assert.deepEqual(findSecrets(`${run.stdout}\n${run.stderr}\n${JSON.stringify(report)}`, 'dry-run output'), []);
  } finally {
    fs.writeFileSync(reportPath, originalReport);
  }
  assert.deepEqual(snapshot(), beforeImages, 'dry-run 不应改写或新增任何图片');
  assert.equal(fs.readFileSync(reportPath).equals(originalReport), true, 'dry-run 测试后应恢复原报告');
  if (run) {
    assert.match(run.stdout, /已配置（不显示）|未配置/, 'dry-run 应只报告 Key 是否配置，不打印 Key 本体');
  }
});

test('若 dist 已构建：产物齐备、无 .env/生图脚本/密钥，构建产物可扫描', () => {
  if (!fs.existsSync(DIST)) {
    console.log('dist 尚未构建，跳过 dist 安全扫描（先运行 npm run build）');
    return;
  }
  const files = walkFiles(DIST);
  assert.ok(files.length > 10, 'dist 内容异常稀少');
  const rel = files.map((file) => path.relative(DIST, file).replaceAll('\\', '/'));
  for (const required of ['index.html', 'sw.js', 'manifest.webmanifest', 'assets/icons/icon-192.png',
    'assets/icons/icon-512.png', 'assets/icons/icon-maskable-512.png']) {
    assert.ok(rel.includes(required), `dist 缺少 ${required}`);
  }
  assert.ok(rel.some((file) => file.startsWith('static/') && file.endsWith('.js')), 'dist 缺少 JS bundle');
  assert.ok(rel.some((file) => file.startsWith('static/') && file.endsWith('.css')), 'dist 缺少 CSS bundle');
  for (const file of rel) {
    assert.equal(/(^|\/)\.env(\.|$)/i.test(file), false, `dist 不应携带环境文件: ${file}`);
    assert.equal(/generate-assets|(^|\/)scripts(\/|$)/.test(file), false, `dist 不应携带开发脚本: ${file}`);
  }
  const textExt = /\.(?:html|js|mjs|css|json|webmanifest|svg|txt|xml|map)$/i;
  const hits = [];
  for (let index = 0; index < files.length; index += 1) {
    if (!textExt.test(files[index])) continue;
    const text = fs.readFileSync(files[index], 'utf8');
    hits.push(...findSecrets(text, `dist/${rel[index]}`));
    assert.equal(text.includes('VOLCENGINE_API_KEY'), false, `dist/${rel[index]} 引用了生图密钥变量`);
  }
  assert.deepEqual(hits, [], `dist 中发现疑似密钥:\n${hits.join('\n')}`);
});

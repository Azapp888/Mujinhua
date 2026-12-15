/* eslint-env serviceworker */
/**
 * 《木槿与砚》Service Worker（经典脚本，由 src/main.js 以 './sw.js' 注册）
 * ------------------------------------------------------------------
 * - 作用域跟随注册位置：根路径 / 或 GitHub Pages 子路径 /<repo>/ 均可。
 * - 所有缓存键都以 self.registration.scope 为基准解析相对路径，
 *   因此同一份 dist 放在任意子目录下都能命中自己作用域内的缓存。
 * - 导航请求：network-first，失败回退到已缓存的 index.html。
 * - 同源静态资源：stale-while-revalidate（先给缓存，同时后台更新）。
 * - 跨域请求、非 GET、Range 请求一律不拦截。
 * - 更新静态资源后请递增 VERSION，activate 会清理旧版本缓存。
 */
const VERSION = 'v1.0.0';
const CACHE_PREFIX = 'mujin-yuyan-';
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;

/** 作用域根（以 / 结尾），例如 https://user.github.io/mujin/game/ */
const SCOPE_URL = self.registration.scope;
const resolveInScope = (relPath) => new URL(relPath, SCOPE_URL).href;
const ROOT_URL = resolveInScope('./');
const INDEX_URL = resolveInScope('./index.html');

/**
 * 容错预缓存：核心壳 + 少量图标。
 * 不在此列全部背景/立绘/BGM（体积大且可能尚未生成），它们首次访问时进入运行时缓存。
 * 任一资源缺失或失败都不影响其余资源与 SW 安装。
 */
const PRECACHE_PATHS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
];

const STATIC_EXT_RE =
  /\.(?:css|js|mjs|json|webmanifest|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|mp3|wav|ogg|m4a|mp4|webm)$/i;

async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(
    PRECACHE_PATHS.map(async (relPath) => {
      const url = resolveInScope(relPath);
      try {
        const response = await fetch(new Request(url, { cache: 'reload' }));
        if (response && response.ok && response.status === 200) {
          await cache.put(url, response);
        }
      } catch (_error) {
        /* 单个资源不可用：忽略，不影响安装与其余资源 */
      }
    }),
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precache()
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        );
      } catch (_error) {
        /* 忽略清理失败，不阻塞激活 */
      }
      await self.clients.claim();
    })(),
  );
});

function isCacheableStatic(url, request) {
  // SW 自身与任意带查询参数的 API 风格路径不做静态缓存
  if (url.pathname.endsWith('/sw.js')) return false;
  if (STATIC_EXT_RE.test(url.pathname)) return true;
  // 没有扩展名但浏览器明确标记为静态资源类型时也缓存
  return ['style', 'script', 'image', 'font', 'audio', 'video', 'worker', 'manifest'].includes(
    request.destination,
  );
}

/** 导航：network-first → 缓存 index.html → 离线提示 */
async function handleNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  let networkResponse = null;
  try {
    networkResponse = await fetch(request);
    if (
      networkResponse &&
      networkResponse.ok &&
      networkResponse.status === 200 &&
      networkResponse.type === 'basic'
    ) {
      // 单页应用：始终把最新的壳写入 index.html 键，供任意路由离线回退
      cache.put(INDEX_URL, networkResponse.clone()).catch(() => {});
      return networkResponse;
    }
  } catch (_error) {
    /* 离线或网络失败：走下方缓存回退 */
  }

  const cached =
    (await cache.match(INDEX_URL, { ignoreSearch: true })) ||
    (await cache.match(ROOT_URL, { ignoreSearch: true }));
  if (cached) return cached;
  if (networkResponse) return networkResponse;

  return new Response(
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>离线 · 木槿与砚</title><body style="background:#081013;color:#f3e6cf;font-family:serif;text-align:center;padding:20vh 1.5rem"><h1>木槿与砚</h1><p>当前处于离线状态，且尚未缓存页面壳。</p><p>请联网打开一次后再试。</p></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

/** 静态资源：stale-while-revalidate */
async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (
        response &&
        response.ok &&
        response.status === 200 &&
        response.type === 'basic'
      ) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    // 后台刷新不阻塞本次响应；waitUntil 让 SW 在返回缓存后继续完成更新
    event.waitUntil(networkPromise);
    return cached;
  }

  const response = await networkPromise;
  if (response) return response;
  return new Response('', { status: 504, statusText: 'Gateway Timeout' });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_error) {
    return;
  }

  // 只处理同源请求；跨域（字体 CDN、外部 API、下载链接等）完全交给网络
  if (url.origin !== self.location.origin) return;

  // Range（音频/视频拖动、流式分段）不经过缓存层，避免缓存 206 片段
  if (request.headers.has('range')) return;

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (!isCacheableStatic(url, request)) return;
  event.respondWith(staleWhileRevalidate(event, request));
});

// Every request goes to the home server first. The saved copy is used only when
// the server cannot answer, so visitors never see a Cloudflare error page.

const ORIGIN_TIMEOUT_MS = 5000;
// After a failure, skip the server for a while so each file does not wait again
const RETRY_AFTER_MS = 20000;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Served-By': 'backup',
};

export function createHandler(manifest, { timeoutMs = ORIGIN_TIMEOUT_MS } = {}) {
  let downUntil = 0;

  return async function handle(request, env) {
    const url = new URL(request.url);
    const isRead = request.method === 'GET' || request.method === 'HEAD';
    // Lets us check the copy without stopping the server: curl -H 'X-Test-Backup: 1'
    const isTest = isRead && request.headers.get('X-Test-Backup') === '1';
    const isDemo = url.hostname.startsWith('pos-demo.');
    const saved = isRead && !isDemo && Object.hasOwn(manifest.files, url.pathname)
      ? manifest.files[url.pathname]
      : null;

    if (saved) {
      if (!isTest && Date.now() >= downUntil) {
        const response = await fromServer(request, env, timeoutMs);
        if (response && response.status < 500 && response.status !== 404) return response;
        // The proxy answers 404 when the site's container is missing, so the copy is used then
        // too. One missing file does not mean the server is down, so 404 does not pause it.
        if (response?.status !== 404) downUntil = Date.now() + RETRY_AFTER_MS;
      }
      return fromCopy(request, env, saved, manifest.csp);
    }

    // No copy exists, and a write must never be cut off or repeated: no timeout here
    const response = isTest ? null : await fromServer(request, env);
    const unreachable = !response || response.status >= 520;

    if (request.method === 'POST' && !isDemo && url.pathname === '/api/messages') {
      if (unreachable || [502, 503, 504].includes(response.status)) {
        return Response.json(
          { error: `The form is temporarily offline. Please email me at ${manifest.email} instead.` },
          { status: 503, headers: { ...SECURITY_HEADERS, 'Cache-Control': 'no-store' } },
        );
      }
      return response;
    }

    if (!unreachable) return response;
    if (isRead && (request.headers.get('Accept') || '').includes('text/html')) return offlinePage(isDemo);
    return new Response('Temporarily offline', {
      status: 503,
      headers: { ...SECURITY_HEADERS, 'Cache-Control': 'no-store' },
    });
  };
}

async function fromServer(request, env, timeoutMs) {
  let target = request;
  // ORIGIN is only set in local tests. On Cloudflare, fetch() already goes to the server.
  if (env.ORIGIN) {
    const url = new URL(request.url);
    target = new Request(env.ORIGIN + url.pathname + url.search, request);
  }

  // The timer covers the wait for an answer, not the download that follows
  const controller = new AbortController();
  const timer = timeoutMs && setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(target, { signal: controller.signal, redirect: 'manual' });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fromCopy(request, env, saved, csp) {
  const asset = await env.ASSETS.fetch(new URL(saved.file, request.url));
  const headers = new Headers({ ...SECURITY_HEADERS, 'Content-Type': saved.type });
  // Pages and content must refresh as soon as the server is back
  const isFresh = saved.type.startsWith('text/html') || saved.type.startsWith('application/json');
  headers.set('Cache-Control', isFresh ? 'no-store' : 'public, max-age=300');
  if (saved.type.startsWith('text/html') && csp) headers.set('Content-Security-Policy', csp);
  return new Response(request.method === 'HEAD' ? null : asset.body, { status: asset.status, headers });
}

function offlinePage(isDemo) {
  const title = isDemo ? 'The demo is temporarily offline' : 'This page is temporarily offline';
  const text = isDemo
    ? 'It runs on my own server, which cannot be reached right now. Screenshots and technical details are on my portfolio.'
    : 'It runs on my own server, which cannot be reached right now. Please try again later.';
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f0f1a;color:#f1f5f9;font-family:system-ui,sans-serif}
main{max-width:440px;padding:24px}
h1{font-size:1.6rem;line-height:1.25;margin:0 0 12px}
p{color:#a9b2c3;line-height:1.6;margin:0 0 24px}
a{display:inline-block;background:#fff;color:#0f0f1a;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600}
</style>
</head>
<body><main><h1>${title}</h1><p>${text}</p><a href="https://farrazhadyan.my.id/">View my portfolio</a></main></body>
</html>`;
  return new Response(html, {
    status: 503,
    headers: {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      'Cache-Control': 'no-store',
      'Retry-After': '600',
    },
  });
}

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' mailto:; img-src 'self' data: blob:; font-src 'self' https://fonts.gstatic.com data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self'; connect-src 'self'; upgrade-insecure-requests",
};

const STRIP = [
  'x-github-request-id',
  'x-served-by',
  'x-fastly-request-id',
  'via',
  'x-cache',
  'x-cache-hits',
  'age',
  'x-timer',
  'x-github-oidc',
];

const PAGE_403 = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="robots" content="noindex"/><meta name="theme-color" content="#123b33"/><link rel="icon" href="/mark.svg"/><title>Access denied | Forensics Solutions</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/><style>:root{--green:#103b32;--ink:#172e26;--paper:#f8f7f1;--rule:#d3d7c9;--sans:'DM Sans',Arial,sans-serif}*{box-sizing:border-box}body{margin:0;min-height:100vh;font-family:var(--sans);color:var(--ink);background:var(--paper);display:flex;flex-direction:column}a{color:inherit;text-decoration:none}header{border-bottom:1px solid var(--rule)}.navwrap{max-width:1600px;margin:auto;min-height:84px;padding:12px clamp(24px,5vw,90px);display:flex;align-items:center}.brand{display:inline-flex;align-items:center;gap:11px}.brand img{width:46px;height:44px}.brand span{font-size:25px;font-weight:700;letter-spacing:-1.1px}.brand small{display:block;text-transform:uppercase;font:600 9px/1 var(--sans);letter-spacing:3.2px;margin-top:7px}main{flex:1;display:grid;place-items:center;padding:clamp(48px,8vw,120px) clamp(24px,5vw,90px)}.eyebrow{display:flex;align-items:center;gap:11px;color:#46614b;font:600 10px/1.5 var(--sans);letter-spacing:2px;text-transform:uppercase}.eyebrow i{display:inline-block;height:1px;width:32px;background:currentColor}h1{margin:18px 0 16px;font:600 clamp(40px,5vw,72px)/1.05 var(--sans);letter-spacing:-.035em}h1 span{color:#9a7a3a}p{margin:0;max-width:46ch;line-height:1.65;color:#506157}.actions{display:flex;flex-wrap:wrap;gap:18px;margin-top:34px;align-items:center}.button{display:inline-flex;background:var(--green);color:#fff;padding:15px 21px;font-weight:600;font-size:14px;border-radius:3px}.underlink{font-size:14px;font-weight:600;border-bottom:1px solid #81968a;padding:7px 0}footer{border-top:1px solid var(--rule);padding:24px clamp(24px,5vw,90px);font-size:12px;color:#536157}</style></head><body><header><div class="navwrap"><a class="brand" href="/" aria-label="Forensics Solutions home"><img src="/mark.svg" alt=""/><span>Forensics<small>Solutions</small></span></a></div></header><main><div class="panel"><div class="eyebrow"><i></i>Error 403</div><h1>Access is <span>restricted.</span></h1><p>You do not have permission to view this resource. If you believe this is a mistake, return home or contact the practice.</p><div class="actions"><a class="button" href="/">Return home</a><a class="underlink" href="/contact">Make an enquiry</a></div></div></main><footer>&copy; Forensics Solutions</footer></body></html>`;

const PAGE_404 = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="robots" content="noindex"/><meta name="theme-color" content="#123b33"/><link rel="icon" href="/mark.svg"/><title>Page not found | Forensics Solutions</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/><style>:root{--green:#103b32;--ink:#172e26;--paper:#f8f7f1;--rule:#d3d7c9;--sans:'DM Sans',Arial,sans-serif}*{box-sizing:border-box}body{margin:0;min-height:100vh;font-family:var(--sans);color:var(--ink);background:var(--paper);display:flex;flex-direction:column}a{color:inherit;text-decoration:none}header{border-bottom:1px solid var(--rule)}.navwrap{max-width:1600px;margin:auto;min-height:84px;padding:12px clamp(24px,5vw,90px);display:flex;align-items:center}.brand{display:inline-flex;align-items:center;gap:11px}.brand img{width:46px;height:44px}.brand span{font-size:25px;font-weight:700;letter-spacing:-1.1px}.brand small{display:block;text-transform:uppercase;font:600 9px/1 var(--sans);letter-spacing:3.2px;margin-top:7px}main{flex:1;display:grid;place-items:center;padding:clamp(48px,8vw,120px) clamp(24px,5vw,90px)}.eyebrow{display:flex;align-items:center;gap:11px;color:#46614b;font:600 10px/1.5 var(--sans);letter-spacing:2px;text-transform:uppercase}.eyebrow i{display:inline-block;height:1px;width:32px;background:currentColor}h1{margin:18px 0 16px;font:600 clamp(40px,5vw,72px)/1.05 var(--sans);letter-spacing:-.035em}h1 span{color:#9a7a3a}p{margin:0;max-width:46ch;line-height:1.65;color:#506157}.actions{display:flex;flex-wrap:wrap;gap:18px;margin-top:34px;align-items:center}.button{display:inline-flex;background:var(--green);color:#fff;padding:15px 21px;font-weight:600;font-size:14px;border-radius:3px}.underlink{font-size:14px;font-weight:600;border-bottom:1px solid #81968a;padding:7px 0}footer{border-top:1px solid var(--rule);padding:24px clamp(24px,5vw,90px);font-size:12px;color:#536157}</style></head><body><header><div class="navwrap"><a class="brand" href="/" aria-label="Forensics Solutions home"><img src="/mark.svg" alt=""/><span>Forensics<small>Solutions</small></span></a></div></header><main><div class="panel"><div class="eyebrow"><i></i>Error 404</div><h1>This page is <span>unavailable.</span></h1><p>The address may be mistyped, or the page may have been moved. Return to the practice home page to continue.</p><div class="actions"><a class="button" href="/">Return home</a><a class="underlink" href="/contact">Make an enquiry</a></div></div></main><footer>&copy; Forensics Solutions</footer></body></html>`;

function harden(headers) {
  const out = new Headers(headers);
  for (const name of STRIP) out.delete(name);
  for (const [k, v] of Object.entries(SECURITY)) out.set(k, v);
  out.set('X-Powered-By', 'Forensics Solutions');
  return out;
}

function errorPage(status) {
  const html = status === 403 ? PAGE_403 : PAGE_404;
  return new Response(html, {
    status,
    headers: harden(new Headers({
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    })),
  });
}

const SPA_PAGES = new Set(['', '/', '/about', '/services', '/articles', '/contact']);

function isSpaPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return SPA_PAGES.has(clean) || SPA_PAGES.has(pathname);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/403.html') return errorPage(403);
    if (path === '/404.html') return errorPage(404);

    let response;
    try {
      response = await fetch(request);
    } catch {
      return errorPage(403);
    }

    if (response.status === 403) return errorPage(403);

    if (response.status === 404) {
      if (isSpaPath(path) && request.method === 'GET') {
        const index = await fetch(new URL('/index.html', url.origin), request);
        if (index.ok) {
          return new Response(index.body, {
            status: 200,
            headers: harden(index.headers),
          });
        }
      }
      return errorPage(404);
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: harden(response.headers),
    });
  },
};

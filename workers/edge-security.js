import { EmailMessage } from 'cloudflare:email';

const PRACTICE_EMAIL = 'mogojwa@forensicssolutions.co.bw';
const GMAIL_DESTINATION = 'aleclopangmogojwa@gmail.com';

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
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="robots" content="noindex"/><link rel="icon" href="/favicon.png"/><title>Access denied | Forensics Solutions</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/><style>body{margin:0;font-family:DM Sans,Arial,sans-serif;background:#f8f7f1;color:#172e26;min-height:100vh;display:flex;flex-direction:column}a{color:inherit;text-decoration:none}header{border-bottom:1px solid #d3d7c9}.navwrap{padding:18px 24px}.brand-logo{height:48px;width:auto}main{flex:1;display:grid;place-items:center;padding:64px 24px}.eyebrow{color:#46614b;font:600 10px/1.5 DM Sans,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}h1{font-size:clamp(36px,5vw,64px)}h1 span{color:#9a7a3a}p{max-width:42ch;line-height:1.65;color:#506157}.actions{display:flex;gap:16px;margin-top:28px;flex-wrap:wrap}.button{background:#103b32;color:#fff;padding:14px 18px;font-weight:600;border-radius:3px}.underlink{border-bottom:1px solid #81968a;padding:7px 0;font-weight:600}footer{padding:20px 24px;border-top:1px solid #d3d7c9;font-size:12px;color:#536157}</style></head><body><header><div class="navwrap"><a href="/"><img class="brand-logo" src="/logo-full.png" alt="ALM-SFS Forensics Solutions"/></a></div></header><main><div><div class="eyebrow">Error 403</div><h1>Access is <span>restricted.</span></h1><p>You do not have permission to view this resource.</p><div class="actions"><a class="button" href="/">Return home</a><a class="underlink" href="/contact">Make an enquiry</a></div></div></main><footer>&copy; Forensics Solutions</footer></body></html>`;

const PAGE_404 = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="robots" content="noindex"/><link rel="icon" href="/favicon.png"/><title>Page not found | Forensics Solutions</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/><style>body{margin:0;font-family:DM Sans,Arial,sans-serif;background:#f8f7f1;color:#172e26;min-height:100vh;display:flex;flex-direction:column}a{color:inherit;text-decoration:none}header{border-bottom:1px solid #d3d7c9}.navwrap{padding:18px 24px}.brand-logo{height:48px;width:auto}main{flex:1;display:grid;place-items:center;padding:64px 24px}.eyebrow{color:#46614b;font:600 10px/1.5 DM Sans,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}h1{font-size:clamp(36px,5vw,64px)}h1 span{color:#9a7a3a}p{max-width:42ch;line-height:1.65;color:#506157}.actions{display:flex;gap:16px;margin-top:28px;flex-wrap:wrap}.button{background:#103b32;color:#fff;padding:14px 18px;font-weight:600;border-radius:3px}.underlink{border-bottom:1px solid #81968a;padding:7px 0;font-weight:600}footer{padding:20px 24px;border-top:1px solid #d3d7c9;font-size:12px;color:#536157}</style></head><body><header><div class="navwrap"><a href="/"><img class="brand-logo" src="/logo-full.png" alt="ALM-SFS Forensics Solutions"/></a></div></header><main><div><div class="eyebrow">Error 404</div><h1>This page is <span>unavailable.</span></h1><p>The address may be mistyped, or the page may have been moved.</p><div class="actions"><a class="button" href="/">Return home</a><a class="underlink" href="/contact">Make an enquiry</a></div></div></main><footer>&copy; Forensics Solutions</footer></body></html>`;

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

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: harden(new Headers({ 'content-type': 'application/json' })),
  });
}

function escapeHeader(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function buildMime({ from, to, replyTo, subject, text }) {
  return [
    'From: ' + from,
    'To: ' + to,
    'Reply-To: ' + replyTo,
    'Subject: ' + subject,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    text,
  ].join('\r\n');
}

const SPA_PAGES = new Set(['', '/', '/about', '/services', '/articles', '/contact']);

function isSpaPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return SPA_PAGES.has(clean) || SPA_PAGES.has(pathname);
}

async function handleEnquiry(request, env) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: harden(new Headers({
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type',
      })),
    });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim();
  const org = String(payload.org || '').trim();
  const service = String(payload.service || '').trim();
  const message = String(payload.message || '').trim();
  if (!name || !email || !service || !message) return json({ error: 'Missing required fields' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) return json({ error: 'Invalid email' }, 400);
  if (!env?.ENQUIRY_EMAIL?.send) return json({ error: 'Email sending is not configured yet' }, 503);

  const subject = escapeHeader(payload.subject || ('Enquiry — ' + service));
  const text = [
    'New website enquiry',
    '',
    'Name: ' + name,
    'Email: ' + email,
    'Organisation: ' + (org || '—'),
    'Service: ' + service,
    '',
    message,
    '',
    '—',
    'Sent via forensicssolutions.co.bw contact form',
  ].join('\n');

  const raw = buildMime({
    from: PRACTICE_EMAIL,
    to: GMAIL_DESTINATION,
    replyTo: email,
    subject,
    text,
  });

  try {
    await env.ENQUIRY_EMAIL.send(
      new EmailMessage(PRACTICE_EMAIL, GMAIL_DESTINATION, raw)
    );
    return json({ ok: true });
  } catch (error) {
    return json({ error: 'Failed to send enquiry', detail: String(error?.message || error) }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/enquiry') return handleEnquiry(request, env);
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

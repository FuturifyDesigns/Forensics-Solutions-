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
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="robots" content="noindex"/><link rel="icon" href="/favicon.png"/><title>Access denied | Strategic Forensic Solutions</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/><style>body{margin:0;font-family:DM Sans,Arial,sans-serif;background:#f8f7f1;color:#172e26;min-height:100vh;display:flex;flex-direction:column}a{color:inherit;text-decoration:none}header{border-bottom:1px solid #d3d7c9}.navwrap{padding:18px 24px}.brand-logo{height:48px;width:auto}main{flex:1;display:grid;place-items:center;padding:64px 24px}.eyebrow{color:#46614b;font:600 10px/1.5 DM Sans,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}h1{font-size:clamp(36px,5vw,64px)}h1 span{color:#9a7a3a}p{max-width:42ch;line-height:1.65;color:#506157}.actions{display:flex;gap:16px;margin-top:28px;flex-wrap:wrap}.button{background:#103b32;color:#fff;padding:14px 18px;font-weight:600;border-radius:3px}.underlink{border-bottom:1px solid #81968a;padding:7px 0;font-weight:600}footer{padding:20px 24px;border-top:1px solid #d3d7c9;font-size:12px;color:#536157}</style></head><body><header><div class="navwrap"><a href="/"><img class="brand-logo" src="/logo-full.png" alt="ALM-SFS Strategic Forensic Solutions"/></a></div></header><main><div><div class="eyebrow">Error 403</div><h1>Access is <span>restricted.</span></h1><p>You do not have permission to view this resource.</p><div class="actions"><a class="button" href="/">Return home</a><a class="underlink" href="/contact">Make an enquiry</a></div></div></main><footer>&copy; Strategic Forensic Solutions</footer></body></html>`;

const PAGE_404 = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="robots" content="noindex"/><link rel="icon" href="/favicon.png"/><title>Page not found | Strategic Forensic Solutions</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/><style>body{margin:0;font-family:DM Sans,Arial,sans-serif;background:#f8f7f1;color:#172e26;min-height:100vh;display:flex;flex-direction:column}a{color:inherit;text-decoration:none}header{border-bottom:1px solid #d3d7c9}.navwrap{padding:18px 24px}.brand-logo{height:48px;width:auto}main{flex:1;display:grid;place-items:center;padding:64px 24px}.eyebrow{color:#46614b;font:600 10px/1.5 DM Sans,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}h1{font-size:clamp(36px,5vw,64px)}h1 span{color:#9a7a3a}p{max-width:42ch;line-height:1.65;color:#506157}.actions{display:flex;gap:16px;margin-top:28px;flex-wrap:wrap}.button{background:#103b32;color:#fff;padding:14px 18px;font-weight:600;border-radius:3px}.underlink{border-bottom:1px solid #81968a;padding:7px 0;font-weight:600}footer{padding:20px 24px;border-top:1px solid #d3d7c9;font-size:12px;color:#536157}</style></head><body><header><div class="navwrap"><a href="/"><img class="brand-logo" src="/logo-full.png" alt="ALM-SFS Strategic Forensic Solutions"/></a></div></header><main><div><div class="eyebrow">Error 404</div><h1>This page is <span>unavailable.</span></h1><p>The address may be mistyped, or the page may have been moved.</p><div class="actions"><a class="button" href="/">Return home</a><a class="underlink" href="/contact">Make an enquiry</a></div></div></main><footer>&copy; Strategic Forensic Solutions</footer></body></html>`;

function harden(headers) {
  const out = new Headers(headers);
  for (const name of STRIP) out.delete(name);
  for (const [k, v] of Object.entries(SECURITY)) out.set(k, v);
  out.set('X-Powered-By', 'Strategic Forensic Solutions');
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

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildMime({ from, to, replyTo, subject, text, html }) {
  const boundary = 'fs_enquiry_' + Date.now().toString(36);
  return [
    'From: ' + from,
    'To: ' + to,
    'Reply-To: ' + replyTo,
    'Subject: ' + subject,
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' + boundary + '"',
    '',
    '--' + boundary,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    text,
    '',
    '--' + boundary,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    html,
    '',
    '--' + boundary + '--',
    '',
  ].join('\r\n');
}

const SPA_PAGES = new Set(['', '/', '/about', '/services', '/articles', '/contact']);

function isSpaPath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return SPA_PAGES.has(clean) || SPA_PAGES.has(pathname);
}

async function handleEnquiry(request, env, ctx) {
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

  const subject = escapeHeader(payload.subject || ('Website enquiry — ' + service));
  const organisation = org || 'Not provided';
  const text = [
    'New website enquiry',
    '',
    'Name: ' + name,
    'Email: ' + email,
    'Organisation: ' + organisation,
    'Service: ' + service,
    '',
    'Message',
    message,
    '',
    '—',
    'Sent via forensicssolutions.co.bw',
    'Reply directly to this email to respond to the enquirer.',
  ].join('\n');

  const html = [
    '<div style="margin:0;padding:0;background:#f4f5f0;font-family:Arial,Helvetica,sans-serif;color:#172e26;">',
    '<div style="max-width:640px;margin:0 auto;padding:28px 18px;">',
    '<div style="background:#123b33;color:#f7f6ee;padding:22px 24px;">',
    '<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#e8cf91;">ALM-SFS Strategic Forensic Solutions</div>',
    '<h1 style="margin:10px 0 0;font-size:24px;line-height:1.25;font-weight:700;">New website enquiry</h1>',
    '</div>',
    '<div style="background:#ffffff;border:1px solid #d3d7c9;border-top:0;padding:24px;">',
    '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">',
    '<tr><td style="padding:10px 0;border-bottom:1px solid #e5e8df;width:34%;color:#5b6f60;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;">Name</td><td style="padding:10px 0;border-bottom:1px solid #e5e8df;font-size:16px;">' + escapeHtml(name) + '</td></tr>',
    '<tr><td style="padding:10px 0;border-bottom:1px solid #e5e8df;color:#5b6f60;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;">Email</td><td style="padding:10px 0;border-bottom:1px solid #e5e8df;font-size:16px;"><a href="mailto:' + escapeHtml(email) + '" style="color:#103b32;">' + escapeHtml(email) + '</a></td></tr>',
    '<tr><td style="padding:10px 0;border-bottom:1px solid #e5e8df;color:#5b6f60;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;">Organisation</td><td style="padding:10px 0;border-bottom:1px solid #e5e8df;font-size:16px;">' + escapeHtml(organisation) + '</td></tr>',
    '<tr><td style="padding:10px 0;border-bottom:1px solid #e5e8df;color:#5b6f60;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;">Service</td><td style="padding:10px 0;border-bottom:1px solid #e5e8df;font-size:16px;">' + escapeHtml(service) + '</td></tr>',
    '</table>',
    '<div style="margin-top:22px;">',
    '<div style="color:#5b6f60;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px;">Message</div>',
    '<div style="background:#f8f7f1;border:1px solid #d3d7c9;padding:16px 18px;font-size:16px;line-height:1.6;white-space:pre-wrap;">' + escapeHtml(message) + '</div>',
    '</div>',
    '<p style="margin:22px 0 0;font-size:13px;color:#617267;line-height:1.5;">Reply directly to this email to respond to the enquirer.</p>',
    '</div></div></div>',
  ].join('');

  const raw = buildMime({
    from: PRACTICE_EMAIL,
    to: GMAIL_DESTINATION,
    replyTo: email,
    subject,
    text,
    html,
  });

  // Acknowledge immediately; deliver mail in the background so the form feels fast.
  const delivery = env.ENQUIRY_EMAIL.send(
    new EmailMessage(PRACTICE_EMAIL, GMAIL_DESTINATION, raw)
  ).catch((error) => {
    console.error('Enquiry email failed', String(error?.message || error));
  });
  if (ctx?.waitUntil) ctx.waitUntil(delivery);
  return json({ ok: true });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/enquiry') return handleEnquiry(request, env, ctx);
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

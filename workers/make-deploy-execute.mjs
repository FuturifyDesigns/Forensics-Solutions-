import fs from 'node:fs';

const worker = fs.readFileSync(new URL('./edge-security.js', import.meta.url), 'utf8');
const out = `async () => {
  const workerSource = ${JSON.stringify(worker)};
  const metadata = { main_module: 'edge-security.js', compatibility_date: '2026-03-11', bindings: [] };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('edge-security.js', new Blob([workerSource], { type: 'application/javascript+module' }), 'edge-security.js');
  const uploaded = await cloudflare.request({
    method: 'PUT',
    path: '/accounts/' + accountId + '/workers/scripts/forensics-edge-security',
    body: form
  });
  return { ok: true, id: uploaded.result?.id || 'forensics-edge-security', bytes: workerSource.length };
}`;

fs.writeFileSync(new URL('./deploy-execute.js', import.meta.url), out);
console.log('wrote', out.length);

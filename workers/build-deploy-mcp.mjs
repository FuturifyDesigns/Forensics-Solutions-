import fs from 'node:fs';

const worker = fs.readFileSync(new URL('./edge-security.js', import.meta.url), 'utf8');

const code = `async () => {
  const workerSource = ${JSON.stringify(worker)};
  const metadata = {
    main_module: "edge-security.js",
    compatibility_date: "2026-03-11",
    bindings: []
  };
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
  form.append("edge-security.js", new Blob([workerSource], { type: "application/javascript+module" }), "edge-security.js");
  const uploaded = await cloudflare.request({
    method: "PUT",
    path: \`/accounts/\${accountId}/workers/scripts/forensics-edge-security\`,
    body: form
  });
  const zoneId = "5fdb87bbd20b9b4a2d5710f7e1d0066e";
  const existing = await cloudflare.request({ method: "GET", path: \`/zones/\${zoneId}/workers/routes\` });
  const patterns = ["forensicssolutions.co.bw/*", "www.forensicssolutions.co.bw/*"];
  const routes = [];
  for (const pattern of patterns) {
    const found = (existing.result || []).find((r) => r.pattern === pattern);
    if (found) {
      const updated = await cloudflare.request({
        method: "PUT",
        path: \`/zones/\${zoneId}/workers/routes/\${found.id}\`,
        body: { pattern, script: "forensics-edge-security" }
      });
      routes.push(updated.result);
    } else {
      const created = await cloudflare.request({
        method: "POST",
        path: \`/zones/\${zoneId}/workers/routes\`,
        body: { pattern, script: "forensics-edge-security" }
      });
      routes.push(created.result);
    }
  }
  return {
    script: uploaded.result?.id || uploaded.result?.script || "forensics-edge-security",
    etag: uploaded.result?.etag,
    routes
  };
}`;

fs.writeFileSync(new URL('./deploy-mcp.js', import.meta.url), code);
console.log('ready', code.length);

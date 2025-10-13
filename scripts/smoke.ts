/* eslint-disable no-console */
import { spawn } from 'node:child_process';
import process from 'node:process';

const base = 'http://127.0.0.1:3000';

async function http(method: string, path: string, body?: any) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}`);
  if (res.headers.get('content-type')?.includes('application/json')) return res.json();
  return res.text();
}

async function waitHealth(timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const j = await http('GET', '/health');
      if (j?.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Health timeout');
}

async function waitRun(id: string, timeoutMs = 180000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const j = await http('GET', `/runs/${id}`);
    if (j.status === 'completed' || j.status === 'failed' || j.status === 'killed') return j;
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Run ${id} timeout`);
}

async function run() {
  // Start server
  const env = { ...process.env, PATH: `${process.env.PATH}:/Users/marc/go/bin` };
  const child = spawn('node', ['dist/index.js'], { env });
  child.stdout.on('data', (d) => process.stdout.write(d));
  child.stderr.on('data', (d) => process.stderr.write(d));
  process.on('exit', () => child.kill());

  await waitHealth();

  // Test set using domain haxoris.com
  const domain = 'haxoris.com';
  const url = `https://${domain}`;

  const cases: Array<{ name: string; path: string; body: any; expectResults?: boolean; timeoutMs?: number }> = [
    { name: 'httpx', path: '/tools/httpx', body: { targets: [url], flags: { techDetect: true, statusCode: true, contentType: true } }, expectResults: true, timeoutMs: 120000 },
    { name: 'katana', path: '/tools/katana', body: { urls: [url] }, expectResults: false, timeoutMs: 120000 },
    { name: 'naabu', path: '/tools/naabu', body: { hosts: [domain], flags: { json: true, topPorts: '100' } }, expectResults: false, timeoutMs: 120000 },
    { name: 'dnsx', path: '/tools/dnsx', body: { domains: [domain], flags: { json: true } }, expectResults: true, timeoutMs: 60000 },
    { name: 'cdncheck', path: '/tools/cdncheck', body: { input: [domain], json: true }, expectResults: false, timeoutMs: 60000 },
  ];

  for (const c of cases) {
    console.log(`\n==> Start ${c.name}`);
    const startRes = await http('POST', c.path, c.body) as any;
    const runId = startRes.runId as string;
    if (!runId) throw new Error(`${c.name} missing runId`);
    console.log(`${c.name} runId:`, runId);

    const meta = await waitRun(runId, c.timeoutMs);
    console.log(`${c.name} finished with status:`, meta.status, 'exit', meta.exitCode);

    const result = await http('GET', `/runs/${runId}/result`) as any;
    const count = Array.isArray(result?.results) ? result.results.length : 0;
    console.log(`${c.name} parsed rows:`, count);
    if (c.expectResults && count === 0) {
      throw new Error(`${c.name} expected some results but got 0`);
    }
  }

  child.kill();
  console.log('\nAll domain-input tool smoke tests passed.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});


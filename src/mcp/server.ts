import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { runManager } from '../domain/run-manager.js';
import { db } from '../db/drizzle.js';
import { runs, runStreamChunks, httpxResults, katanaEndpoints, naabuOpenPorts, dnsxRecords, shufflednsSubdomains, asnmapResults, cdncheckResults, wappalyzerFingerprints, nucleiFindings, cvemapResults, aixRunsDetail, openriskScores } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export async function startMcpServers({ enableHttp }: { enableHttp?: boolean } = {}) {
  const server = new McpServer({ name: 'pdtools-orchestrator', version: '0.1.0' });

  // Tools: register minimal set; extend similarly for others
  server.registerTool(
    'start_httpx',
    {
      title: 'Start httpx run',
      description: 'Starts httpx with given targets and flags',
      inputSchema: { targets: z.array(z.string()), flags: z.record(z.any()).optional(), extra: z.array(z.string()).optional() },
    },
    async ({ targets, flags, extra }) => {
      const argv: string[] = [];
      if (flags?.techDetect) argv.push('-td');
      if (flags?.statusCode) argv.push('-sc');
      if (flags?.contentType) argv.push('-ct');
      if (flags?.title) argv.push('-title');
      if (flags?.screenshot) argv.push('-ss', '-esb');
      if (extra?.length) argv.push(...extra);
      const { id } = await runManager.start({ tool: 'httpx', argv, inputList: targets });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_naabu',
    {
      title: 'Start naabu run',
      description: 'Starts naabu with hosts',
      inputSchema: { hosts: z.array(z.string()), flags: z.record(z.any()).optional(), extra: z.array(z.string()).optional() },
    },
    async ({ hosts, flags, extra }) => {
      const argv: string[] = [];
      if (flags?.json !== false) argv.push('-j');
      if (flags?.topPorts) argv.push('-tp', String(flags.topPorts));
      if (extra?.length) argv.push(...extra);
      const { id } = await runManager.start({ tool: 'naabu', argv, inputList: hosts });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  // Additional PD tools
  server.registerTool(
    'start_katana',
    { title: 'Start katana run', description: 'Starts katana crawler', inputSchema: { urls: z.array(z.string()), flags: z.record(z.any()).optional(), extra: z.array(z.string()).optional() } },
    async ({ urls, flags, extra }) => {
      const argv: string[] = [];
      if (flags?.techDetect) argv.push('-td');
      if (extra?.length) argv.push(...extra);
      const { id } = await runManager.start({ tool: 'katana', argv, inputList: urls });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_dnsx',
    { title: 'Start dnsx run', description: 'Starts dnsx', inputSchema: { domains: z.array(z.string()).optional(), list: z.array(z.string()).optional(), flags: z.record(z.any()).optional(), extra: z.array(z.string()).optional() } },
    async ({ domains, list, flags, extra }) => {
      const argv: string[] = [];
      if (flags?.json !== false) argv.push('-j');
      if (extra?.length) argv.push(...extra);
      const inputs = domains ?? list ?? [];
      const { id } = await runManager.start({ tool: 'dnsx', argv, inputList: inputs });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_shuffledns',
    { title: 'Start shuffledns run', description: 'Starts shuffledns', inputSchema: { domain: z.string(), wordlist: z.string().optional(), resolvers: z.string().optional(), mode: z.enum(['bruteforce','resolve','filter']).optional(), flags: z.record(z.any()).optional(), extra: z.array(z.string()).optional() } },
    async ({ domain, wordlist, resolvers, mode, flags, extra }) => {
      const argv: string[] = [];
      if (flags?.json !== false) argv.push('-j');
      if (domain) argv.push('-d', domain);
      if (wordlist) argv.push('-w', wordlist);
      if (resolvers) argv.push('-r', resolvers);
      if (mode) argv.push('-m', mode);
      if (extra?.length) argv.push(...extra);
      const { id } = await runManager.start({ tool: 'shuffledns', argv });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_asnmap',
    { title: 'Start asnmap run', description: 'Starts asnmap', inputSchema: { input: z.union([z.array(z.string()), z.object({ asn: z.array(z.string()).optional(), ip: z.array(z.string()).optional(), domain: z.array(z.string()).optional(), org: z.array(z.string()).optional() })]), json: z.boolean().optional() } },
    async ({ input, json }) => {
      const argv: string[] = [];
      if (json !== false) argv.push('-j');
      let inputs: string[] = [];
      if (Array.isArray(input)) inputs = input; else { const { asn=[], ip=[], domain=[], org=[] } = input; inputs = [...asn, ...ip, ...domain, ...org]; }
      const { id } = await runManager.start({ tool: 'asnmap', argv, inputList: inputs });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_cdncheck',
    { title: 'Start cdncheck run', description: 'Starts cdncheck', inputSchema: { input: z.array(z.string()), json: z.boolean().optional() } },
    async ({ input, json }) => {
      const argv: string[] = [];
      if (json !== false) argv.push('-j');
      const { id } = await runManager.start({ tool: 'cdncheck', argv, inputList: input });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_nuclei',
    { title: 'Start nuclei run', description: 'Starts nuclei', inputSchema: { targets: z.array(z.string()).optional(), file: z.string().optional(), templates: z.array(z.string()).optional(), severity: z.array(z.string()).optional(), extra: z.array(z.string()).optional() } },
    async ({ targets, file, templates, severity, extra }) => {
      const argv: string[] = ['-jsonl'];
      if (file) argv.push('-l', file);
      if (templates?.length) argv.push('-t', templates.join(','));
      if (severity?.length) argv.push('-severity', severity.join(','));
      if (extra?.length) argv.push(...extra);
      const { id } = await runManager.start({ tool: 'nuclei', argv, inputList: targets });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_cvemap',
    { title: 'Start cvemap run', description: 'Starts cvemap', inputSchema: { query: z.string(), json: z.boolean().optional(), detailed: z.boolean().optional() } },
    async ({ query, json, detailed }) => {
      const argv: string[] = [];
      if (json !== false) argv.push('--json');
      if (detailed) argv.push('--detailed');
      const { id } = await runManager.start({ tool: 'cvemap', argv, inputText: query });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_aix',
    { title: 'Start aix run', description: 'Starts aix LLM task', inputSchema: { prompt: z.string(), model: z.string().optional(), provider: z.string().optional(), extra: z.array(z.string()).optional() } },
    async ({ prompt, model, provider, extra }) => {
      const argv: string[] = [];
      if (model) argv.push('-m', model);
      if (provider) argv.push('-provider', provider);
      if (extra?.length) argv.push(...extra);
      const { id } = await runManager.start({ tool: 'aix', argv, inputText: prompt });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  server.registerTool(
    'start_openrisk',
    { title: 'Start openrisk run', description: 'Starts openrisk', inputSchema: { nucleiFiles: z.array(z.string()) } },
    async ({ nucleiFiles }) => {
      const argv: string[] = [];
      for (const f of nucleiFiles) argv.push('-i', f);
      const { id } = await runManager.start({ tool: 'openrisk', argv });
      return { content: [{ type: 'text', text: JSON.stringify({ runId: id }) }] } as any;
    }
  );

  // Resources
  server.registerResource(
    'run-json',
    new ResourceTemplate('runs://{id}.json', { list: undefined }),
    { title: 'Run status', description: 'Run status and metadata' },
    async (_uri, { id }) => {
      const runId = String(id);
      const row = (await db.select().from(runs).where(eq(runs.id, runId)).limit(1))[0];
      return { contents: [{ uri: `runs://${id}.json`, text: JSON.stringify(row ?? null) }] } as any;
    }
  );

  server.registerResource(
    'run-log',
    new ResourceTemplate('runs://{id}/log.ndjson', { list: undefined }),
    { title: 'Run log', description: 'Stdout/stderr log NDJSON' },
    async (_uri, { id }) => {
      const runId = String(id);
      const rows = await db.select().from(runStreamChunks).where(eq(runStreamChunks.runId, runId)).orderBy(runStreamChunks.seq as any);
      const text = rows.map((r) => JSON.stringify({ seq: r.seq, stream: r.stream, data: r.data })).join('\n');
      return { contents: [{ uri: `runs://${id}/log.ndjson`, text }] } as any;
    }
  );

  server.registerResource(
    'run-result',
    new ResourceTemplate('runs://{id}/result.json', { list: undefined }),
    { title: 'Run result', description: 'Parsed results + artifacts' },
    async (_uri, { id }) => {
      const runId = String(id);
      const row = (await db.select().from(runs).where(eq(runs.id, runId)).limit(1))[0] as any;
      if (!row) return { contents: [{ uri: `runs://${id}/result.json`, text: JSON.stringify(null) }] } as any;
      const tableByTool: Record<string, any> = {
        httpx: httpxResults,
        katana: katanaEndpoints,
        naabu: naabuOpenPorts,
        dnsx: dnsxRecords,
        shuffledns: shufflednsSubdomains,
        asnmap: asnmapResults,
        cdncheck: cdncheckResults,
        wappalyzer: wappalyzerFingerprints,
        nuclei: nucleiFindings,
        cvemap: cvemapResults,
        aix: aixRunsDetail,
        openrisk: openriskScores,
      };
      const tbl = tableByTool[row.tool];
      const results = tbl ? await db.select().from(tbl).where(eq(tbl.runId, runId)).limit(1000) : [];
      return { contents: [{ uri: `runs://${id}/result.json`, text: JSON.stringify({ run: row, results }) }] } as any;
    }
  );

  // Simple start on stdio
  const stdio = new StdioServerTransport();
  await server.connect(stdio);

  // Optional HTTP streamable transport
  if (enableHttp) {
    const httpTransport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    await server.connect(httpTransport);
  }
}

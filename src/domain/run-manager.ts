import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { EventEmitter } from 'node:events';
import split2 from 'split2';
import { db } from '../db/drizzle.js';
import {
  runs,
  runStreamChunks,
  naabuOpenPorts,
  dnsxRecords,
  asnmapResults,
  cdncheckResults,
  katanaEndpoints,
  httpxResults,
  nucleiFindings,
  cvemapResults,
  aixRunsDetail,
  openriskScores,
  wappalyzerFingerprints,
} from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { newRunId } from '../utils/id.js';
import { now } from '../utils/time.js';
import { detectVersion, resolveBinary, TOOL_CONFIG, type ToolName } from '../config/tools.js';
import { buildArgv } from './builder.js';
import { detectJson, parseToolJson } from './parser.js';

export interface StartOptions {
  tool: ToolName;
  argv?: string[];
  inputText?: string | null;
  inputList?: string[] | null;
  workdir?: string;
  env?: NodeJS.ProcessEnv;
  createdBy?: string | null;
  tags?: Record<string, unknown> | null;
}

export interface RunEvent {
  seq: bigint;
  stream: 'stdout' | 'stderr';
  data: string;
}

type ManagedRun = {
  id: string;
  tool: ToolName;
  child: ChildProcessWithoutNullStreams;
  binaryPath: string;
  startedAt: Date;
  seq: bigint;
  stdinOpen: boolean;
};

export class RunManager extends EventEmitter {
  private runs = new Map<string, ManagedRun>();
  private flushTimers = new Map<string, NodeJS.Timeout>();
  private pendingChunks = new Map<string, RunEvent[]>();

  constructor() { super(); }

  async start(opts: StartOptions) {
    const id = newRunId();
    const toolCfg = TOOL_CONFIG[opts.tool];
    const binaryPath = await resolveBinary(toolCfg.binary);
    if (!binaryPath) throw new Error(`Binary not found: ${toolCfg.binary}`);
    const binVersion = detectVersion(binaryPath, toolCfg.versionFlag);

    const argv = opts.argv?.length ? opts.argv : [...toolCfg.defaultArgs, ...buildArgv({ tool: opts.tool, flags: {}, extra: [] })];
    const command = [binaryPath, ...argv].join(' ');
    const workdir = opts.workdir ?? process.cwd();

    await db.insert(runs).values({
      id,
      tool: opts.tool,
      command,
      argsJson: { argv },
      stdinMode: (opts.inputText || opts.inputList) ? 'pipe' : 'none',
      stdinBytes: 0,
      workdir,
      status: 'running',
      binaryPath,
      binaryVersion: binVersion ?? null,
      createdBy: opts.createdBy ?? null,
      tags: opts.tags ?? null,
    });

    const child = spawn(binaryPath, argv, {
      cwd: workdir,
      env: { ...process.env, ...(opts.env ?? {}) },
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: false,
    });

    const managed: ManagedRun = {
      id, tool: opts.tool, child, binaryPath, startedAt: now(), seq: 0n, stdinOpen: true,
    };
    this.runs.set(id, managed);

    const onLine = (stream: 'stdout'|'stderr') => async (line: string) => {
      const event: RunEvent = { seq: ++managed.seq as unknown as bigint, stream, data: line };
      this.bufferChunk(id, event);
      this.emit('chunk', id, event);

      // Basic parse + enqueue inserts (fire and forget)
      const parsed = detectJson(line);
      if (parsed) {
        // handled by result endpoint, parsing persists in separate API phase or post-process
      }
    };

    child.stdout.pipe(split2()).on('data', onLine('stdout'));
    child.stderr.pipe(split2()).on('data', onLine('stderr'));

    child.on('close', async (code) => {
      // Ensure all pending chunks are flushed before parsing
      await this.flush(id, true).catch(() => {});
      try {
        await this.parseAndPersistResults(id, opts.tool);
      } catch (e) {
        // swallow parsing error but continue
      }
      await db.update(runs).set({
        exitCode: typeof code === 'number' ? code : null,
        finishedAt: now(),
        status: code === 0 ? 'completed' : 'failed',
      }).where(eq(runs.id, id));
      this.emit('done', id, { exitCode: code });
      this.runs.delete(id);
    });

    // seed stdin if provided
    if (opts.inputText || opts.inputList) {
      const text = [opts.inputText ?? '', ...(opts.inputList ?? [])].filter(Boolean).join('\n');
      if (text.length) {
        child.stdin.write(text);
        child.stdin.end();
      }
    } else {
      managed.stdinOpen = false;
      child.stdin.end();
    }

    return { id };
  }

  async writeStdin(id: string, data: string) {
    const r = this.runs.get(id);
    if (!r) throw new Error('Run not found or not accepting stdin');
    r.child.stdin.write(data);
  }

  async kill(id: string) {
    const r = this.runs.get(id);
    if (!r) return;
    r.child.kill('SIGTERM');
    setTimeout(() => r.child.kill('SIGKILL'), 5000).unref();
    await db.update(runs).set({ status: 'killed', finishedAt: now() }).where(eq(runs.id, id));
  }

  private bufferChunk(id: string, ev: RunEvent) {
    const list = this.pendingChunks.get(id) ?? [];
    list.push(ev);
    this.pendingChunks.set(id, list);
    // schedule flush
    if (!this.flushTimers.has(id)) {
      const t = setTimeout(() => { this.flush(id).catch(() => {}); }, 250);
      this.flushTimers.set(id, t);
    }
    // immediate flush when list grows big
    const size = list.reduce((n, c) => n + (c.data?.length ?? 0), 0);
    if (size >= 8 * 1024) void this.flush(id);
  }

  private async flush(id: string, final = false) {
    const list = this.pendingChunks.get(id);
    if (!list?.length) return;
    this.pendingChunks.set(id, []);
    const t = this.flushTimers.get(id);
    if (t) { clearTimeout(t); this.flushTimers.delete(id); }
    await db.insert(runStreamChunks).values(
      list.map((c) => ({ runId: id, seq: c.seq, stream: c.stream, data: c.data }))
    );
    if (!final) {
      // no-op
    }
  }

  private async parseAndPersistResults(runId: string, tool: ToolName) {
    // Read all stdout chunks for the run and parse JSON lines
    const rows = await db.select().from(runStreamChunks).where(and(eq(runStreamChunks.runId, runId), eq(runStreamChunks.stream, 'stdout')));
    const lines: string[] = [];
    for (const r of rows) {
      const data = (r.data as unknown as string) ?? '';
      if (!data) continue;
      const split = data.split(/\r?\n/);
      for (const s of split) if (s.trim()) lines.push(s);
    }
    const inserts: Record<string, any[]> = {};
    for (const line of lines) {
      const obj = detectJson(line);
      if (!obj) continue;
      const p = parseToolJson(tool, obj);
      if (!p) continue;
      const list = (inserts[p.table] ??= []);
      list.push({ runId, ...p.row });
      // extract wappalyzer techs from httpx into dedicated table
      if (tool === 'httpx' && obj?.tech && Array.isArray(obj.tech)) {
        for (const entry of obj.tech) {
          if (!entry?.name) continue;
          (inserts['wappalyzer_fingerprints'] ??= []).push({
            runId,
            url: obj.url ?? null,
            technology: entry.name,
            version: entry.version ?? null,
            category: Array.isArray(entry.categories) ? entry.categories.join(',') : (entry.category ?? ''),
            source: 'httpx',
            raw: entry,
          });
        }
      }
    }
    // batch insert
    const tableMap: Record<string, any> = {
      naabu_open_ports: naabuOpenPorts,
      dnsx_records: dnsxRecords,
      asnmap_results: asnmapResults,
      cdncheck_results: cdncheckResults,
      katana_endpoints: katanaEndpoints,
      httpx_results: httpxResults,
      nuclei_findings: nucleiFindings,
      cvemap_results: cvemapResults,
      aix_runs_detail: aixRunsDetail,
      openrisk_scores: openriskScores,
      wappalyzer_fingerprints: wappalyzerFingerprints,
    };
    for (const [tableName, values] of Object.entries(inserts)) {
      const table = tableMap[tableName];
      if (!table || !values.length) continue;
      // insert in chunks of 500
      for (let i = 0; i < values.length; i += 500) {
        const chunk = values.slice(i, i + 500);
        await db.insert(table).values(chunk);
      }
    }
  }
}

export const runManager = new RunManager();

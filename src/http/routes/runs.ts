import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { db } from '../../db/drizzle.js';
import {
  runs,
  runStreamChunks,
  runArtifacts,
  runInputs,
  httpxResults,
  katanaEndpoints,
  naabuOpenPorts,
  dnsxRecords,
  shufflednsSubdomains,
  asnmapResults,
  cdncheckResults,
  wappalyzerFingerprints,
  nucleiFindings,
  cvemapResults,
  aixRunsDetail,
  openriskScores,
} from '../../db/schema.js';
import { and, desc, eq, gt } from 'drizzle-orm';
import { runManager } from '../../domain/run-manager.js';
import { zStartRun } from '../../types/tools.js';

export async function runsRoutes(app: FastifyInstance) {
  const toSerializable = (row: any) => {
    if (!row || typeof row !== 'object') return row;
    const out: any = Array.isArray(row) ? [] : {};
    for (const [k, v] of Object.entries(row)) {
      if (typeof v === 'bigint') out[k] = Number(v);
      else if (v && typeof v === 'object') out[k] = toSerializable(v);
      else out[k] = v as any;
    }
    return out;
  };
  app.get('/health', async () => ({ ok: true }));

  app.post('/runs', async (req, reply) => {
    const parsed = zStartRun.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { tool, argv, input, options } = parsed.data;
    const inputText = input?.text ?? (input?.list ? input?.list.join('\n') : undefined);
    const inputList = input?.list ?? undefined;
    const { id } = await runManager.start({
      tool,
      argv,
      inputText: input?.text ?? null,
      inputList: inputList ?? null,
      workdir: options?.workdir ?? process.cwd(),
      env: options?.env,
      createdBy: options?.createdBy ?? null,
      tags: options?.tags ?? null,
    });
    return { runId: id };
  });

  app.get('/runs', async (req) => {
    const q = (req.query ?? {}) as { tool?: string; status?: string; limit?: string };
    const where = [] as any[];
    if (q.tool) where.push(eq(runs.tool, q.tool as any));
    if (q.status) where.push(eq(runs.status, q.status as any));
    const limit = q.limit ? Number(q.limit) : 50;
    const rows = await db.select().from(runs).where(where.length ? and(...where) : undefined).orderBy(desc(runs.startedAt)).limit(limit);
    return rows;
  });

  app.get('/runs/:id', async (req, reply) => {
    const id = (req.params as any).id as string;
    const row = (await db.select().from(runs).where(eq(runs.id, id)).limit(1))[0];
    if (!row) return reply.code(404).send({ error: 'Not found' });
    const last = (await db.select().from(runStreamChunks).where(eq(runStreamChunks.runId, id)).orderBy(desc(runStreamChunks.seq)).limit(1))[0];
    const lastSeq = last?.seq != null ? Number(last.seq as unknown as bigint) : 0;
    return { ...row, lastSeq };
  });

  app.get('/runs/:id/stream', async (req, reply) => {
    const id = (req.params as any).id as string;
    const sinceSeq = Number((req.query as any).sinceSeq ?? 0);
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    reply.raw.write(':\n\n');

    const send = (ev: any) => {
      reply.raw.write(`event: ${ev.stream}\n`);
      reply.raw.write(
        `data: ${JSON.stringify({ seq: Number(ev.seq), stream: ev.stream, data: String(ev.data ?? '') })}\n\n`
      );
    };

    // backfill
    const where = sinceSeq
      ? and(eq(runStreamChunks.runId, id), gt(runStreamChunks.seq, BigInt(sinceSeq)))
      : and(eq(runStreamChunks.runId, id));
    const history = await db
      .select()
      .from(runStreamChunks)
      .where(where)
      .orderBy(runStreamChunks.seq as any);
    for (const h of history) send({ seq: Number(h.seq as any), stream: h.stream, data: String(h.data ?? '') });

    const onChunk = (runId: string, ev: any) => { if (runId === id) send(ev); };
    const onDone = (runId: string, summary: any) => {
      if (runId !== id) return;
      reply.raw.write(`event: done\n`);
      reply.raw.write(`data: ${JSON.stringify(summary)}\n\n`);
    };
    runManager.on('chunk', onChunk);
    runManager.on('done', onDone);
    const hb = setInterval(() => reply.raw.write(':\n\n'), 15000);
    req.raw.on('close', () => {
      clearInterval(hb);
      runManager.off('chunk', onChunk);
      runManager.off('done', onDone);
    });
  });

  app.get('/runs/:id/result', async (req, reply) => {
    const id = (req.params as any).id as string;
    const run = (await db.select().from(runs).where(eq(runs.id, id)).limit(1))[0] as any;
    if (!run) return reply.code(404).send({ error: 'Not found' });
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
    const tbl = tableByTool[run.tool];
    const resultsRaw = tbl ? await db.select().from(tbl).where(eq(tbl.runId, id)).limit(1000) : [];
    const artifactsRaw = await db.select().from(runArtifacts).where(eq(runArtifacts.runId, id));
    return { run: toSerializable(run), results: resultsRaw.map(toSerializable), artifacts: artifactsRaw.map(toSerializable) };
  });

  app.post('/runs/:id/stdin', async (req, reply) => {
    const id = (req.params as any).id as string;
    const b = (req.body ?? {}) as { data?: string };
    if (!b.data) return reply.code(400).send({ error: 'Missing data' });
    try {
      await runManager.writeStdin(id, b.data);
      return { ok: true };
    } catch (e: any) {
      return reply.code(400).send({ error: e.message });
    }
  });

  app.post('/runs/:id/kill', async (req) => {
    const id = (req.params as any).id as string;
    await runManager.kill(id);
    return { ok: true };
  });
}

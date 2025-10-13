import type { FastifyInstance } from 'fastify';
import { zStartOpenrisk } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function openriskRoutes(app: FastifyInstance) {
  app.post('/tools/openrisk', async (req, reply) => {
    const parsed = zStartOpenrisk.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { nucleiFiles } = parsed.data;
    const argv: string[] = [];
    for (const f of nucleiFiles) argv.push('-i', f);
    const { id } = await runManager.start({ tool: 'openrisk', argv });
    return { runId: id };
  });
}


import type { FastifyInstance } from 'fastify';
import { zStartCdncheck } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function cdncheckRoutes(app: FastifyInstance) {
  app.post('/tools/cdncheck', async (req, reply) => {
    const parsed = zStartCdncheck.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { input, json } = parsed.data;
    const argv: string[] = [];
    if (json !== false) argv.push('-j');
    const { id } = await runManager.start({ tool: 'cdncheck', argv, inputList: input });
    return { runId: id };
  });
}


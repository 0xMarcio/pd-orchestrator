import type { FastifyInstance } from 'fastify';
import { zStartCvemap } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function cvemapRoutes(app: FastifyInstance) {
  app.post('/tools/cvemap', async (req, reply) => {
    const parsed = zStartCvemap.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { query, json, detailed } = parsed.data;
    const argv: string[] = [];
    if (json !== false) argv.push('--json');
    if (detailed) argv.push('--detailed');
    const { id } = await runManager.start({ tool: 'cvemap', argv, inputText: query });
    return { runId: id };
  });
}


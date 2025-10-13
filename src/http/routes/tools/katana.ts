import type { FastifyInstance } from 'fastify';
import { zStartKatana } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function katanaRoutes(app: FastifyInstance) {
  app.post('/tools/katana', async (req, reply) => {
    const parsed = zStartKatana.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { urls, flags, extra } = parsed.data;
    const argv: string[] = ['-json'];
    if (flags?.techDetect) argv.push('-td');
    if (extra?.length) argv.push(...extra);
    const { id } = await runManager.start({ tool: 'katana', argv, inputList: urls });
    return { runId: id };
  });
}

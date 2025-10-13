import type { FastifyInstance } from 'fastify';
import { zStartAix } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function aixRoutes(app: FastifyInstance) {
  app.post('/tools/aix', async (req, reply) => {
    const parsed = zStartAix.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { prompt, model, provider, extra } = parsed.data;
    const argv: string[] = [];
    if (model) argv.push('-m', model);
    if (provider) argv.push('-provider', provider);
    if (extra?.length) argv.push(...extra);
    // send prompt on stdin if supported; here we pass via stdin
    const { id } = await runManager.start({ tool: 'aix', argv, inputText: prompt });
    return { runId: id };
  });
}


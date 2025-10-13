import type { FastifyInstance } from 'fastify';
import { zStartDnsx } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function dnsxRoutes(app: FastifyInstance) {
  app.post('/tools/dnsx', async (req, reply) => {
    const parsed = zStartDnsx.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { domains, list, flags, extra } = parsed.data;
    const argv: string[] = [];
    if (flags?.json !== false) argv.push('-j');
    if (extra?.length) argv.push(...extra);
    const inputs = domains ?? list ?? [];
    const { id } = await runManager.start({ tool: 'dnsx', argv, inputList: inputs });
    return { runId: id };
  });
}


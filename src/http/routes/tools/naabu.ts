import type { FastifyInstance } from 'fastify';
import { zStartNaabu } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function naabuRoutes(app: FastifyInstance) {
  app.post('/tools/naabu', async (req, reply) => {
    const parsed = zStartNaabu.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { hosts, flags, extra } = parsed.data;
    const argv: string[] = [];
    if (flags?.json !== false) argv.push('-j');
    if (flags?.topPorts) argv.push('-tp', String(flags.topPorts));
    if (extra?.length) argv.push(...extra);
    const { id } = await runManager.start({ tool: 'naabu', argv, inputList: hosts });
    return { runId: id };
  });
}


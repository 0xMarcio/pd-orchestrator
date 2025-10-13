import type { FastifyInstance } from 'fastify';
import { zStartAsnmap } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function asnmapRoutes(app: FastifyInstance) {
  app.post('/tools/asnmap', async (req, reply) => {
    const parsed = zStartAsnmap.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { input, json } = parsed.data;
    const argv: string[] = [];
    if (json !== false) argv.push('-j');
    let inputs: string[] = [];
    if (Array.isArray(input)) inputs = input;
    else {
      const { asn = [], ip = [], domain = [], org = [] } = input;
      inputs = [...asn, ...ip, ...domain, ...org];
    }
    const { id } = await runManager.start({ tool: 'asnmap', argv, inputList: inputs });
    return { runId: id };
  });
}


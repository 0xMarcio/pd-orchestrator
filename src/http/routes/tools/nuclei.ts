import type { FastifyInstance } from 'fastify';
import { zStartNuclei } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function nucleiRoutes(app: FastifyInstance) {
  app.post('/tools/nuclei', async (req, reply) => {
    const parsed = zStartNuclei.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { targets, file, templates, severity, extra } = parsed.data;
    const argv: string[] = ['-jsonl'];
    if (file) argv.push('-l', file);
    if (templates?.length) argv.push('-t', templates.join(','));
    if (severity?.length) argv.push('-severity', severity.join(','));
    if (extra?.length) argv.push(...extra);
    const { id } = await runManager.start({ tool: 'nuclei', argv, inputList: targets });
    return { runId: id };
  });
}


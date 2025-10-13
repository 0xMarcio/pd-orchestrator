import type { FastifyInstance } from 'fastify';
import { zStartHttpx } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function httpxRoutes(app: FastifyInstance) {
  app.post('/tools/httpx', async (req, reply) => {
    const parsed = zStartHttpx.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { targets, flags, extra } = parsed.data;
    const argv: string[] = ['-json'];
    if (flags?.techDetect) argv.push('-td');
    if (flags?.statusCode) argv.push('-sc');
    if (flags?.contentType) argv.push('-ct');
    if (flags?.title) argv.push('-title');
    if (flags?.screenshot) argv.push('-ss', '-esb');
    if (extra?.length) argv.push(...extra);

    const { id } = await runManager.start({
      tool: 'httpx',
      argv,
      inputList: targets,
    });
    return { runId: id };
  });
}

import type { FastifyInstance } from 'fastify';
import { zStartShuffledns } from '../../../types/tools.js';
import { runManager } from '../../../domain/run-manager.js';

export async function shufflednsRoutes(app: FastifyInstance) {
  app.post('/tools/shuffledns', async (req, reply) => {
    const parsed = zStartShuffledns.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { domain, wordlist, resolvers, mode, flags, extra } = parsed.data;
    const argv: string[] = [];
    if (flags?.json !== false) argv.push('-j');
    if (domain) argv.push('-d', domain);
    if (wordlist) argv.push('-w', wordlist);
    if (resolvers) argv.push('-r', resolvers);
    if (mode) argv.push('-m', mode);
    if (extra?.length) argv.push(...extra);
    const { id } = await runManager.start({ tool: 'shuffledns', argv });
    return { runId: id };
  });
}


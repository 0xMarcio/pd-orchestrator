import Fastify from 'fastify';
import pino from 'pino';
import { runsRoutes } from './routes/runs.js';
import { httpxRoutes } from './routes/tools/httpx.js';
import { naabuRoutes } from './routes/tools/naabu.js';
import { katanaRoutes } from './routes/tools/katana.js';
import { dnsxRoutes } from './routes/tools/dnsx.js';
import { shufflednsRoutes } from './routes/tools/shuffledns.js';
import { asnmapRoutes } from './routes/tools/asnmap.js';
import { cdncheckRoutes } from './routes/tools/cdncheck.js';
import { nucleiRoutes } from './routes/tools/nuclei.js';
import { cvemapRoutes } from './routes/tools/cvemap.js';
import { aixRoutes } from './routes/tools/aix.js';
import { openriskRoutes } from './routes/tools/openrisk.js';

export async function createHttpServer() {
  const app = Fastify({ logger: pino({ level: process.env.LOG_LEVEL ?? 'info' }) as any });
  await runsRoutes(app);
  await httpxRoutes(app);
  await naabuRoutes(app);
  await katanaRoutes(app);
  await dnsxRoutes(app);
  await shufflednsRoutes(app);
  await asnmapRoutes(app);
  await cdncheckRoutes(app);
  await nucleiRoutes(app);
  await cvemapRoutes(app);
  await aixRoutes(app);
  await openriskRoutes(app);
  return app;
}

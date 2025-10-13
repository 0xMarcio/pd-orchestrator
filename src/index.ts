import { env } from './config/env.js';
import { createHttpServer } from './http/server.js';
import { startMcpServers } from './mcp/server.js';
import { db, pool } from './db/drizzle.js';

async function main() {
  // Ensure DB connection works and run migrations if desired via script
  const app = await createHttpServer();
  await app.listen({ port: env.port, host: '0.0.0.0' });
  app.log.info(`HTTP server listening on ${env.port}`);

  // Start MCP (stdio). This will keep listening on stdio; run as separate process when needed.
  // We don't await here to avoid blocking HTTP startup logs.
  startMcpServers().catch((err) => {
    app.log.error({ err }, 'MCP server failed to start');
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});


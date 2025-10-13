import { migrate } from 'drizzle-orm/mysql2/migrator';
import { db, pool } from './drizzle.js';

async function main() {
  await migrate(db, { migrationsFolder: 'src/db/migrations' });
}

main()
  .then(async () => {
    await pool.end();
    // eslint-disable-next-line no-console
    console.log('Migrations completed');
  })
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    await pool.end();
    process.exit(1);
  });


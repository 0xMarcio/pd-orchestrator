import { createPool } from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import { env } from '../config/env.js';

export const pool = createPool({
  uri: env.databaseUrl,
  connectionLimit: 10,
  charset: 'utf8mb4',
});

export const db = drizzle(pool);


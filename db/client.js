/** Neon (Postgres) + Drizzle client。DATABASE_URL は .env(SEC-004: サーバー側 env のみ)。 */
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';
export function createDb(databaseUrl) {
    const sql = neon(databaseUrl);
    return drizzle(sql, { schema });
}

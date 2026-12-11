import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import '../config.js';

let instance: PrismaClient | null = null;
let embedded: PGlite | null = null;
let pool: pg.Pool | null = null;
let initialization: Promise<void> | null = null;
export function getPglite() { return embedded; }
function client() {
  if (instance) return instance;
  if (process.env.DATABASE_URL?.startsWith('postgres')) {
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, options: '-c timezone=UTC' });
  } else {
    const dataDir = process.env.PGLITE_DIR || (process.env.NODE_ENV === 'test' || process.env.VITEST ? 'memory://' : path.resolve('.pgdata'));
    // Existing data is never deleted or rebuilt. Incompatible clusters fail explicitly.
    embedded = new PGlite(dataDir, { extensions: { vector } });
    pool = new pg.Pool();
    pool.query = async (arg: any, values?: any) => {
      const sql = typeof arg === 'string' ? arg : arg.text;
      const res = await embedded!.query(sql, arg.values || values, arg.rowMode ? {
        rowMode: arg.rowMode, parsers: {1082: (v: string) => v, 1114: (v: string) => v, 1184: (v: string) => v, 1700: (v: string) => v}
      } : undefined);
      return { rows: res.rows, fields: res.fields, rowCount: res.affectedRows ?? res.rows.length } as any;
    };
    pool.connect = async () => ({ query: (a: any, b: any) => pool!.query(a,b), release() {}, on() {}, removeListener() {} }) as any;
  }
  instance = new PrismaClient({ adapter: new PrismaPg(pool) });
  return instance;
}
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) { const c = client(); const value = Reflect.get(c, prop); return typeof value === 'function' ? value.bind(c) : value; }
});
export async function migrate() {
  client();
  if (embedded) await embedded.waitReady;
  const connection: any = embedded || await pool!.connect();
  const execute = (sql: string) => embedded ? embedded.exec(sql) : connection.query(sql);
  try {
    await execute('CREATE EXTENSION IF NOT EXISTS vector; CREATE TABLE IF NOT EXISTS "AppMigration" (name text PRIMARY KEY, checksum text NOT NULL, "appliedAt" timestamptz NOT NULL DEFAULT now());');
    await execute('BEGIN');
    await execute("SELECT pg_advisory_xact_lock(2026120800)");
    const query = (sql: string, values?: any[]) => connection.query(sql, values);
    for (const name of fs.readdirSync('prisma/migrations').sort()) {
      const file = path.join('prisma/migrations', name, 'migration.sql');
      if (!fs.existsSync(file)) continue;
      const sql = fs.readFileSync(file, 'utf8');
      const checksum = crypto.createHash('sha256').update(sql).digest('hex');
      const done = await query('SELECT checksum FROM "AppMigration" WHERE name=$1', [name]);
      if (done.rows.length) {
        if (done.rows[0].checksum !== checksum) throw new Error('Migración aplicada modificada: ' + name);
        continue;
      }
      const existing = await query('SELECT to_regclass(\'public."User"\') AS name');
      // Adopt the old baseline only if its schema is already present; preserve all rows.
      if (!(name === '20260318000000_init' && existing.rows[0].name)) await execute(sql);
      await query('INSERT INTO "AppMigration"(name,checksum) VALUES ($1,$2)', [name, checksum]);
    }
    await execute('COMMIT');
  } catch (error) { await execute('ROLLBACK').catch(() => {}); throw error; }
  finally { if (!embedded) connection.release(); }
}
export function initDatabase(): Promise<void> {
  if (!initialization) initialization = migrate().catch(error => { initialization = null; throw error; });
  return initialization;
}
export async function closeDatabase() {
  if (instance) await instance.$disconnect();
  if (embedded) await embedded.close();
  else if (pool) await pool.end();
  instance = null; embedded = null; pool = null; initialization = null;
}


/** Banco de dados: SQLite por padrão, Postgres (Supabase, Render, Neon...) se existir DATABASE_URL. */
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export interface Row { id: string; key_hash: string; save: string | null }
export interface Storage { get(id: string): Promise<Row | null>; create(id: string, hash: string): Promise<void>; save(id: string, json: string): Promise<void>; close(): Promise<void> }

const SCHEMA = 'CREATE TABLE IF NOT EXISTS nb_accounts (id TEXT PRIMARY KEY, key_hash TEXT NOT NULL, save TEXT, created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL)';

export async function openStorage(): Promise<Storage> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: url, max: 5, ssl: process.env.PGSSL === 'off' || /localhost|127\.0\.0\.1|host=\//.test(url) ? undefined : { rejectUnauthorized: process.env.PGSSL_STRICT === '1' } });
    await pool.query(SCHEMA);
    // no Supabase, isto impede que a tabela seja lida pela API pública
    await pool.query('ALTER TABLE nb_accounts ENABLE ROW LEVEL SECURITY').catch(() => {});
    console.log('Banco: Postgres');
    return {
      async get(id) { return (await pool.query('SELECT id,key_hash,save FROM nb_accounts WHERE id=$1', [id])).rows[0] ?? null; },
      async create(id, h) { await pool.query('INSERT INTO nb_accounts VALUES ($1,$2,NULL,$3,$3)', [id, h, Date.now()]); },
      async save(id, j) { await pool.query('UPDATE nb_accounts SET save=$2, updated_at=$3 WHERE id=$1', [id, j, Date.now()]); },
      async close() { await pool.end(); },
    };
  }
  const { DatabaseSync } = await import('node:sqlite');
  const file = process.env.DB_FILE || 'data/nbraz.db'; mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file); db.exec('PRAGMA journal_mode=WAL'); db.exec(SCHEMA);
  const g = db.prepare('SELECT id,key_hash,save FROM nb_accounts WHERE id=?'), c = db.prepare('INSERT INTO nb_accounts VALUES (?,?,NULL,?,?)'), s = db.prepare('UPDATE nb_accounts SET save=?, updated_at=? WHERE id=?');
  console.log('Banco: SQLite em ' + file);
  return {
    async get(id) { return (g.get(id) as unknown as Row) ?? null; },
    async create(id, h) { const t = Date.now(); c.run(id, h, t, t); },
    async save(id, j) { s.run(j, Date.now(), id); },
    async close() { db.close(); },
  };
}

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../database.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

const db = new Database(DB_PATH);

/**
 * Initialize the database by executing the schema.sql file.
 * Uses CREATE TABLE IF NOT EXISTS so existing data is never wiped.
 */
export const initDb = () => {
    try {
        console.log(`📂 Using database at: ${path.resolve(DB_PATH)}`);
        db.pragma('foreign_keys = OFF');
        db.pragma('journal_mode = WAL');

        const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
        const statements = schema
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const chunk of statements) {
            // Strip leading comment lines
            const lines = chunk.split('\n');
            const firstSqlLine = lines.findIndex(line => line.trim() && !/^\s*--/.test(line));
            if (firstSqlLine === -1) continue;

            const statement = lines.slice(firstSqlLine).join('\n').trim();
            if (!statement) continue;

            try {
                db.prepare(statement).run();
            } catch (err) {
                // Ignore "already exists" errors for indexes (safe to re-run)
                if (!err.message.includes('already exists')) {
                    console.error(`❌ Statement failed: ${statement.substring(0, 80)}...`);
                    throw err;
                }
            }
        }

        db.pragma('foreign_keys = ON');

        // ── Safe one-time migrations ────────────────────────────────────────
        // SQLite has no ALTER TABLE ... ADD COLUMN IF NOT EXISTS, so we catch
        // the "duplicate column name" error and ignore it.
        const migrations = [
            'ALTER TABLE maintenance_logs ADD COLUMN completed_at TIMESTAMP',
        ];
        for (const sql of migrations) {
            try { db.prepare(sql).run(); } catch (_) { /* already applied */ }
        }

        console.log('✅ Database initialized successfully.');
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        process.exit(1);
    }
};

export default db;

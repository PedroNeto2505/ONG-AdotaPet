import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../../data/adotapet.db');

export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS ongs (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT NOT NULL,
    telefone TEXT NOT NULL,
    cidade TEXT NOT NULL,
    estado TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pets (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    especie TEXT NOT NULL,
    porte TEXT NOT NULL,
    idade TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'disponivel',
    ongId TEXT NOT NULL,
    FOREIGN KEY (ongId) REFERENCES ongs(id) ON DELETE CASCADE
  );
`);
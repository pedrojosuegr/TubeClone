// src/db/conexao.js
// Abre o banco SQLite e, na primeira execução, cria as tabelas e insere os
// dados de exemplo. O arquivo fica em server/data/tubeclone.db (ou no caminho
// da variável de ambiente DB_PATH).
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pastaAtual = path.dirname(fileURLToPath(import.meta.url));
const caminhoBanco = process.env.DB_PATH || path.join(pastaAtual, '..', '..', 'data', 'tubeclone.db');
const lerSql = (arquivo) => fs.readFileSync(path.join(pastaAtual, arquivo), 'utf8');

let db;

try {
  fs.mkdirSync(path.dirname(caminhoBanco), { recursive: true });
  db = new Database(caminhoBanco);
  db.pragma('foreign_keys = ON'); // o SQLite deixa desligado por padrão

  // user_version = 0 significa "banco recém-criado": monta tudo uma única vez.
  if (db.pragma('user_version', { simple: true }) === 0) {
    db.transaction(() => {
      db.exec(lerSql('schema.sql'));
      db.exec(lerSql('seed.sql'));
      db.pragma('user_version = 1');
    })();
  }
} catch (erro) {
  console.error('Não foi possível abrir o banco de dados em ' + caminhoBanco + ': ' + erro.message);
  process.exit(1);
}

export default db;

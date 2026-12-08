// src/db/conexao.js
// Abre o banco SQLite e, na primeira execução, cria as tabelas, insere os
// dados de exemplo e copia os vídeos de exemplo para a pasta de uploads.
// O arquivo do banco fica em server/data/tubeclone.db (ou no caminho da
// variável de ambiente DB_PATH).
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pastaAtual = path.dirname(fileURLToPath(import.meta.url));
const raizDados = process.env.DB_PATH
  ? path.dirname(process.env.DB_PATH)
  : path.join(pastaAtual, '..', '..', 'data');

const caminhoBanco = process.env.DB_PATH || path.join(raizDados, 'tubeclone.db');

// Onde ficam os arquivos .mp4 enviados pelos usuários.
export const pastaVideos = path.join(raizDados, 'videos');

const lerSql = (arquivo) => fs.readFileSync(path.join(pastaAtual, arquivo), 'utf8');

// Os vídeos do seed precisam existir em disco para poderem ser assistidos.
function copiarVideosDeExemplo() {
  const origem = path.join(pastaAtual, 'videos-exemplo');
  if (!fs.existsSync(origem)) return;

  for (const arquivo of fs.readdirSync(origem)) {
    fs.copyFileSync(path.join(origem, arquivo), path.join(pastaVideos, arquivo));
  }
}

let db;

try {
  fs.mkdirSync(path.dirname(caminhoBanco), { recursive: true });
  fs.mkdirSync(pastaVideos, { recursive: true });

  db = new Database(caminhoBanco);
  db.pragma('foreign_keys = ON'); // o SQLite deixa desligado por padrão

  // user_version = 0 significa "banco recém-criado": monta tudo uma única vez.
  if (db.pragma('user_version', { simple: true }) === 0) {
    db.transaction(() => {
      db.exec(lerSql('schema.sql'));
      db.exec(lerSql('seed.sql'));
      db.pragma('user_version = 1');
    })();

    copiarVideosDeExemplo();
  }
} catch (erro) {
  console.error('Não foi possível abrir o banco de dados em ' + caminhoBanco + ': ' + erro.message);
  process.exit(1);
}

export default db;

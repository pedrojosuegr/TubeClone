// src/repositorio.js
// Único módulo que fala SQL. As rotas só chamam estas funções; se o banco
// mudar (ex.: PostgreSQL), só este arquivo e a pasta db/ precisam mudar.
//
// O vídeo é devolvido no mesmo formato da API:
// { id, titulo, descricao, canal, publicadoEm }, onde "canal" é o nome do canal.
import db from './db/conexao.js';

const SELECT_VIDEO = `
  SELECT v.id, v.titulo, v.descricao, c.nome AS canal, v.publicado_em AS publicadoEm
  FROM videos v
  JOIN canais c ON c.id = v.canal_id`;

const consultas = {
  listar: db.prepare(SELECT_VIDEO + ' ORDER BY v.id'),
  buscar: db.prepare(SELECT_VIDEO + ' WHERE v.id = ?'),
  idDoCanal: db.prepare('SELECT id FROM canais WHERE nome = ?'),
  criarCanal: db.prepare('INSERT INTO canais (nome) VALUES (?)'),
  inserir: db.prepare('INSERT INTO videos (titulo, descricao, canal_id, publicado_em) VALUES (?, ?, ?, ?)'),
  atualizar: db.prepare('UPDATE videos SET titulo = ?, descricao = ?, canal_id = ? WHERE id = ?'),
  remover: db.prepare('DELETE FROM videos WHERE id = ?')
};

// Se o canal já existe usa o existente; senão cria. Devolve o id do canal.
function obterCanalId(nome) {
  const existente = consultas.idDoCanal.get(nome);
  if (existente) return existente.id;
  return consultas.criarCanal.run(nome).lastInsertRowid;
}

export function listar() {
  return consultas.listar.all();
}

export function buscar(id) {
  return consultas.buscar.get(id);
}

export const criar = db.transaction((dados) => {
  const canalId = obterCanalId(dados.canal);
  const data = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD, data local
  const { lastInsertRowid } = consultas.inserir.run(dados.titulo, dados.descricao, canalId, data);
  return buscar(lastInsertRowid);
});

// Altera os campos editáveis; id e publicadoEm nunca mudam.
export const atualizar = db.transaction((id, dados) => {
  const canalId = obterCanalId(dados.canal);
  const { changes } = consultas.atualizar.run(dados.titulo, dados.descricao, canalId, id);
  return changes === 0 ? undefined : buscar(id);
});

export function remover(id) {
  return consultas.remover.run(id).changes > 0;
}

// src/repositorio.js
// Único módulo que fala SQL. As rotas só chamam estas funções; se o banco
// mudar (ex.: PostgreSQL), só este arquivo e a pasta db/ precisam mudar.
//
// O vídeo é devolvido no formato que a API usa:
// { id, titulo, descricao, arquivo, canal, canalId, usuarioId, publicadoEm,
//   curtidas, curtiu }
import db from './db/conexao.js';
import { gerarToken } from './senha.js';

// "curtiu" depende de quem está pedindo: o id do usuário entra como parâmetro.
// Quando ninguém está logado, passamos 0, que não é id de usuário nenhum.
const SELECT_VIDEO = `
  SELECT v.id, v.titulo, v.descricao, v.arquivo,
         c.nome AS canal, c.id AS canalId, c.usuario_id AS usuarioId,
         v.publicado_em AS publicadoEm,
         (SELECT COUNT(*) FROM curtidas WHERE video_id = v.id) AS curtidas,
         EXISTS (SELECT 1 FROM curtidas WHERE video_id = v.id AND usuario_id = ?) AS curtiu
  FROM videos v
  JOIN canais c ON c.id = v.canal_id`;

const consultas = {
  listar: db.prepare(SELECT_VIDEO + ' ORDER BY v.id DESC'),
  listarDoCanal: db.prepare(SELECT_VIDEO + ' WHERE v.canal_id = ? ORDER BY v.id DESC'),
  buscar: db.prepare(SELECT_VIDEO + ' WHERE v.id = ?'),

  inserir: db.prepare(`INSERT INTO videos (titulo, descricao, arquivo, canal_id, publicado_em)
                       VALUES (?, ?, ?, ?, ?)`),
  atualizar: db.prepare('UPDATE videos SET titulo = ?, descricao = ? WHERE id = ?'),
  remover: db.prepare('DELETE FROM videos WHERE id = ?'),
  removerCurtidasDoVideo: db.prepare('DELETE FROM curtidas WHERE video_id = ?'),

  usuarioPorEmail: db.prepare('SELECT id, nome, email, senha FROM usuarios WHERE email = ?'),
  canalDoUsuario: db.prepare('SELECT id, nome FROM canais WHERE usuario_id = ?'),

  criarSessao: db.prepare('INSERT INTO sessoes (token, usuario_id, criada_em) VALUES (?, ?, ?)'),
  removerSessao: db.prepare('DELETE FROM sessoes WHERE token = ?'),
  usuarioDaSessao: db.prepare(`SELECT u.id, u.nome, u.email
                               FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
                               WHERE s.token = ?`),

  curtir: db.prepare('INSERT OR IGNORE INTO curtidas (usuario_id, video_id) VALUES (?, ?)'),
  descurtir: db.prepare('DELETE FROM curtidas WHERE usuario_id = ? AND video_id = ?')
};

// ---------------------------------------------------------------- vídeos

// O SQLite não tem tipo booleano: o EXISTS devolve 0 ou 1. Aqui vira
// true/false, para a API entregar um JSON com booleano de verdade.
const comBooleano = (video) => (video ? { ...video, curtiu: video.curtiu === 1 } : video);

export function listar(usuarioId = 0) {
  return consultas.listar.all(usuarioId).map(comBooleano);
}

export function listarDoCanal(canalId, usuarioId = 0) {
  return consultas.listarDoCanal.all(usuarioId, canalId).map(comBooleano);
}

export function buscar(id, usuarioId = 0) {
  return comBooleano(consultas.buscar.get(usuarioId, id));
}

export const criar = db.transaction((dados, canalId, usuarioId) => {
  const data = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD, data local
  const { lastInsertRowid } = consultas.inserir.run(
    dados.titulo, dados.descricao, dados.arquivo, canalId, data
  );
  return buscar(lastInsertRowid, usuarioId);
});

// Só título e descrição mudam. O arquivo, o canal e a data de publicação não.
export function atualizar(id, dados, usuarioId = 0) {
  const { changes } = consultas.atualizar.run(dados.titulo, dados.descricao, id);
  return changes === 0 ? undefined : buscar(id, usuarioId);
}

// Apaga as curtidas junto, para não deixar registro apontando para nada.
export const remover = db.transaction((id) => {
  consultas.removerCurtidasDoVideo.run(id);
  return consultas.remover.run(id).changes > 0;
});

// ------------------------------------------------------------- curtidas

export function curtir(usuarioId, videoId) {
  consultas.curtir.run(usuarioId, videoId);
}

export function descurtir(usuarioId, videoId) {
  consultas.descurtir.run(usuarioId, videoId);
}

// ------------------------------------------------- usuários e sessões

export function usuarioPorEmail(email) {
  return consultas.usuarioPorEmail.get(email);
}

export function canalDoUsuario(usuarioId) {
  return consultas.canalDoUsuario.get(usuarioId);
}

export function abrirSessao(usuarioId) {
  const token = gerarToken();
  consultas.criarSessao.run(token, usuarioId, new Date().toISOString());
  return token;
}

export function fecharSessao(token) {
  consultas.removerSessao.run(token);
}

export function usuarioDaSessao(token) {
  return consultas.usuarioDaSessao.get(token);
}

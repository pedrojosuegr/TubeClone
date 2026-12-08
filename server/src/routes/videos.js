// src/routes/videos.js
// Rotas do recurso /videos.
//
// Consultar é público. Publicar, alterar, excluir e curtir exigem login, e
// alterar e excluir exigem ainda ser o dono do vídeo.
import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import * as repositorio from '../repositorio.js';
import { validarVideo, extrairCampos } from '../validacao.js';
import { enviarErro } from '../erro.js';
import { identificar, exigirLogin, exigirDono } from '../autenticacao.js';
import { receberVideo } from '../upload.js';
import { pastaVideos } from '../db/conexao.js';

const router = Router();

// Identifica quem está pedindo (se estiver logado) antes de qualquer rota:
// é assim que a resposta sabe dizer se este usuário já curtiu cada vídeo.
router.use(identificar);

const idDoUsuario = (req) => req.usuario?.id ?? 0;

function apagarArquivo(nome) {
  if (!nome) return;
  fs.rm(path.join(pastaVideos, nome), { force: true }, () => {});
}

// Roda para toda rota com :id — valida o id uma vez e já busca o vídeo.
router.param('id', (req, res, next, valor) => {
  const id = Number(valor);

  if (!Number.isInteger(id) || id < 1) {
    return enviarErro(res, 400, 'ID_INVALIDO', 'O id deve ser um número inteiro positivo.');
  }

  req.video = repositorio.buscar(id, idDoUsuario(req));
  if (!req.video) {
    return enviarErro(res, 404, 'VIDEO_NAO_ENCONTRADO', 'Não existe vídeo com o id ' + id + '.');
  }

  next();
});

// GET /videos — lista todos, ou só os de um canal com ?canal=<id>
router.get('/', (req, res) => {
  const canal = req.query.canal;

  if (canal !== undefined) {
    const canalId = Number(canal);
    if (!Number.isInteger(canalId) || canalId < 1) {
      return enviarErro(res, 400, 'CANAL_INVALIDO', 'O canal deve ser um número inteiro positivo.');
    }
    return res.json(repositorio.listarDoCanal(canalId, idDoUsuario(req)));
  }

  res.json(repositorio.listar(idDoUsuario(req)));
});

// GET /videos/:id — consulta individual
router.get('/:id', (req, res) => {
  res.json(req.video);
});

// POST /videos — publica um vídeo, com o arquivo mp4
router.post('/', exigirLogin, receberVideo, (req, res) => {
  const erros = validarVideo(req.body, { exigirArquivo: true, arquivo: req.file });

  if (Object.keys(erros).length > 0) {
    apagarArquivo(req.file?.filename); // não deixa arquivo órfão em disco
    return enviarErro(res, 400, 'VALIDACAO', 'Dados inválidos.', erros);
  }

  const canal = repositorio.canalDoUsuario(req.usuario.id);
  const dados = { ...extrairCampos(req.body), arquivo: req.file.filename };
  const video = repositorio.criar(dados, canal.id, req.usuario.id);

  res.status(201).location('/videos/' + video.id).json(video);
});

// PUT /videos/:id — altera título e descrição
router.put('/:id', exigirLogin, exigirDono, (req, res) => {
  const erros = validarVideo(req.body);
  if (Object.keys(erros).length > 0) {
    return enviarErro(res, 400, 'VALIDACAO', 'Dados inválidos.', erros);
  }

  res.json(repositorio.atualizar(req.video.id, extrairCampos(req.body), req.usuario.id));
});

// DELETE /videos/:id — exclui o registro e o arquivo
router.delete('/:id', exigirLogin, exigirDono, (req, res) => {
  repositorio.remover(req.video.id);
  apagarArquivo(req.video.arquivo);
  res.status(204).end();
});

// POST /videos/:id/curtida — curtir
router.post('/:id/curtida', exigirLogin, (req, res) => {
  repositorio.curtir(req.usuario.id, req.video.id);
  res.json(repositorio.buscar(req.video.id, req.usuario.id));
});

// DELETE /videos/:id/curtida — descurtir
router.delete('/:id/curtida', exigirLogin, (req, res) => {
  repositorio.descurtir(req.usuario.id, req.video.id);
  res.json(repositorio.buscar(req.video.id, req.usuario.id));
});

export default router;

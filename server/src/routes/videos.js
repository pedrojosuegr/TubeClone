// src/routes/videos.js
// Rotas do recurso /videos.
import { Router } from 'express';
import * as repositorio from '../repositorio.js';
import { validarVideo, extrairCampos } from '../validacao.js';
import { enviarErro } from '../erro.js';

const router = Router();

// Roda para toda rota com :id — valida o id uma vez e já busca o vídeo.
router.param('id', (req, res, next, valor) => {
  const id = Number(valor);

  if (!Number.isInteger(id) || id < 1) {
    return enviarErro(res, 400, 'ID_INVALIDO', 'O id deve ser um número inteiro positivo.');
  }

  req.video = repositorio.buscar(id);
  if (!req.video) {
    return enviarErro(res, 404, 'VIDEO_NAO_ENCONTRADO', 'Não existe vídeo com o id ' + id + '.');
  }

  next();
});

// GET /videos — lista todos
router.get('/', (req, res) => {
  res.json(repositorio.listar());
});

// GET /videos/:id — consulta individual
router.get('/:id', (req, res) => {
  res.json(req.video);
});

// POST /videos — cria
router.post('/', (req, res) => {
  const erros = validarVideo(req.body);
  if (Object.keys(erros).length > 0) {
    return enviarErro(res, 400, 'VALIDACAO', 'Dados inválidos.', erros);
  }

  const video = repositorio.criar(extrairCampos(req.body));
  res.status(201).location('/videos/' + video.id).json(video);
});

// PUT /videos/:id — altera (substitui os campos editáveis)
router.put('/:id', (req, res) => {
  const erros = validarVideo(req.body);
  if (Object.keys(erros).length > 0) {
    return enviarErro(res, 400, 'VALIDACAO', 'Dados inválidos.', erros);
  }

  res.json(repositorio.atualizar(req.video.id, extrairCampos(req.body)));
});

// DELETE /videos/:id — exclui
router.delete('/:id', (req, res) => {
  repositorio.remover(req.video.id);
  res.status(204).end();
});

export default router;

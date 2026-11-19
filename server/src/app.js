// src/app.js
// Monta a aplicação Express (sem abrir a porta — isso fica em server.js).
import express from 'express';
import videosRouter from './routes/videos.js';
import { enviarErro } from './erro.js';

const app = express();

app.use(express.json());
app.use('/videos', videosRouter);

// Rota inexistente
app.use((req, res) => {
  enviarErro(res, 404, 'ROTA_NAO_ENCONTRADA', 'A rota ' + req.method + ' ' + req.path + ' não existe.');
});

// Erros não tratados (inclui JSON malformado no corpo da requisição)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return enviarErro(res, 400, 'JSON_INVALIDO', 'O corpo da requisição não é um JSON válido.');
  }

  console.error(err);
  enviarErro(res, 500, 'ERRO_INTERNO', 'Erro interno do servidor.');
});

export default app;

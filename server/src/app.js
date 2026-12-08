// src/app.js
// Monta a aplicação Express (sem abrir a porta — isso fica em server.js).
import express from 'express';
import videosRouter from './routes/videos.js';
import { enviarErro } from './erro.js';

const app = express();

// CORS: o cliente roda em outra porta (Live Server, 5500) e o navegador
// bloqueia a chamada sem estes cabeçalhos. A requisição OPTIONS que o
// navegador envia antes de PUT e DELETE é respondida aqui, com 204.
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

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

  // Falha do banco (arquivo inacessível, tabela ausente, constraint...).
  // O detalhe técnico vai só para o log; o cliente recebe uma mensagem genérica.
  if (typeof err.code === 'string' && err.code.startsWith('SQLITE')) {
    console.error('Erro de banco de dados:', err.code, err.message);
    return enviarErro(res, 500, 'ERRO_BANCO', 'Erro ao acessar o banco de dados.');
  }

  console.error(err);
  enviarErro(res, 500, 'ERRO_INTERNO', 'Erro interno do servidor.');
});

export default app;

// src/app.js
// Monta a aplicação Express (sem abrir a porta — isso fica em server.js).
import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import videosRouter from './routes/videos.js';
import sessaoRouter from './routes/sessao.js';
import { enviarErro } from './erro.js';
import { pastaVideos } from './db/conexao.js';
import { TAMANHO_MAXIMO } from './upload.js';

const app = express();

// CORS: o cliente roda em outra porta (Live Server, 5500) e o navegador
// bloqueia a chamada sem estes cabeçalhos. A requisição OPTIONS que o
// navegador envia antes de PUT e DELETE é respondida aqui, com 204.
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());

// Serve os arquivos de vídeo. O express.static aceita requisições parciais
// (cabeçalho Range), que é o que permite arrastar a barra do player.
app.use('/arquivos', express.static(pastaVideos));

app.use('/sessao', sessaoRouter);
app.use('/videos', videosRouter);

// O próprio servidor entrega o front-end: abrir http://localhost:3000 já
// mostra a aplicação, sem precisar de um segundo servidor para os arquivos.
// Fica depois das rotas da API para nunca passar na frente delas.
const pastaCliente = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'client');
app.use(express.static(pastaCliente));

// Rota inexistente
app.use((req, res) => {
  enviarErro(res, 404, 'ROTA_NAO_ENCONTRADA', 'A rota ' + req.method + ' ' + req.path + ' não existe.');
});

// Erros não tratados
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return enviarErro(res, 400, 'JSON_INVALIDO', 'O corpo da requisição não é um JSON válido.');
  }

  // Falhas do upload (arquivo grande demais, campo errado, mais de um arquivo).
  if (err instanceof multer.MulterError) {
    const mensagem = err.code === 'LIMIT_FILE_SIZE'
      ? 'O arquivo passa do limite de ' + (TAMANHO_MAXIMO / 1024 / 1024) + ' MB.'
      : 'Não foi possível receber o arquivo enviado.';
    return enviarErro(res, 400, 'UPLOAD_INVALIDO', mensagem, { arquivo: mensagem });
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

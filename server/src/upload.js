// src/upload.js
// Recebe o arquivo de vídeo enviado pelo formulário.
//
// O formulário manda os dados como "multipart/form-data", que é o formato de
// envio de arquivo. O express.json() não lê esse formato, por isso existe o
// multer: ele separa o arquivo dos campos de texto e grava o arquivo em disco.
//
// O arquivo NÃO é guardado dentro do banco: vai para server/data/videos/ e o
// banco guarda só o nome dele. Binário dentro do banco incha o arquivo e deixa
// as consultas lentas.
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { pastaVideos } from './db/conexao.js';

const TAMANHO_MAXIMO = 100 * 1024 * 1024; // 100 MB

const armazenamento = multer.diskStorage({
  destination: (req, arquivo, pronto) => pronto(null, pastaVideos),

  // Nome novo e aleatório: evita que dois envios com o mesmo nome se
  // sobrescrevam, e impede que o nome vindo do usuário vire um caminho
  // (algo como "../../app.js").
  filename: (req, arquivo, pronto) => {
    pronto(null, crypto.randomBytes(16).toString('hex') + path.extname(arquivo.originalname).toLowerCase());
  }
});

function soMp4(req, arquivo, pronto) {
  const ehMp4 = arquivo.mimetype === 'video/mp4' || path.extname(arquivo.originalname).toLowerCase() === '.mp4';
  pronto(null, ehMp4);
}

export const receberVideo = multer({
  storage: armazenamento,
  limits: { fileSize: TAMANHO_MAXIMO, files: 1 },
  fileFilter: soMp4
}).single('arquivo');

export { TAMANHO_MAXIMO };

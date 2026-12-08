// src/autenticacao.js
// Middlewares de autenticação.
//
// Como funciona: ao fazer login, o servidor gera um token aleatório, grava na
// tabela de sessões e devolve ao cliente. A cada requisição seguinte o cliente
// manda esse token no cabeçalho "Authorization: Bearer <token>", e aqui o
// token é trocado pelo usuário dono dele.
import * as repositorio from './repositorio.js';
import { enviarErro } from './erro.js';

function tokenDaRequisicao(req) {
  const cabecalho = req.get('Authorization') || '';
  return cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : null;
}

// Identifica o usuário se houver token, mas deixa passar quem não está logado.
// Usado nas rotas públicas, para saber se o visitante já curtiu cada vídeo.
export function identificar(req, res, next) {
  const token = tokenDaRequisicao(req);
  req.usuario = token ? repositorio.usuarioDaSessao(token) : undefined;
  next();
}

// Exige login. Responde 401 a quem não está autenticado.
export function exigirLogin(req, res, next) {
  if (!req.usuario) {
    return enviarErro(res, 401, 'NAO_AUTENTICADO', 'É preciso estar logado para fazer isso.');
  }
  next();
}

// Exige ser o dono do vídeo. Responde 403 a quem está logado mas não é o dono.
// Depende de req.video, preenchido pelo router.param.
export function exigirDono(req, res, next) {
  if (req.video.usuarioId !== req.usuario.id) {
    return enviarErro(res, 403, 'NAO_E_DONO', 'Este vídeo é de outro canal.');
  }
  next();
}

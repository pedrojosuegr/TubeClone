// src/routes/sessao.js
// Entrar e sair da aplicação.
import { Router } from 'express';
import * as repositorio from '../repositorio.js';
import { validarLogin } from '../validacao.js';
import { conferir } from '../senha.js';
import { enviarErro } from '../erro.js';
import { identificar, exigirLogin } from '../autenticacao.js';

const router = Router();

// POST /sessao — login. Devolve o usuário, o canal dele e o token.
router.post('/', (req, res) => {
  const erros = validarLogin(req.body);
  if (Object.keys(erros).length > 0) {
    return enviarErro(res, 400, 'VALIDACAO', 'Dados inválidos.', erros);
  }

  const usuario = repositorio.usuarioPorEmail(req.body.email.trim().toLowerCase());

  // A mesma resposta para e-mail inexistente e senha errada, de propósito:
  // dizer qual dos dois falhou revelaria quais e-mails têm conta.
  if (!usuario || !conferir(req.body.senha, usuario.senha)) {
    return enviarErro(res, 401, 'CREDENCIAIS_INVALIDAS', 'E-mail ou senha incorretos.');
  }

  const canal = repositorio.canalDoUsuario(usuario.id);

  res.status(201).json({
    token: repositorio.abrirSessao(usuario.id),
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
    canal
  });
});

// DELETE /sessao — logout. Apaga a sessão no servidor.
router.delete('/', identificar, exigirLogin, (req, res) => {
  const cabecalho = req.get('Authorization') || '';
  repositorio.fecharSessao(cabecalho.slice(7));
  res.status(204).end();
});

export default router;

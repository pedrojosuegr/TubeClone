// js/api.js
// Único módulo que conversa com a API REST (Etapas 06 e 07).
// Os componentes nunca chamam fetch: eles chamam estas funções.

export const URL_API = 'http://localhost:3000';

// Erro de API com os detalhes por campo que o servidor devolve no 400.
class ErroApi extends Error {
  constructor(mensagem, detalhes) {
    super(mensagem);
    this.detalhes = detalhes || null;
  }
}

// Faz a requisição e traduz a resposta (ou a falha) para o resto do app.
async function pedir(caminho, opcoes = {}) {
  let resposta;

  try {
    resposta = await fetch(URL_API + caminho, {
      ...opcoes,
      headers: opcoes.corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: opcoes.corpo ? JSON.stringify(opcoes.corpo) : undefined
    });
  } catch {
    // A rede falhou: o servidor provavelmente não está rodando.
    throw new ErroApi('Não foi possível falar com a API. O servidor está rodando em ' + URL_API + '?');
  }

  if (resposta.status === 204) return null; // DELETE: sem corpo

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    dados = null;
  }

  if (!resposta.ok) {
    const erro = dados?.erro;
    throw new ErroApi(erro?.mensagem || 'A API respondeu com status ' + resposta.status + '.', erro?.detalhes);
  }

  return dados;
}

export const listar = () => pedir('/videos');
export const buscar = (id) => pedir('/videos/' + id);
export const criar = (dados) => pedir('/videos', { method: 'POST', corpo: dados });
export const atualizar = (id, dados) => pedir('/videos/' + id, { method: 'PUT', corpo: dados });
export const remover = (id) => pedir('/videos/' + id, { method: 'DELETE' });

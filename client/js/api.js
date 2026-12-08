// js/api.js
// Único módulo que conversa com a API REST. Os componentes nunca chamam
// fetch: eles chamam estas funções.
//
// Depois do login, o token é mandado em todas as requisições no cabeçalho
// Authorization. É assim que o servidor sabe quem está pedindo.

export const URL_API = 'http://localhost:3000';

let token = null;

export function definirToken(novo) {
  token = novo;
}

// Erro de API com os detalhes por campo que o servidor devolve no 400.
class ErroApi extends Error {
  constructor(mensagem, codigo, detalhes) {
    super(mensagem);
    this.codigo = codigo || null;
    this.detalhes = detalhes || null;
  }
}

async function pedir(caminho, { metodo = 'GET', corpo, formulario } = {}) {
  const cabecalhos = {};
  if (token) cabecalhos.Authorization = 'Bearer ' + token;
  if (corpo) cabecalhos['Content-Type'] = 'application/json';

  let resposta;
  try {
    resposta = await fetch(URL_API + caminho, {
      method: metodo,
      headers: cabecalhos,
      // FormData vai cru: o navegador monta o multipart e põe o
      // Content-Type sozinho, com o separador que ele escolheu.
      body: formulario || (corpo ? JSON.stringify(corpo) : undefined)
    });
  } catch {
    throw new ErroApi('Não foi possível falar com a API. O servidor está rodando em ' + URL_API + '?');
  }

  if (resposta.status === 204) return null;

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    dados = null;
  }

  if (!resposta.ok) {
    const erro = dados?.erro;
    throw new ErroApi(
      erro?.mensagem || 'A API respondeu com status ' + resposta.status + '.',
      erro?.codigo,
      erro?.detalhes
    );
  }

  return dados;
}

// Endereço do arquivo de vídeo, para o <video src="...">
export const urlDoArquivo = (nome) => URL_API + '/arquivos/' + nome;

export const entrar = (email, senha) => pedir('/sessao', { metodo: 'POST', corpo: { email, senha } });
export const sair = () => pedir('/sessao', { metodo: 'DELETE' });

export const listar = () => pedir('/videos');
export const listarDoCanal = (canalId) => pedir('/videos?canal=' + canalId);
export const buscar = (id) => pedir('/videos/' + id);
export const criar = (formulario) => pedir('/videos', { metodo: 'POST', formulario });
export const atualizar = (id, dados) => pedir('/videos/' + id, { metodo: 'PUT', corpo: dados });
export const remover = (id) => pedir('/videos/' + id, { metodo: 'DELETE' });

export const curtir = (id) => pedir('/videos/' + id + '/curtida', { metodo: 'POST' });
export const descurtir = (id) => pedir('/videos/' + id + '/curtida', { metodo: 'DELETE' });

// src/validacao.js
// Validação dos dados que chegam nas requisições. Cada função devolve um
// objeto { campo: mensagem }; objeto vazio significa "tudo válido".

export function validarVideo(corpo, { exigirArquivo = false, arquivo = null } = {}) {
  const erros = {};

  if (typeof corpo?.titulo !== 'string' || corpo.titulo.trim().length < 3) {
    erros.titulo = 'O título é obrigatório e deve ter pelo menos 3 caracteres.';
  }
  if (corpo?.descricao !== undefined && typeof corpo.descricao !== 'string') {
    erros.descricao = 'A descrição deve ser um texto.';
  }
  if (exigirArquivo && !arquivo) {
    erros.arquivo = 'Selecione um arquivo de vídeo em MP4.';
  }

  return erros;
}

export function validarLogin(corpo) {
  const erros = {};
  const email = typeof corpo?.email === 'string' ? corpo.email.trim() : '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erros.email = 'Informe um e-mail válido.';
  }
  if (typeof corpo?.senha !== 'string' || corpo.senha.length < 4) {
    erros.senha = 'A senha deve ter pelo menos 4 caracteres.';
  }

  return erros;
}

// Mantém só os campos aceitos, já sem espaços nas pontas. É o que impede o
// cliente de gravar campos que a API não deveria aceitar.
export function extrairCampos(corpo) {
  return {
    titulo: corpo.titulo.trim(),
    descricao: (corpo.descricao ?? '').trim()
  };
}

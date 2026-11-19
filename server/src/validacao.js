// src/validacao.js
// Validação do corpo de um vídeo. Devolve um objeto { campo: mensagem };
// objeto vazio significa "tudo válido".

export function validarVideo(corpo) {
  const erros = {};

  if (typeof corpo?.titulo !== 'string' || corpo.titulo.trim().length < 3) {
    erros.titulo = 'O título é obrigatório e deve ter pelo menos 3 caracteres.';
  }
  if (typeof corpo?.canal !== 'string' || corpo.canal.trim() === '') {
    erros.canal = 'O canal é obrigatório.';
  }
  if (corpo?.descricao !== undefined && typeof corpo.descricao !== 'string') {
    erros.descricao = 'A descrição deve ser um texto.';
  }

  return erros;
}

// Mantém só os campos aceitos, já sem espaços nas pontas.
export function extrairCampos(corpo) {
  return {
    titulo: corpo.titulo.trim(),
    descricao: (corpo.descricao ?? '').trim(),
    canal: corpo.canal.trim()
  };
}

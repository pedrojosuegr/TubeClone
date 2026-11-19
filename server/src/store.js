// src/store.js
// "Banco" em memória. Os dados voltam ao estado inicial quando o servidor
// reinicia; a persistência de verdade é tema da Etapa 07.

const videos = [
  { id: 1, titulo: 'Como estruturar um projeto HTML semântico', descricao: '', canal: 'Canal Exemplo', publicadoEm: '2026-09-01' },
  { id: 2, titulo: 'Introdução ao CSS responsivo', descricao: '', canal: 'Canal Exemplo', publicadoEm: '2026-08-25' },
  { id: 3, titulo: 'Primeiros passos com JavaScript', descricao: '', canal: 'Canal Exemplo', publicadoEm: '2026-08-18' },
  { id: 4, titulo: 'Meu primeiro layout com Flexbox', descricao: '', canal: 'Canal de Pedro', publicadoEm: '2026-10-10' },
  { id: 5, titulo: 'Entendendo o CSS Grid', descricao: '', canal: 'Canal de Pedro', publicadoEm: '2026-10-03' }
];

let proximoId = videos.length + 1;

export function listar() {
  return videos;
}

export function buscar(id) {
  return videos.find((video) => video.id === id);
}

export function criar(dados) {
  const video = {
    id: proximoId++,
    ...dados,
    publicadoEm: new Date().toLocaleDateString('sv-SE') // AAAA-MM-DD, data local
  };
  videos.push(video);
  return video;
}

// Substitui os campos editáveis; id e publicadoEm nunca mudam.
export function atualizar(id, dados) {
  const video = buscar(id);
  if (!video) return undefined;
  Object.assign(video, dados);
  return video;
}

export function remover(id) {
  const posicao = videos.findIndex((video) => video.id === id);
  if (posicao === -1) return false;
  videos.splice(posicao, 1);
  return true;
}

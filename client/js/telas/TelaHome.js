// js/telas/TelaHome.js
// Tela inicial: os vídeos públicos de todos os canais, com busca.
// Aqui a lista vem SEM os botões de gerenciar: editar e excluir só existem
// na tela do canal, onde estão os vídeos do próprio usuário.
import Status from '../componentes/Status.js';
import ListaVideos from '../componentes/ListaVideos.js';

export default {
  name: 'TelaHome',

  components: { Status, ListaVideos },

  props: {
    videos: { type: Array, required: true },
    busca: { type: String, default: '' },
    carregando: { type: Boolean, default: false },
    erro: { type: String, default: '' }
  },

  emits: ['abrir', 'recarregar', 'atualizar-busca'],

  template: `
    <section class="busca">
      <label for="busca">Pesquisar por título</label>
      <input id="busca" type="search" placeholder="Digite um título..."
             :value="busca" @input="$emit('atualizar-busca', $event.target.value)">
    </section>

    <h2>Vídeos públicos</h2>

    <Status :carregando="carregando" :erro="erro" @tentar-novamente="$emit('recarregar')" />

    <ListaVideos
      v-if="!carregando && !erro"
      :videos="videos"
      mensagem-vazia="Nenhum vídeo encontrado para esta pesquisa."
      @abrir="$emit('abrir', $event)" />
  `
};

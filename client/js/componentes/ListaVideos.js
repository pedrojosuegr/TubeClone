// js/componentes/ListaVideos.js
// A grade de vídeos. Usa o CartaoVideo (componente dentro de componente) e
// repassa ao pai os eventos que vêm de cada cartão.
// É reutilizada na tela inicial e na tela do canal; o que muda é a prop
// "gerenciar" e a lista que recebe.
import CartaoVideo from './CartaoVideo.js';

export default {
  name: 'ListaVideos',

  components: { CartaoVideo },

  props: {
    videos: { type: Array, required: true },
    gerenciar: { type: Boolean, default: false },
    mensagemVazia: { type: String, default: 'Nenhum vídeo encontrado.' }
  },

  emits: ['abrir', 'editar', 'excluir'],

  template: `
    <p v-if="videos.length === 0" class="vazio">{{ mensagemVazia }}</p>

    <div v-else class="grade">
      <CartaoVideo
        v-for="video in videos"
        :key="video.id"
        :video="video"
        :gerenciar="gerenciar"
        @abrir="$emit('abrir', $event)"
        @editar="$emit('editar', $event)"
        @excluir="$emit('excluir', $event)" />
    </div>
  `
};

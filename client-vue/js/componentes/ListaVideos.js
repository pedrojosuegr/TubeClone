// js/componentes/ListaVideos.js
// Componente de lista. Usa o CartaoVideo (componente dentro de componente) e
// repassa para o pai os eventos que vêm de cada cartão.
import CartaoVideo from './CartaoVideo.js';

export default {
  name: 'ListaVideos',

  components: { CartaoVideo },

  props: {
    videos: { type: Array, required: true }
  },

  emits: ['ver', 'editar', 'excluir'],

  template: `
    <p v-if="videos.length === 0" class="vazio">Nenhum vídeo encontrado.</p>

    <div v-else class="grade">
      <CartaoVideo
        v-for="video in videos"
        :key="video.id"
        :video="video"
        @ver="$emit('ver', $event)"
        @editar="$emit('editar', $event)"
        @excluir="$emit('excluir', $event)" />
    </div>
  `
};

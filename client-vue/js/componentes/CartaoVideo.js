// js/componentes/CartaoVideo.js
// COMPONENTIZAÇÃO: um vídeo da lista.
// REUTILIZAÇÃO: o mesmo componente desenha todos os cartões (v-for na lista).
// COMUNICAÇÃO: recebe o vídeo por props e emite eventos para o pai decidir
// o que fazer — o cartão não conhece a API nem o estado da aplicação.
export default {
  name: 'CartaoVideo',

  props: {
    video: { type: Object, required: true }
  },

  emits: ['ver', 'editar', 'excluir'],

  template: `
    <article class="cartao">
      <h3 class="cartao__titulo">{{ video.titulo }}</h3>
      <p class="cartao__canal">{{ video.canal }}</p>
      <p class="cartao__data">Publicado em {{ video.publicadoEm }}</p>

      <div class="cartao__acoes">
        <button type="button" @click="$emit('ver', video)">Ver</button>
        <button type="button" @click="$emit('editar', video)">Editar</button>
        <button type="button" class="botao--perigo" @click="$emit('excluir', video)">Excluir</button>
      </div>
    </article>
  `
};

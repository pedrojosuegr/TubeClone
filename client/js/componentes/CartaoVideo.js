// js/componentes/CartaoVideo.js
// COMPONENTIZAÇÃO: um vídeo da lista.
// REUTILIZAÇÃO: o mesmo componente desenha todos os cartões, na tela inicial
// e na tela do canal. A prop "gerenciar" é o que decide se os botões de
// editar e excluir aparecem — na tela inicial não aparecem.
// COMUNICAÇÃO: recebe o vídeo por props e emite eventos; o cartão não conhece
// a API nem o estado da aplicação.
export default {
  name: 'CartaoVideo',

  props: {
    video: { type: Object, required: true },
    gerenciar: { type: Boolean, default: false }
  },

  emits: ['abrir', 'editar', 'excluir'],

  template: `
    <article class="cartao">
      <button type="button" class="cartao__capa" @click="$emit('abrir', video)" :aria-label="'Assistir ' + video.titulo">▶</button>

      <h3 class="cartao__titulo">
        <a href="#" @click.prevent="$emit('abrir', video)">{{ video.titulo }}</a>
      </h3>
      <p class="cartao__canal">{{ video.canal }}</p>
      <p class="cartao__data">
        {{ video.publicadoEm }} · {{ video.curtidas }} {{ video.curtidas === 1 ? 'curtida' : 'curtidas' }}
      </p>

      <div v-if="gerenciar" class="cartao__acoes">
        <button type="button" @click="$emit('editar', video)">Editar</button>
        <button type="button" class="botao--perigo" @click="$emit('excluir', video)">Excluir</button>
      </div>
    </article>
  `
};

// js/componentes/DetalheVideo.js
// Tela de VISUALIZAR um vídeo. Também só recebe props e emite eventos.
export default {
  name: 'DetalheVideo',

  props: {
    video: { type: Object, required: true }
  },

  emits: ['fechar', 'editar', 'excluir'],

  template: `
    <section class="detalhe" aria-labelledby="detalhe-titulo">
      <div class="detalhe__player" aria-label="Área do vídeo">▶</div>

      <h2 id="detalhe-titulo">{{ video.titulo }}</h2>
      <p class="detalhe__meta">{{ video.canal }} · {{ video.publicadoEm }}</p>
      <p class="detalhe__descricao">{{ video.descricao || 'Sem descrição.' }}</p>

      <div class="detalhe__acoes">
        <button type="button" @click="$emit('editar', video)">Editar</button>
        <button type="button" class="botao--perigo" @click="$emit('excluir', video)">Excluir</button>
        <button type="button" class="botao--secundario" @click="$emit('fechar')">Voltar à lista</button>
      </div>
    </section>
  `
};

// js/telas/TelaVideo.js
// Tela do vídeo: o player com o arquivo mp4 que está no servidor, os dados
// do vídeo e o botão de curtir. Editar e excluir só aparecem para o dono.
import Status from '../componentes/Status.js';
import { urlDoArquivo } from '../api.js';

export default {
  name: 'TelaVideo',

  components: { Status },

  props: {
    video: { type: Object, default: null },
    usuario: { type: Object, required: true },
    carregando: { type: Boolean, default: false },
    erro: { type: String, default: '' }
  },

  emits: ['curtir', 'editar', 'excluir', 'voltar'],

  computed: {
    endereco() {
      return this.video ? urlDoArquivo(this.video.arquivo) : '';
    },
    ehDono() {
      return this.video?.usuarioId === this.usuario.id;
    }
  },

  template: `
    <Status :carregando="carregando" :erro="erro" @tentar-novamente="$emit('voltar')" />

    <section v-if="video && !carregando" class="video" aria-labelledby="video-titulo">
      <video class="video__player" :src="endereco" controls preload="metadata"></video>

      <h2 id="video-titulo">{{ video.titulo }}</h2>
      <p class="video__meta">{{ video.canal }} · publicado em {{ video.publicadoEm }}</p>
      <p class="video__descricao">{{ video.descricao || 'Sem descrição.' }}</p>

      <div class="video__acoes">
        <button type="button" :class="{ 'botao--curtido': video.curtiu }" @click="$emit('curtir', video)">
          {{ video.curtiu ? 'Curtido' : 'Curtir' }} ({{ video.curtidas }})
        </button>

        <template v-if="ehDono">
          <button type="button" class="botao--secundario" @click="$emit('editar', video)">Editar</button>
          <button type="button" class="botao--perigo" @click="$emit('excluir', video)">Excluir</button>
        </template>

        <button type="button" class="botao--secundario" @click="$emit('voltar')">Voltar</button>
      </div>
    </section>
  `
};

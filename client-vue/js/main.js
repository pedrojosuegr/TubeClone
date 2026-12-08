// js/main.js
// Componente raiz: monta a tela juntando os componentes e ligando-os ao estado.
// É o único que conhece as ações; os componentes filhos só avisam o que o
// usuário fez, por eventos.
import { createApp } from '../vendor/vue.esm-browser.prod.js';
import { estado, videosFiltrados, acoes } from './estado.js';

import Status from './componentes/Status.js';
import ListaVideos from './componentes/ListaVideos.js';
import DetalheVideo from './componentes/DetalheVideo.js';
import FormularioVideo from './componentes/FormularioVideo.js';

const App = {
  components: { Status, ListaVideos, DetalheVideo, FormularioVideo },

  // Expõe o estado compartilhado e o filtro para o template.
  setup() {
    return { estado, videosFiltrados, acoes };
  },

  methods: {
    confirmarExclusao(video) {
      if (window.confirm('Excluir o vídeo "' + video.titulo + '"?')) {
        acoes.excluir(video.id);
      }
    }
  },

  // Consulta a API assim que a aplicação aparece na tela.
  mounted() {
    acoes.carregar();
  },

  template: `
    <header class="cabecalho">
      <div class="cabecalho__interno">
        <h1>TubeClone</h1>
        <button type="button" @click="acoes.abrirFormulario(null)">Publicar vídeo</button>
      </div>
    </header>

    <main class="pagina">
      <p v-if="estado.aviso" class="aviso" role="status">{{ estado.aviso }}</p>

      <!-- Formulário de criar/editar -->
      <FormularioVideo
        v-if="estado.emEdicao"
        :video="estado.emEdicao"
        :salvando="estado.salvando"
        :erros-api="estado.errosCampos"
        :key="estado.emEdicao.id ?? 'novo'"
        @salvar="acoes.salvar($event)"
        @cancelar="acoes.fecharFormulario()" />

      <!-- Tela de visualizar -->
      <template v-else-if="estado.selecionado">
        <DetalheVideo
          :video="estado.selecionado"
          @editar="acoes.abrirFormulario($event)"
          @excluir="confirmarExclusao($event)"
          @fechar="acoes.fecharDetalhe()" />
      </template>

      <!-- Tela de consultar -->
      <template v-else>
        <section class="busca">
          <label for="busca">Pesquisar por título</label>
          <input id="busca" type="search" v-model="estado.busca" placeholder="Digite um título...">
        </section>

        <Status
          :carregando="estado.carregando"
          :erro="estado.erro"
          @tentar-novamente="acoes.carregar()" />

        <ListaVideos
          v-if="!estado.carregando && !estado.erro"
          :videos="videosFiltrados"
          @ver="acoes.ver($event.id)"
          @editar="acoes.abrirFormulario($event)"
          @excluir="confirmarExclusao($event)" />
      </template>
    </main>

    <footer class="rodape"><p>&copy; 2026 TubeClone — Etapa 08 (Vue 3)</p></footer>
  `
};

createApp(App).mount('#app');

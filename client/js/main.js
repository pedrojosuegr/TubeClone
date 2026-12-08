// js/main.js
// Componente raiz: escolhe qual tela mostrar e liga os eventos dos
// componentes às ações do estado. É o único que conhece as ações; os
// componentes filhos só avisam o que o usuário fez.
import { createApp } from '../vendor/vue.esm-browser.prod.js';
import { estado, videosFiltrados, logado, acoes } from './estado.js';

import Cabecalho from './componentes/Cabecalho.js';
import TelaLogin from './telas/TelaLogin.js';
import TelaHome from './telas/TelaHome.js';
import TelaCanal from './telas/TelaCanal.js';
import TelaVideo from './telas/TelaVideo.js';

const App = {
  components: { Cabecalho, TelaLogin, TelaHome, TelaCanal, TelaVideo },

  // Expõe o estado compartilhado e os valores derivados para o template.
  setup() {
    return { estado, videosFiltrados, logado, acoes };
  },

  methods: {
    async publicar(formulario, limparFormulario) {
      const deuCerto = await acoes.publicar(formulario);
      if (deuCerto) limparFormulario();
    },

    // Editar a partir da tela do vídeo leva para o canal, com o formulário
    // já aberto no vídeo escolhido.
    async editar(video) {
      if (estado.tela !== 'canal') await acoes.irPara('canal');
      acoes.abrirEdicao(video);
    },

    confirmarExclusao(video) {
      if (window.confirm('Excluir o vídeo "' + video.titulo + '"? O arquivo também é apagado.')) {
        acoes.excluir(video.id);
      }
    }
  },

  // Recupera a sessão guardada, se o usuário já tinha entrado.
  mounted() {
    acoes.iniciar();
  },

  template: `
    <!-- Sem login, só a tela de entrada -->
    <TelaLogin
      v-if="!logado"
      :salvando="estado.salvando"
      :erro="estado.erro"
      :erros-api="estado.errosCampos"
      @entrar="acoes.entrar" />

    <template v-else>
      <Cabecalho
        :usuario="estado.usuario"
        :tela="estado.tela"
        @navegar="acoes.irPara($event)"
        @sair="acoes.sair()" />

      <main class="pagina">
        <p v-if="estado.aviso" class="aviso" role="status">{{ estado.aviso }}</p>

        <TelaHome
          v-if="estado.tela === 'home'"
          :videos="videosFiltrados"
          :busca="estado.busca"
          :carregando="estado.carregando"
          :erro="estado.erro"
          @atualizar-busca="estado.busca = $event"
          @abrir="acoes.abrirVideo($event.id)"
          @recarregar="acoes.carregar()" />

        <TelaCanal
          v-else-if="estado.tela === 'canal'"
          :canal="estado.canal"
          :videos="estado.videos"
          :em-edicao="estado.emEdicao"
          :salvando="estado.salvando"
          :carregando="estado.carregando"
          :erro="estado.erro"
          :erros-api="estado.errosCampos"
          @publicar="publicar"
          @salvar="acoes.salvarEdicao($event)"
          @cancelar-edicao="acoes.fecharEdicao()"
          @abrir="acoes.abrirVideo($event.id)"
          @editar="editar($event)"
          @excluir="confirmarExclusao($event)"
          @recarregar="acoes.carregarMeuCanal()" />

        <TelaVideo
          v-else-if="estado.tela === 'video'"
          :video="estado.selecionado"
          :usuario="estado.usuario"
          :carregando="estado.carregando"
          :erro="estado.erro"
          @curtir="acoes.alternarCurtida($event)"
          @editar="editar($event)"
          @excluir="confirmarExclusao($event)"
          @voltar="acoes.voltar()" />
      </main>

      <footer class="rodape"><p>&copy; 2026 TubeClone</p></footer>
    </template>
  `
};

createApp(App).mount('#app');

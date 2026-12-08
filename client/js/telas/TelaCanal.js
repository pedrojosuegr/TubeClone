// js/telas/TelaCanal.js
// O canal do usuário logado: o formulário de publicar e os vídeos dele,
// estes sim com os botões de editar e excluir.
//
// Reaproveita três componentes sem mudar nada neles: o FormularioVideo (aqui
// no modo publicar, com o campo de arquivo), a ListaVideos (agora com
// gerenciar="true") e o Status.
import Status from '../componentes/Status.js';
import ListaVideos from '../componentes/ListaVideos.js';
import FormularioVideo from '../componentes/FormularioVideo.js';

export default {
  name: 'TelaCanal',

  components: { Status, ListaVideos, FormularioVideo },

  props: {
    canal: { type: Object, required: true },
    videos: { type: Array, required: true },
    emEdicao: { type: Object, default: null },
    salvando: { type: Boolean, default: false },
    carregando: { type: Boolean, default: false },
    erro: { type: String, default: '' },
    errosApi: { type: Object, default: () => ({}) }
  },

  emits: ['publicar', 'salvar', 'cancelar-edicao', 'abrir', 'editar', 'excluir', 'recarregar'],

  methods: {
    // Limpa o formulário depois de uma publicação bem-sucedida.
    aoPublicar(formulario) {
      this.$emit('publicar', formulario, () => this.$refs.formulario.limpar());
    }
  },

  template: `
    <h2>{{ canal.nome }}</h2>

    <!-- Editando: o mesmo componente de formulário, agora com o vídeo -->
    <FormularioVideo
      v-if="emEdicao"
      :key="'editar-' + emEdicao.id"
      :video="emEdicao"
      :salvando="salvando"
      :erros-api="errosApi"
      @salvar="$emit('salvar', $event)"
      @cancelar="$emit('cancelar-edicao')" />

    <!-- Publicando: o mesmo componente, sem vídeo, mostrando o campo de arquivo -->
    <FormularioVideo
      v-else
      ref="formulario"
      :salvando="salvando"
      :erros-api="errosApi"
      @publicar="aoPublicar" />

    <h2>Meus vídeos</h2>

    <Status :carregando="carregando" :erro="erro" @tentar-novamente="$emit('recarregar')" />

    <ListaVideos
      v-if="!carregando && !erro"
      :videos="videos"
      :gerenciar="true"
      mensagem-vazia="Você ainda não publicou nenhum vídeo."
      @abrir="$emit('abrir', $event)"
      @editar="$emit('editar', $event)"
      @excluir="$emit('excluir', $event)" />
  `
};

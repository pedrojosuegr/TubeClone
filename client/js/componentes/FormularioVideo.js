// js/componentes/FormularioVideo.js
// FORMULÁRIO, reutilizado para PUBLICAR e para EDITAR: o que muda é a prop
// "video" (null = publicar, com o campo de arquivo; preenchida = editar, sem
// o campo de arquivo, porque o arquivo de um vídeo publicado não é trocado).
//
// Tem estado próprio (os campos digitados) e valida antes de enviar; os erros
// que vêm da API chegam pela prop "errosApi".
export default {
  name: 'FormularioVideo',

  props: {
    video: { type: Object, default: null },
    salvando: { type: Boolean, default: false },
    errosApi: { type: Object, default: () => ({}) }
  },

  emits: ['publicar', 'salvar', 'cancelar'],

  data() {
    return {
      titulo: this.video?.titulo ?? '',
      descricao: this.video?.descricao ?? '',
      arquivo: null,
      erros: {}
    };
  },

  computed: {
    editando() {
      return this.video !== null;
    },
    // Junta a validação feita aqui com a que veio da API.
    todosErros() {
      return { ...this.errosApi, ...this.erros };
    }
  },

  methods: {
    aoEscolherArquivo(evento) {
      this.arquivo = evento.target.files[0] || null;
    },

    // Mesmas regras da validação do servidor (server/src/validacao.js).
    validar() {
      const erros = {};
      if (this.titulo.trim().length < 3) {
        erros.titulo = 'O título é obrigatório e deve ter pelo menos 3 caracteres.';
      }
      if (!this.editando && !this.arquivo) {
        erros.arquivo = 'Selecione um arquivo de vídeo em MP4.';
      }
      this.erros = erros;
      return Object.keys(erros).length === 0;
    },

    enviar() {
      if (!this.validar()) return;

      if (this.editando) {
        this.$emit('salvar', {
          id: this.video.id,
          titulo: this.titulo.trim(),
          descricao: this.descricao.trim()
        });
        return;
      }

      // Publicar manda o arquivo junto, então os dados vão como FormData.
      const formulario = new FormData();
      formulario.append('titulo', this.titulo.trim());
      formulario.append('descricao', this.descricao.trim());
      formulario.append('arquivo', this.arquivo);
      this.$emit('publicar', formulario);
    },

    limpar() {
      this.titulo = '';
      this.descricao = '';
      this.arquivo = null;
      this.erros = {};
      if (this.$refs.campoArquivo) this.$refs.campoArquivo.value = '';
    }
  },

  template: `
    <section class="formulario" :aria-labelledby="'form-titulo'">
      <h2 id="form-titulo">{{ editando ? 'Editar vídeo' : 'Publicar um vídeo' }}</h2>

      <form @submit.prevent="enviar" novalidate>
        <div class="campo">
          <label for="titulo">Título</label>
          <input id="titulo" type="text" v-model="titulo" :disabled="salvando">
          <p v-if="todosErros.titulo" class="campo__erro">{{ todosErros.titulo }}</p>
        </div>

        <div class="campo">
          <label for="descricao">Descrição</label>
          <textarea id="descricao" rows="3" v-model="descricao" :disabled="salvando"></textarea>
          <p v-if="todosErros.descricao" class="campo__erro">{{ todosErros.descricao }}</p>
        </div>

        <div class="campo" v-if="!editando">
          <label for="arquivo">Arquivo de vídeo (MP4)</label>
          <input id="arquivo" ref="campoArquivo" type="file" accept="video/mp4,.mp4"
                 :disabled="salvando" @change="aoEscolherArquivo">
          <p v-if="arquivo" class="campo__dica">{{ arquivo.name }}</p>
          <p v-if="todosErros.arquivo" class="campo__erro">{{ todosErros.arquivo }}</p>
        </div>

        <div class="formulario__acoes">
          <button type="submit" :disabled="salvando">
            {{ salvando ? (editando ? 'Salvando...' : 'Enviando...') : (editando ? 'Salvar alterações' : 'Publicar') }}
          </button>
          <button v-if="editando" type="button" class="botao--secundario" :disabled="salvando" @click="$emit('cancelar')">
            Cancelar
          </button>
        </div>
      </form>
    </section>
  `
};

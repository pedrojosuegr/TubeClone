// js/componentes/FormularioVideo.js
// FORMULÁRIO, reutilizado para CRIAR e para EDITAR: o que muda é só a prop
// "video" (vazia = criar, preenchida = editar).
// Tem estado próprio (os campos digitados) e valida antes de enviar; os erros
// que vêm da API chegam pela prop "errosApi".
export default {
  name: 'FormularioVideo',

  props: {
    video: { type: Object, required: true },
    salvando: { type: Boolean, default: false },
    errosApi: { type: Object, default: () => ({}) }
  },

  emits: ['salvar', 'cancelar'],

  // Estado local: uma cópia dos dados, para o usuário poder cancelar sem
  // alterar nada na lista.
  data() {
    return {
      form: { ...this.video },
      erros: {}
    };
  },

  computed: {
    editando() {
      return this.video.id !== null && this.video.id !== undefined;
    },
    // Junta a validação do navegador com a que veio da API.
    todosErros() {
      return { ...this.errosApi, ...this.erros };
    }
  },

  methods: {
    // Mesmas regras da validação do servidor (server/src/validacao.js).
    validar() {
      const erros = {};
      if (this.form.titulo.trim().length < 3) {
        erros.titulo = 'O título é obrigatório e deve ter pelo menos 3 caracteres.';
      }
      if (this.form.canal.trim() === '') {
        erros.canal = 'O canal é obrigatório.';
      }
      this.erros = erros;
      return Object.keys(erros).length === 0;
    },

    enviar() {
      if (!this.validar()) return;
      this.$emit('salvar', {
        id: this.form.id,
        titulo: this.form.titulo.trim(),
        descricao: (this.form.descricao || '').trim(),
        canal: this.form.canal.trim()
      });
    }
  },

  template: `
    <section class="formulario" aria-labelledby="form-titulo">
      <h2 id="form-titulo">{{ editando ? 'Editar vídeo' : 'Publicar vídeo' }}</h2>

      <form @submit.prevent="enviar" novalidate>
        <div class="campo">
          <label for="titulo">Título</label>
          <input id="titulo" type="text" v-model="form.titulo" :disabled="salvando">
          <p v-if="todosErros.titulo" class="campo__erro">{{ todosErros.titulo }}</p>
        </div>

        <div class="campo">
          <label for="canal">Canal</label>
          <input id="canal" type="text" v-model="form.canal" :disabled="salvando">
          <p v-if="todosErros.canal" class="campo__erro">{{ todosErros.canal }}</p>
        </div>

        <div class="campo">
          <label for="descricao">Descrição</label>
          <textarea id="descricao" rows="3" v-model="form.descricao" :disabled="salvando"></textarea>
          <p v-if="todosErros.descricao" class="campo__erro">{{ todosErros.descricao }}</p>
        </div>

        <div class="formulario__acoes">
          <button type="submit" :disabled="salvando">
            {{ salvando ? 'Salvando...' : (editando ? 'Salvar alterações' : 'Publicar') }}
          </button>
          <button type="button" class="botao--secundario" :disabled="salvando" @click="$emit('cancelar')">
            Cancelar
          </button>
        </div>
      </form>
    </section>
  `
};

// js/telas/TelaLogin.js
// Tela de entrada. O login é conferido pela API, contra a tabela de usuários:
// o servidor compara a senha com o hash guardado e devolve um token.
export default {
  name: 'TelaLogin',

  props: {
    salvando: { type: Boolean, default: false },
    erro: { type: String, default: '' },
    errosApi: { type: Object, default: () => ({}) }
  },

  emits: ['entrar'],

  data() {
    return { email: '', senha: '', erros: {} };
  },

  computed: {
    todosErros() {
      return { ...this.errosApi, ...this.erros };
    }
  },

  methods: {
    validar() {
      const erros = {};
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
        erros.email = 'Informe um e-mail válido.';
      }
      if (this.senha.length < 4) {
        erros.senha = 'A senha deve ter pelo menos 4 caracteres.';
      }
      this.erros = erros;
      return Object.keys(erros).length === 0;
    },

    enviar() {
      if (this.validar()) this.$emit('entrar', this.email.trim(), this.senha);
    }
  },

  template: `
    <main class="login">
      <section class="login__caixa" aria-labelledby="login-titulo">
        <h1 id="login-titulo">TubeClone</h1>
        <p class="login__texto">Entre para assistir e publicar vídeos.</p>

        <form @submit.prevent="enviar" novalidate>
          <div class="campo">
            <label for="email">E-mail</label>
            <input id="email" type="email" v-model="email" :disabled="salvando" autocomplete="username">
            <p v-if="todosErros.email" class="campo__erro">{{ todosErros.email }}</p>
          </div>

          <div class="campo">
            <label for="senha">Senha</label>
            <input id="senha" type="password" v-model="senha" :disabled="salvando" autocomplete="current-password">
            <p v-if="todosErros.senha" class="campo__erro">{{ todosErros.senha }}</p>
          </div>

          <p v-if="erro" class="status status--erro" role="alert">{{ erro }}</p>

          <button type="submit" class="botao--largo" :disabled="salvando">
            {{ salvando ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>

        <p class="login__dica">
          Para testar: <code>pedro@tubeclone.com</code> ou <code>ana@tubeclone.com</code>, senha <code>1234</code>.
        </p>
      </section>
    </main>
  `
};

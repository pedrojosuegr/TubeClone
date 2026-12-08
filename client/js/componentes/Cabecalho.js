// js/componentes/Cabecalho.js
// Cabeçalho com a navegação entre as telas e o usuário logado.
export default {
  name: 'Cabecalho',

  props: {
    usuario: { type: Object, required: true },
    tela: { type: String, required: true }
  },

  emits: ['navegar', 'sair'],

  template: `
    <header class="cabecalho">
      <div class="cabecalho__interno">
        <h1>TubeClone</h1>

        <nav aria-label="Navegação principal">
          <ul class="navegacao">
            <li>
              <a href="#" :class="{ ativo: tela === 'home' }" @click.prevent="$emit('navegar', 'home')">Início</a>
            </li>
            <li>
              <a href="#" :class="{ ativo: tela === 'canal' }" @click.prevent="$emit('navegar', 'canal')">Meu canal</a>
            </li>
          </ul>
        </nav>

        <div class="cabecalho__usuario">
          <span>{{ usuario.nome }}</span>
          <button type="button" class="botao--secundario" @click="$emit('sair')">Sair</button>
        </div>
      </div>
    </header>
  `
};

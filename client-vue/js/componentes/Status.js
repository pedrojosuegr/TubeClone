// js/componentes/Status.js
// COMPONENTE REUTILIZÁVEL: mostra "carregando..." ou uma caixa de erro.
// É usado na lista e na tela de detalhe, sem duplicar código.
// Recebe dados por PROPS e avisa o pai por EMIT (evento "tentar-novamente").
export default {
  name: 'Status',

  props: {
    carregando: { type: Boolean, default: false },
    erro: { type: String, default: '' }
  },

  emits: ['tentar-novamente'],

  template: `
    <p v-if="carregando" class="status status--carregando" role="status">Carregando...</p>

    <div v-else-if="erro" class="status status--erro" role="alert">
      <p>{{ erro }}</p>
      <button type="button" @click="$emit('tentar-novamente')">Tentar de novo</button>
    </div>
  `
};

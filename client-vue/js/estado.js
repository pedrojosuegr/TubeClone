// js/estado.js
// GERENCIAMENTO DE ESTADO.
// Um único objeto reativo compartilhado por todos os componentes. Quem o altera
// são as "ações" aqui embaixo; os componentes só leem o estado e chamam ações.
// Como o objeto é reativo (reactive do Vue), qualquer mudança redesenha
// automaticamente todos os componentes que usam aquele dado.
import { reactive, computed } from '../vendor/vue.esm-browser.prod.js';
import * as api from './api.js';

export const estado = reactive({
  videos: [],        // lista vinda da API
  carregando: false, // consulta em andamento
  salvando: false,   // POST/PUT em andamento
  erro: '',          // erro da consulta
  errosCampos: {},   // erros de validação por campo, vindos da API
  busca: '',         // texto do filtro
  selecionado: null, // vídeo aberto na tela de detalhe
  emEdicao: null,    // null = formulário fechado; objeto = formulário aberto
  aviso: ''          // mensagem de sucesso
});

// Filtro feito no cliente sobre a lista já carregada.
export const videosFiltrados = computed(() => {
  const termo = estado.busca.trim().toLowerCase();
  if (termo === '') return estado.videos;
  return estado.videos.filter((v) => v.titulo.toLowerCase().includes(termo));
});

function avisar(texto) {
  estado.aviso = texto;
  setTimeout(() => { estado.aviso = ''; }, 3000);
}

export const acoes = {
  // CONSULTAR
  async carregar() {
    estado.carregando = true;
    estado.erro = '';
    try {
      estado.videos = await api.listar();
    } catch (e) {
      estado.erro = e.message;
    } finally {
      estado.carregando = false;
    }
  },

  // VISUALIZAR: busca o vídeo na API de novo, para mostrar o dado atual.
  async ver(id) {
    estado.carregando = true;
    estado.erro = '';
    try {
      estado.selecionado = await api.buscar(id);
    } catch (e) {
      estado.erro = e.message;
    } finally {
      estado.carregando = false;
    }
  },

  fecharDetalhe() {
    estado.selecionado = null;
  },

  // Abre o formulário vazio (criar) ou preenchido (editar).
  abrirFormulario(video) {
    estado.errosCampos = {};
    estado.emEdicao = video
      ? { ...video }
      : { id: null, titulo: '', descricao: '', canal: '' };
  },

  fecharFormulario() {
    estado.emEdicao = null;
    estado.errosCampos = {};
  },

  // CRIAR e EDITAR. Depois de gravar, atualiza a lista em memória — sem
  // recarregar a página — para a interface refletir a operação na hora.
  async salvar(dados) {
    estado.salvando = true;
    estado.errosCampos = {};
    try {
      if (dados.id) {
        const atualizado = await api.atualizar(dados.id, dados);
        const i = estado.videos.findIndex((v) => v.id === atualizado.id);
        if (i !== -1) estado.videos[i] = atualizado;
        if (estado.selecionado?.id === atualizado.id) estado.selecionado = atualizado;
        avisar('Vídeo atualizado.');
      } else {
        const criado = await api.criar(dados);
        estado.videos.push(criado);
        avisar('Vídeo criado.');
      }
      estado.emEdicao = null;
      return true;
    } catch (e) {
      // 400 do servidor: mostra a mensagem de cada campo no próprio formulário.
      if (e.detalhes) estado.errosCampos = e.detalhes;
      else estado.erro = e.message;
      return false;
    } finally {
      estado.salvando = false;
    }
  },

  // EXCLUIR
  async excluir(id) {
    estado.erro = '';
    try {
      await api.remover(id);
      estado.videos = estado.videos.filter((v) => v.id !== id);
      if (estado.selecionado?.id === id) estado.selecionado = null;
      avisar('Vídeo excluído.');
    } catch (e) {
      estado.erro = e.message;
    }
  }
};

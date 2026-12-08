// js/estado.js
// GERENCIAMENTO DE ESTADO.
// Um único objeto reativo compartilhado por todos os componentes. Quem o
// altera são as "ações" aqui embaixo; os componentes só leem o estado e
// chamam ações. Como o objeto é reativo (reactive do Vue), qualquer mudança
// redesenha sozinha todos os componentes que usam aquele dado.
import { reactive, computed } from '../vendor/vue.esm-browser.prod.js';
import * as api from './api.js';

const CHAVE_SESSAO = 'tubeclone-sessao';

export const estado = reactive({
  // sessão
  usuario: null,     // { id, nome, email } quando logado
  canal: null,       // { id, nome } do usuário logado

  // navegação
  tela: 'login',         // login | home | canal | video
  telaAnterior: 'home',  // para onde o botão "Voltar" da tela do vídeo leva

  // dados
  videos: [],        // o que está sendo listado na tela atual
  selecionado: null, // vídeo aberto na tela de vídeo
  emEdicao: null,    // vídeo sendo editado; null = formulário de edição fechado

  // situação
  carregando: false,
  salvando: false,
  erro: '',
  errosCampos: {},
  busca: '',
  aviso: ''
});

// Filtro da busca, feito sobre a lista já carregada.
export const videosFiltrados = computed(() => {
  const termo = estado.busca.trim().toLowerCase();
  if (termo === '') return estado.videos;
  return estado.videos.filter((v) => v.titulo.toLowerCase().includes(termo));
});

export const logado = computed(() => estado.usuario !== null);

function avisar(texto) {
  estado.aviso = texto;
  setTimeout(() => { estado.aviso = ''; }, 3000);
}

// Guarda a sessão no navegador para o usuário não ser deslogado ao atualizar
// a página. O token continua valendo no servidor até o logout.
function guardarSessao(sessao) {
  try {
    if (sessao) localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    else localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // Navegador com armazenamento bloqueado: a aplicação segue funcionando,
    // só não lembra o login depois de atualizar a página.
  }
}

export const acoes = {
  // ----------------------------------------------------------- sessão

  async entrar(email, senha) {
    estado.salvando = true;
    estado.errosCampos = {};
    estado.erro = '';
    try {
      const sessao = await api.entrar(email, senha);
      api.definirToken(sessao.token);
      estado.usuario = sessao.usuario;
      estado.canal = sessao.canal;
      guardarSessao(sessao);
      await acoes.irPara('home');
      return true;
    } catch (e) {
      if (e.detalhes) estado.errosCampos = e.detalhes;
      else estado.erro = e.message;
      return false;
    } finally {
      estado.salvando = false;
    }
  },

  async sair() {
    try {
      await api.sair();
    } catch {
      // Se o servidor não responder, encerra a sessão aqui mesmo.
    }
    api.definirToken(null);
    guardarSessao(null);
    estado.usuario = null;
    estado.canal = null;
    estado.videos = [];
    estado.selecionado = null;
    estado.tela = 'login';
  },

  // Chamado ao abrir a página: recupera a sessão guardada, se houver.
  async iniciar() {
    let sessao = null;
    try {
      sessao = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || 'null');
    } catch {
      sessao = null;
    }

    if (!sessao?.token) return;

    api.definirToken(sessao.token);
    estado.usuario = sessao.usuario;
    estado.canal = sessao.canal;
    await acoes.irPara('home');
  },

  // -------------------------------------------------------- navegação

  async irPara(tela) {
    estado.tela = tela;
    estado.busca = '';
    estado.erro = '';
    estado.emEdicao = null;

    if (tela === 'home') await acoes.carregar();
    if (tela === 'canal') await acoes.carregarMeuCanal();
  },

  // ------------------------------------------------------------ dados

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

  async carregarMeuCanal() {
    estado.carregando = true;
    estado.erro = '';
    try {
      estado.videos = await api.listarDoCanal(estado.canal.id);
    } catch (e) {
      estado.erro = e.message;
    } finally {
      estado.carregando = false;
    }
  },

  // Abre a tela do vídeo, buscando o dado atual na API.
  async abrirVideo(id) {
    estado.carregando = true;
    estado.erro = '';
    estado.telaAnterior = estado.tela;
    estado.tela = 'video';
    try {
      estado.selecionado = await api.buscar(id);
    } catch (e) {
      estado.erro = e.message;
    } finally {
      estado.carregando = false;
    }
  },

  voltar() {
    estado.selecionado = null;
    estado.tela = estado.telaAnterior || 'home';
  },

  // ------------------------------------------------------------- CRUD

  // Publicar envia o arquivo junto, então o corpo é um FormData.
  async publicar(formulario) {
    estado.salvando = true;
    estado.errosCampos = {};
    try {
      const criado = await api.criar(formulario);
      estado.videos.unshift(criado);
      avisar('Vídeo publicado.');
      return true;
    } catch (e) {
      if (e.detalhes) estado.errosCampos = e.detalhes;
      else estado.erro = e.message;
      return false;
    } finally {
      estado.salvando = false;
    }
  },

  abrirEdicao(video) {
    estado.errosCampos = {};
    estado.emEdicao = { ...video };
  },

  fecharEdicao() {
    estado.emEdicao = null;
    estado.errosCampos = {};
  },

  async salvarEdicao(dados) {
    estado.salvando = true;
    estado.errosCampos = {};
    try {
      const atualizado = await api.atualizar(dados.id, dados);
      const i = estado.videos.findIndex((v) => v.id === atualizado.id);
      if (i !== -1) estado.videos[i] = atualizado;
      if (estado.selecionado?.id === atualizado.id) estado.selecionado = atualizado;
      estado.emEdicao = null;
      avisar('Vídeo atualizado.');
      return true;
    } catch (e) {
      if (e.detalhes) estado.errosCampos = e.detalhes;
      else estado.erro = e.message;
      return false;
    } finally {
      estado.salvando = false;
    }
  },

  async excluir(id) {
    estado.erro = '';
    try {
      await api.remover(id);
      estado.videos = estado.videos.filter((v) => v.id !== id);
      if (estado.selecionado?.id === id) acoes.voltar();
      avisar('Vídeo excluído.');
    } catch (e) {
      estado.erro = e.message;
    }
  },

  // --------------------------------------------------------- curtidas

  async alternarCurtida(video) {
    try {
      const atualizado = video.curtiu ? await api.descurtir(video.id) : await api.curtir(video.id);
      const i = estado.videos.findIndex((v) => v.id === atualizado.id);
      if (i !== -1) estado.videos[i] = atualizado;
      if (estado.selecionado?.id === atualizado.id) estado.selecionado = atualizado;
    } catch (e) {
      estado.erro = e.message;
    }
  }
};

# Etapa 08 — Aplicação com framework front-end

## Objetivo

Reimplementar a interface da aplicação com um framework moderno, consumindo a API das Etapas 06 e 07, com pelo menos uma jornada completa de CRUD.

## Escolha: Vue 3, sem etapa de build

| Critério | Decisão |
|---|---|
| Por que Vue | O template é HTML com alguns atributos a mais (`v-if`, `v-for`, `@click`), então o que foi feito nas etapas anteriores continua valendo. Componentes são objetos JavaScript comuns. |
| Por que sem build | O Vue está versionado em `client/vendor/` e é carregado como módulo ES — o mesmo `type="module"` da Etapa 05. **Não existe `npm install` nem `node_modules` no front-end**: basta abrir `client/index.html` no Live Server. Funciona sem internet. |
| Por que não React/Angular | Ambos praticamente exigem etapa de compilação (JSX no React; TypeScript e CLI no Angular), o que traria ferramental fora do assunto desta etapa. React, por outro lado, é mais comum no mercado — é o principal argumento do outro lado. |
| Limitação conhecida | Sem build não há empacotamento nem minificação, e não dá para usar arquivos `.vue`. Para uma aplicação grande valeria usar o Vite; neste tamanho o ganho seria invisível. |

A pasta `client/` foi **substituída**: ela agora contém a aplicação em Vue. O código das etapas anteriores, em JavaScript puro, continua acessível pelas tags `etapa-02` a `etapa-07`.

## O que mudou além da interface

Para que a aplicação fizesse sentido de ponta a ponta, esta etapa também fechou lacunas que vinham das etapas anteriores:

- **Usuários e login de verdade.** Antes a tela de login não validava nada. Agora existe a tabela `usuarios`, e o login é conferido contra o banco.
- **Upload de arquivo.** Antes só se gravava título, descrição e canal. Agora o usuário escolhe um `.mp4` do computador e o arquivo é enviado e guardado no servidor.
- **Curtidas**, que haviam saído do escopo na Etapa 04.
- **Dono do conteúdo.** Vídeos pertencem a um canal, que pertence a um usuário. Só o dono edita e exclui.

## Como executar

```bash
cd server
npm install        # precisa de Node.js 22 ou superior
npm start
```

Depois é só abrir **`http://localhost:3000`**: o mesmo servidor entrega a API e os arquivos do front-end, então há um processo e uma porta só.

O `client/` também pode ser servido pelo Live Server, em outra porta — o CORS está configurado para isso. Mas o Live Server recarrega a página a cada mudança de arquivo, e toda gravação no banco muda o arquivo `tubeclone.db`, que fica dentro do projeto: curtir, publicar ou entrar faria a página recarregar sozinha. O `.vscode/settings.json` do projeto manda ignorar `server/data/`, o que resolve.

Usuários criados junto com o banco, para testar:

| E-mail | Senha | Canal |
|---|---|---|
| `pedro@tubeclone.com` | `1234` | Canal de Pedro |
| `ana@tubeclone.com` | `1234` | Canal da Ana |

## As telas

| Tela | O que faz | Componente |
|---|---|---|
| Login | Confere e-mail e senha contra o banco | `telas/TelaLogin.js` |
| Início | Vídeos públicos de todos os canais, com busca. **Sem** botões de gerenciar | `telas/TelaHome.js` |
| Meu canal | Formulário de publicar, e os vídeos do usuário, com editar e excluir | `telas/TelaCanal.js` |
| Vídeo | O player com o arquivo mp4, os dados e o botão de curtir | `telas/TelaVideo.js` |

## Como o Vue organiza componentes e estado

### Componentes

Um componente é um objeto JavaScript com chaves de significado fixo:

| Chave | Para que serve |
|---|---|
| `template` | O HTML do componente |
| `props` | Dados que o componente **recebe** do pai |
| `emits` | Eventos que o componente **envia** ao pai |
| `data()` | Estado interno só daquele componente |
| `computed` | Valor derivado, recalculado sozinho quando a origem muda |
| `methods` | Funções chamadas pelo template |
| `components` | Outros componentes usados dentro dele |

O Vue observa os dados usados no template e redesenha sozinho a parte da tela afetada. **Não existe `document.querySelector` em nenhum arquivo da aplicação**, diferente das Etapas 04 e 05.

### Estado

Dois níveis, e a diferença decide onde cada dado mora:

1. **Estado local** (`data()`): pertence a um componente só. Os campos digitados no `FormularioVideo` são disso — enquanto o usuário não salva, ninguém mais precisa deles.
2. **Estado compartilhado** (`js/estado.js`): um único objeto criado com `reactive()`, importado por quem precisar. Guarda o usuário logado, a tela atual, a lista de vídeos, o que está carregando e os erros.

Quem altera o estado compartilhado são as **ações**, no mesmo arquivo (`entrar`, `sair`, `irPara`, `carregar`, `publicar`, `salvarEdicao`, `excluir`, `alternarCurtida`). Os componentes nunca alteram o estado direto nem chamam `fetch`: eles emitem um evento, e o componente raiz chama a ação.

```
Componente (evento)  →  App (chama ação)  →  ação  →  api.js  →  API REST
                                               ↓
                                        estado reativo
                                               ↓
                                 Vue redesenha os componentes
```

### Comunicação entre componentes

- **De cima para baixo:** props. `ListaVideos` passa um vídeo para cada `CartaoVideo`.
- **De baixo para cima:** eventos. `CartaoVideo` emite `abrir`, `editar` ou `excluir`; ele não sabe o que acontece depois.
- **Entre componentes distantes:** o estado compartilhado.

## Estrutura do cliente

```
client/
├── index.html                  ← só a <div id="app">; o resto é montado pelo Vue
├── vendor/
│   └── vue.esm-browser.prod.js ← o Vue 3.5.13 (sem CDN, funciona offline)
├── css/style.css
└── js/
    ├── main.js                 ← componente raiz: escolhe a tela e liga os eventos
    ├── api.js                  ← único módulo que chama a API; guarda o token
    ├── estado.js               ← estado compartilhado + ações (reactive)
    ├── componentes/
    │   ├── Cabecalho.js            ← navegação e usuário logado
    │   ├── Status.js               ← "carregando" e caixa de erro (reutilizado)
    │   ├── CartaoVideo.js          ← um vídeo na lista (reutilizado em cada item)
    │   ├── ListaVideos.js          ← a grade de cartões
    │   └── FormularioVideo.js      ← formulário de publicar E de editar
    └── telas/
        ├── TelaLogin.js
        ├── TelaHome.js
        ├── TelaCanal.js
        └── TelaVideo.js
```

## Requisitos da etapa

| # | Requisito | Onde está |
|---|---|---|
| 1 | Componentização | 5 componentes em `js/componentes/`, 4 telas em `js/telas/`, mais o raiz em `main.js` |
| 2 | Reutilização de componentes | `CartaoVideo` é usado uma vez por vídeo; `ListaVideos` serve o Início e o Meu canal, mudando só a prop `gerenciar`; `FormularioVideo` publica **e** edita; `Status` aparece nas três telas que carregam dados |
| 3 | Comunicação entre componentes | Props (`:video`, `:gerenciar`, `:salvando`, `:erros-api`) e eventos (`@abrir`, `@editar`, `@excluir`, `@publicar`, `@salvar`, `@curtir`, `@navegar`, `@tentar-novamente`) |
| 4 | Gerenciamento de estado | `js/estado.js`: objeto `reactive` compartilhado, `computed` para o filtro e para `logado`, e ações que são as únicas a alterá-lo |
| 5 | Consumo da API própria | `js/api.js` chama todas as rotas de `http://localhost:3000`, mandando o token no cabeçalho `Authorization` |
| 6 | Estados de carregamento | `estado.carregando` nas consultas (componente `Status`) e `estado.salvando` no login e no envio, que desabilita os campos e troca o texto do botão |
| 7 | Tratamento de erros | Falha de rede vira caixa com "Tentar de novo"; o `400` de validação vira mensagem em cada campo; `401` e `403` viram mensagem própria |
| 8 | Formulários | Login e `FormularioVideo`, com `v-model`, validação no cliente e exibição dos erros do servidor. O de publicar envia arquivo via `FormData` |
| 9 | Atualização da interface após CRUD | Depois de gravar, a ação altera a lista em memória (`unshift`, substituição do item, `filter`) e o Vue redesenha, sem recarregar a página |

## Jornada completa (testada no navegador)

Evidências em `docs/evidencias/etapa-08/`.

| # | Passo | O que acontece | Evidência |
|---|---|---|---|
| 1 | Login com senha errada | `401` da API, mensagem na tela | `02-login-senha-errada.png` |
| 2 | **Login** | A API confere a senha contra o hash e devolve o token | `01-login.png` |
| 3 | **Consultar** | `GET /videos` traz os vídeos de todos os canais | `03-home.png` |
| 4 | Filtrar | A busca filtra a lista já carregada (`computed`) | `04-busca.png` |
| 5 | **Visualizar** e curtir | `GET /videos/:id`, o mp4 toca, e `POST /videos/:id/curtida` | `05-video-curtido.png` |
| 6 | Meu canal | `GET /videos?canal=1`, agora com editar e excluir | `06-canal.png` |
| 7 | Validar | Formulário vazio mostra o erro em cada campo, sem chamar a API | `07-canal-validacao.png` |
| 8 | **Criar** | Upload do `.mp4` por `POST /videos`; o vídeo aparece na lista na hora | `08-canal-publicado.png` |
| 9 | **Editar** | `PUT /videos/:id` | `09-canal-editado.png` |
| 10 | **Excluir** | `DELETE /videos/:id`; o registro e o arquivo são apagados | `10-canal-excluido.png` |
| 11 | Erro | Com a página aberta e a API parada, navegar mostra a falha e oferece "Tentar de novo" | `11-erro-api-fora.png` |

Também foi conferido, pela própria API: que a edição e a exclusão chegaram ao banco, que o arquivo enviado é servido com `Content-Type: video/mp4`, que o arquivo some do disco ao excluir o vídeo, que um vídeo de outro canal não mostra os botões de editar e excluir, e que a sessão sobrevive ao recarregar a página.

## Observações

- A sessão é guardada no `localStorage` do navegador para o usuário não ser deslogado ao atualizar a página. O token continua valendo no servidor até o logout.
- Não há tela de cadastro: os usuários são criados junto com o banco, pelo `seed.sql`.
- A busca filtra no cliente, sobre a lista já carregada. Com muitos vídeos, o certo seria filtrar no servidor.

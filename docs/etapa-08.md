# Etapa 08 — Aplicação com framework front-end

## Objetivo

Refazer a interface do TubeClone com um framework moderno, consumindo a API REST das Etapas 06 e 07, com a jornada completa **consultar → visualizar → criar → editar → excluir**.

## Escolha: Vue 3

| Critério | Decisão |
|---|---|
| Por que Vue | O template é HTML com alguns atributos a mais (`v-if`, `v-for`, `@click`), então o conhecimento das Etapas 02 a 04 continua valendo. Componentes são objetos JavaScript comuns, sem sintaxe nova para aprender. |
| Por que sem build | O Vue está no projeto, em `client-vue/vendor/`, e é carregado como módulo ES — o mesmo `type="module"` da Etapa 05. **Não existe `npm install`, `npm run build` nem `node_modules` no cliente**: basta abrir `client-vue/index.html` no Live Server, como nas etapas anteriores. Também funciona sem internet. |
| Por que não React/Angular | Ambos praticamente exigem etapa de compilação (JSX no React, TypeScript e CLI no Angular). Isso traria ferramental que não é o assunto desta etapa. |
| Limitação conhecida | Sem build não há empacotamento, minificação nem componentes em arquivo `.vue`. Para uma aplicação grande valeria a pena usar o Vite; para o escopo deste projeto, não. |

A pasta antiga `client/` continua no repositório, com a versão em JavaScript puro das Etapas 02 a 05. A interface desta etapa é a **`client-vue/`**.

## Como executar

São dois processos, como na Etapa 07:

```bash
# 1. API (requer Node.js 22 ou superior)
cd server
npm install
npm start          # http://localhost:3000
```

```
2. Cliente: abrir client-vue/index.html com o Live Server do VS Code
   (botão "Go Live"), normalmente em http://localhost:5500
```

A API precisa estar rodando: o cliente não tem mais dados locais, tudo vem do banco.

> **Observação:** o cliente e a API ficam em portas diferentes, e por padrão o navegador bloqueia essa chamada. Por isso foi adicionado um middleware de **CORS** em `server/src/app.js`, que também responde à requisição `OPTIONS` que o navegador envia antes de `PUT` e `DELETE`. É a única mudança no servidor nesta etapa.

## Como o Vue organiza componentes e estado

### Componentes

Um componente é um objeto JavaScript com, entre outras, estas chaves:

| Chave | Para que serve |
|---|---|
| `template` | O HTML do componente |
| `props` | Dados que o componente **recebe** do pai |
| `emits` | Eventos que o componente **envia** ao pai |
| `data()` | Estado interno só daquele componente |
| `computed` | Valores derivados, recalculados sozinhos quando a origem muda |
| `methods` | Funções chamadas pelo template |
| `components` | Outros componentes que ele usa dentro de si |

O Vue **observa** os dados usados no template. Quando um dado muda, ele redesenha sozinho só a parte da tela afetada — não existe `innerHTML` nem `document.querySelector` no código da aplicação, diferente das Etapas 04 e 05.

### Estado

Há dois níveis, e a diferença é o que decide onde cada dado mora:

1. **Estado local** (`data()`): pertence a um componente só. Exemplo: os campos digitados no `FormularioVideo` — enquanto o usuário não salva, ninguém mais precisa deles.
2. **Estado compartilhado** (`js/estado.js`): um único objeto criado com `reactive()`, importado por quem precisar. É onde ficam a lista de vídeos, o que está carregando e os erros. Como o objeto é reativo, quando uma ação altera `estado.videos`, todos os componentes que mostram a lista se atualizam automaticamente.

Quem altera o estado compartilhado são as **ações** (`acoes.carregar`, `acoes.salvar`, `acoes.excluir`...), reunidas no mesmo arquivo. Os componentes nunca alteram o estado direto nem chamam `fetch`: eles emitem um evento, e o componente raiz chama a ação. Isso mantém num lugar só a resposta para "o que acontece quando o usuário clica".

```
Componente (evento)  →  App (chama ação)  →  ação  →  api.js  →  API REST
                                               ↓
                                        estado reativo
                                               ↓
                                 Vue redesenha os componentes
```

### Comunicação entre componentes

- **De cima para baixo:** props. `ListaVideos` passa um vídeo para cada `CartaoVideo`.
- **De baixo para cima:** eventos. `CartaoVideo` emite `ver`, `editar` ou `excluir`; o cartão não sabe o que acontece depois, só avisa.
- **Entre componentes distantes:** o estado compartilhado, que os dois importam.

## Estrutura dos arquivos

```
client-vue/
├── index.html              ← só a <div id="app">; o resto é montado pelo Vue
├── vendor/
│   └── vue.esm-browser.prod.js   ← o Vue 3.5.13 (sem CDN, funciona offline)
├── css/app.css
└── js/
    ├── main.js             ← componente raiz: junta tudo e liga ao estado
    ├── api.js              ← único módulo que chama a API REST
    ├── estado.js           ← estado compartilhado + ações (reactive)
    └── componentes/
        ├── Status.js           ← "carregando" e caixa de erro (reutilizado)
        ├── CartaoVideo.js      ← um vídeo na lista (reutilizado em cada item)
        ├── ListaVideos.js      ← a grade de cartões
        ├── DetalheVideo.js     ← tela de visualizar
        └── FormularioVideo.js  ← formulário de criar E de editar
```

## Requisitos da etapa

| # | Requisito | Onde está |
|---|---|---|
| 1 | Componentização | 5 componentes em `js/componentes/`, mais o raiz em `main.js` |
| 2 | Reutilização de componentes | `CartaoVideo` é usado uma vez por vídeo (`v-for`); `Status` aparece na lista e no detalhe; `FormularioVideo` serve para criar **e** para editar — muda só a prop `video` |
| 3 | Comunicação entre componentes | Props (`:video`, `:salvando`, `:erros-api`) e eventos (`@ver`, `@editar`, `@excluir`, `@salvar`, `@cancelar`, `@tentar-novamente`) |
| 4 | Gerenciamento de estado | `js/estado.js`: objeto `reactive` compartilhado, `computed` para o filtro e ações que são as únicas a alterá-lo |
| 5 | Consumo da API própria | `js/api.js` chama `GET/POST/PUT/DELETE` em `http://localhost:3000/videos` |
| 6 | Estados de carregamento | `estado.carregando` na consulta (componente `Status`) e `estado.salvando` no formulário, que desabilita os campos e troca o texto do botão para "Salvando..." |
| 7 | Tratamento de erros | Falha de rede e erro da API viram mensagem na tela com botão "Tentar de novo"; o `400` de validação vira mensagem em cada campo do formulário |
| 8 | Formulários | `FormularioVideo` com `v-model`, validação no cliente (mesmas regras do servidor) e exibição dos erros do servidor |
| 9 | Atualização da interface após CRUD | Depois de gravar, a ação altera a lista em memória (`push`, substituição do item, `filter`) e o Vue redesenha — sem recarregar a página e sem nova consulta à API |

## Jornada completa (testada)

Evidências em `docs/evidencias/etapa-08/`.

| # | Passo | O que acontece | Evidência |
|---|---|---|---|
| 1 | **Consultar** | Ao abrir, `GET /videos` traz os 5 vídeos do banco | `01-lista.png` |
| 2 | Filtrar | Digitar no campo filtra a lista já carregada (`computed`) | `02-busca.png` |
| 3 | **Visualizar** | "Ver" faz `GET /videos/:id` e abre a tela de detalhe | `03-detalhe.png` |
| 4 | Validar | Enviar o formulário vazio mostra o erro em cada campo, sem chamar a API | `04-form-validacao.png` |
| 5 | **Criar** | `POST /videos` grava no banco; o vídeo aparece na lista na hora | `05-criado.png` |
| 6 | **Editar** | `PUT /videos/:id`; o cartão é substituído pelo dado que voltou da API | `06-editado.png` |
| 7 | **Excluir** | `DELETE /videos/:id` depois da confirmação; o cartão some da lista | `07-excluido.png` |
| 8 | Erro | Com a API parada, a tela mostra a falha e oferece "Tentar de novo" | `08-erro-api-fora.png` |

A edição e a exclusão foram conferidas também pela API (`GET /videos`), para confirmar que chegaram ao banco e não só à tela.

## Observações

- O contrato da API não mudou; a coleção Postman da Etapa 06 continua válida.
- A tela de login (`client/index.html`) não foi refeita: autenticação não faz parte desta etapa, e o requisito pede uma jornada de CRUD.

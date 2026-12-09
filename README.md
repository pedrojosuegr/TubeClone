# TubeClone

Projeto didático de uma plataforma de vídeos inspirada no YouTube, desenvolvido em etapas progressivas: HTML/CSS/JS puro, evoluindo até uma aplicação full-stack com API REST, persistência em banco de dados e framework front-end.

---

## Sobre o projeto

O projeto é uma aplicação web de compartilhamento de vídeos, inspirada no YouTube. O usuário entra com e-mail e senha, vê os vídeos públicos de todos os canais, pesquisa por título, abre um vídeo para assistir e curtir, e gerencia o próprio canal, onde publica arquivos MP4 e edita ou exclui os vídeos que publicou.

O objetivo principal não é criar um produto pronto para produção, e sim servir como um projeto de estudo, evoluindo em etapas que cobrem desde a estruturação semântica em HTML até uma aplicação completa com back-end, persistência e framework front-end.

## Problema

Plataformas de vídeo reais envolvem conceitos centrais de aplicações web modernas — autenticação, listagem e busca de conteúdo, upload de arquivos, relacionamento entre usuários e conteúdos — mas normalmente são grandes demais para servir como primeiro contato com essas tecnologias. Falta um projeto de escopo reduzido que permita exercitar esses conceitos de forma incremental.

## Objetivo

Desenvolver, em etapas, uma aplicação de vídeos simplificada que permita:
- Praticar HTML semântico, CSS responsivo e JavaScript;
- Evoluir para modularização, comunicação assíncrona e consumo de API REST;
- Implementar persistência e operações CRUD com banco de dados;
- Reimplementar a interface com um framework front-end;
- Organizar o projeto arquiteturalmente;
- Aplicar boas práticas de versionamento, documentação e testes ao longo do processo.

## Funcionalidades

- Login de usuário, conferido contra o banco de dados
- Listagem dos vídeos públicos de todos os canais
- Pesquisa de vídeos por título
- Tela do vídeo, com reprodução do arquivo e curtida
- Canal do usuário, com publicação de vídeos em MP4
- Edição e exclusão dos próprios vídeos

## Domínio

```
Usuário
   |
   ├── possui ──────────► Canal ──── contém ────► Vídeo
   |                                                ▲
   └── curte ──────────────────────────────────────┘
```

Um usuário possui um canal; um canal contém vários vídeos; um usuário curte um vídeo no máximo uma vez. **Inscrição** faz parte do domínio pensado na Etapa 01, mas ainda não foi implementada.

## Entidades

| Entidade | Descrição | Tabela |
|---|---|---|
| **Usuário** | Quem acessa a aplicação e publica vídeos | `usuarios` |
| **Canal** | Pertence a um usuário e reúne os vídeos dele | `canais` |
| **Vídeo** | Conteúdo publicado em um canal, com um arquivo MP4 | `videos` |
| **Curtida** | Reação de um usuário a um vídeo | `curtidas` |
| **Inscrição** | Relação entre um usuário e um canal que ele acompanha | *ainda não implementada* |

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface | Vue 3, carregado como módulo ES, sem etapa de build |
| API | Node.js com Express 5 |
| Upload de arquivo | multer |
| Banco de dados | SQLite, pelo driver `better-sqlite3` |
| Senhas | `scrypt`, do módulo `crypto` do Node |
| Testes da API | Coleção Postman / Newman |

## Arquitetura

```
┌─────────────────────────────────────┐
│   Front-end (client/)               │
│   Vue 3 — componentes e estado      │
└─────────────────────────────────────┘
                 |
            HTTP / JSON
                 |
                 ▼
┌─────────────────────────────────────┐
│   API REST (server/src/)            │
│   Express — rotas, autenticação,    │
│   validação e upload                │
└─────────────────────────────────────┘
                 |
                 ▼
┌─────────────────────────────────────┐
│   Repositório (repositorio.js)      │
│   Único módulo que escreve SQL      │
└─────────────────────────────────────┘
                 |
                 ▼
┌─────────────────────────────────────┐
│   Persistência                      │
│   SQLite: server/data/tubeclone.db  │
│   Arquivos: server/data/videos/     │
└─────────────────────────────────────┘
```

## Estrutura do projeto

```
/
├── client/        → interface em Vue 3
├── server/        → API REST, autenticação e acesso ao banco
├── docs/          → documentação de cada etapa e evidências
└── README.md
```

## Execução

### Requisitos

- **Node.js 22 ou superior** (confira com `node -v`). O `better-sqlite3` exige essa versão.

### Subir a aplicação

```bash
cd server
npm install
npm start
```

Depois é só abrir **`http://localhost:3000`** no navegador.

O mesmo servidor entrega a API e os arquivos do front-end, então há **um processo e uma porta só**. Na primeira execução o banco é criado em `server/data/tubeclone.db`, com dois usuários, dois canais e cinco vídeos de exemplo, e os arquivos de exemplo são copiados para `server/data/videos/`. Para recriar tudo do zero, pare o servidor e apague a pasta `server/data/`.

> **Sobre o Live Server:** dá para servir o `client/` por ele também, em `http://localhost:5500` — o CORS está configurado para isso. Mas o Live Server recarrega a página sempre que algum arquivo do projeto muda, e **toda gravação no banco muda um arquivo**: curtir, publicar ou até entrar faz a página recarregar sozinha e voltar para o início. Se quiser usá-lo mesmo assim, o `.vscode/settings.json` do projeto já manda ignorar `server/data/`.

### Usuários de teste

| E-mail | Senha | Canal |
|---|---|---|
| `pedro@tubeclone.com` | `1234` | Canal de Pedro |
| `ana@tubeclone.com` | `1234` | Canal da Ana |

## API

A referência completa das rotas, do formato de autenticação e dos códigos de erro está em **`docs/api.md`**. Em resumo:

| Método | Rota | Precisa de login |
|---|---|---|
| `POST` | `/sessao` | não (é o login) |
| `DELETE` | `/sessao` | sim |
| `GET` | `/videos`, `/videos?canal=<id>`, `/videos/:id` | não |
| `POST` | `/videos` | sim |
| `PUT` / `DELETE` | `/videos/:id` | sim, e ser o dono |
| `POST` / `DELETE` | `/videos/:id/curtida` | sim |
| `GET` | `/arquivos/<arquivo>` | não |

## Testes

A API é testada pela coleção Postman em `docs/api/TubeClone.postman_collection.json`, que cobre o login, o CRUD completo com upload, as curtidas e os casos de erro — 16 requisições e 34 verificações. Com o servidor rodando:

```bash
# a requisição de publicar envia um arquivo, por isso o --working-dir,
# que deve apontar para uma pasta contendo um arquivo chamado exemplo.mp4
npx newman run docs/api/TubeClone.postman_collection.json --working-dir .
```

A jornada completa da interface, do login até a exclusão, foi verificada no navegador; as telas estão em `docs/evidencias/etapa-08/`.

## Versionamento

O projeto é dividido em 10 etapas, cada uma marcada com uma tag Git (`etapa-01` a `etapa-10`):

| Etapa | Objetivo | Documentação |
|-------|----------|---|
| 01 | Proposta e especificação | `docs/proposta.md` |
| 02 | Protótipo estrutural com HTML semântico | `docs/etapa-02.md` |
| 03 | Interface responsiva com CSS | `docs/etapa-03.md` |
| 04 | Interatividade com JavaScript | `docs/etapa-04.md` |
| 05 | Modularização e comunicação assíncrona | `docs/etapa-05.md` |
| 06 | API REST | `docs/etapa-06.md` |
| 07 | Persistência e CRUD com banco de dados | `docs/etapa-07.md` |
| 08 | Aplicação com framework front-end | `docs/etapa-08.md` |
| 09 | Organização arquitetural | — |
| 10 | Qualidade, versionamento e release candidate | — |

A interface em JavaScript puro das Etapas 02 a 05 foi substituída pela versão em Vue na Etapa 08. O código dela continua acessível pelas tags `etapa-02` a `etapa-07`.

## Decisões e limitações

- **SQLite** foi escolhido por não exigir servidor de banco instalado; a justificativa está em `docs/etapa-07.md`.
- **Vue 3 sem build**: o framework está versionado em `client/vendor/`, então não há `npm install` nem `node_modules` no front-end. A justificativa está em `docs/etapa-08.md`.
- **O arquivo de vídeo não é guardado no banco.** Vai para `server/data/videos/` e o banco guarda só o nome. Binário dentro do banco incha o arquivo e deixa as consultas lentas.
- **A autenticação é didática.** A senha é guardada com hash, mas o token não expira, não há recuperação de senha nem proteção contra tentativas repetidas de login.
- **Não há tela de cadastro.** Os usuários são criados junto com o banco, pelo `seed.sql`.
- **O CORS está liberado para qualquer origem.** Em produção se restringiria ao domínio do front-end.
- **A busca filtra no cliente**, sobre a lista já carregada. Com muitos vídeos, o certo seria filtrar no servidor.
- **Comentários e inscrições** não fazem parte do escopo implementado.

## Responsabilidade sobre as informações

Esta aplicação tem finalidades exclusivamente didáticas e funcionais. Não deve ser utilizada como produto real, e nenhum conteúdo, dado de usuário ou vídeo hospedado deve ser tratado como confiável ou de produção.

## Licença

A licença do projeto será definida posteriormente.

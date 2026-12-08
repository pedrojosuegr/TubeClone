# TubeClone

Projeto didático de uma plataforma de vídeos inspirada no YouTube, desenvolvido em etapas progressivas: HTML/CSS/JS puro, evoluindo até uma aplicação full-stack com API REST, persistência em banco de dados e framework front-end.

---

## Sobre o projeto

O projeto consiste em uma aplicação web de compartilhamento de vídeos, inspirada no YouTube. A aplicação conta com tela de login, uma tela inicial com lista de vídeos públicos e pesquisa, uma tela de "seu canal" (onde o usuário pode publicar vídeos) e a tela de exibição do vídeo.

O objetivo principal não é criar um produto pronto para produção, e sim servir como um projeto de estudo, evoluindo em etapas que cobrem desde a estruturação semântica em HTML até a construção de uma aplicação completa com back-end, persistência e framework front-end.

## Problema

Plataformas de vídeo reais envolvem conceitos centrais de aplicações web modernas — autenticação, listagem e busca de conteúdo, upload de arquivos, relacionamento entre usuários e conteúdos — mas normalmente são grandes demais para servir como primeiro contato com essas tecnologias. Falta um projeto de escopo reduzido que permita exercitar esses conceitos de forma incremental.

## Objetivo

Desenvolver, em etapas, uma aplicação de vídeos simplificada que permita:
- Praticar HTML semântico, CSS responsivo e JavaScript;
- Evoluir para modularização, comunicação assíncrona e consumo de API REST;
- Implementar persistência e operações CRUD com banco de dados;
- Reescrever a interface com um framework front-end;
- Organizar o projeto arquiteturalmente;
- Aplicar boas práticas de versionamento, documentação e testes ao longo do processo.

## Principais funcionalidades

- Login de usuário (simulado, sem autenticação real)
- Listagem de vídeos públicos
- Pesquisa de vídeos por título
- Publicação de vídeos
- Edição e exclusão de vídeos
- Tela de exibição do vídeo

## Domínio

Os principais conceitos do sistema são:

```
Usuário
   |
   └── possui
        |
        ▼
      Canal
        |
        └── contém
             |
             ▼
          Vídeo
```

O relacionamento **Canal 1 : N Vídeo** é o que está implementado no banco de dados (Etapa 07). Usuário e Inscrição fazem parte do domínio, mas ainda não têm tabela nem endpoints.

## Entidades principais

- **Usuário** — quem acessa a aplicação, se autentica e interage com o conteúdo *(ainda não implementada)*
- **Canal** — pertence a um usuário e reúne os vídeos publicados por ele
- **Vídeo** — conteúdo publicado em um canal, alvo de pesquisa e exibição
- **Inscrição** — relação entre um usuário e um canal que ele acompanha *(ainda não implementada)*

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface (Etapa 08) | Vue 3, carregado como módulo ES, sem etapa de build |
| Interface (Etapas 02 a 05) | HTML5, CSS3 e JavaScript puro com módulos ES |
| API | Node.js com Express 5 |
| Banco de dados | SQLite, pelo driver `better-sqlite3` |
| Testes da API | Coleção Postman / Newman |

## Arquitetura atual

```
┌─────────────────────────────────┐
│   Front-end (client-vue/)       │
│   Vue 3 — componentes e estado  │
└─────────────────────────────────┘
                |
           HTTP / JSON
                |
                ▼
┌─────────────────────────────────┐
│   API REST (server/src/)        │
│   Express — rotas e validação   │
└─────────────────────────────────┘
                |
                ▼
┌─────────────────────────────────┐
│   Repositório (repositorio.js)  │
│   Único módulo que escreve SQL  │
└─────────────────────────────────┘
                |
                ▼
┌─────────────────────────────────┐
│   Persistência — SQLite         │
│   server/data/tubeclone.db      │
└─────────────────────────────────┘
```

## Estrutura do projeto

```
/
├── client/        → interface em JavaScript puro (Etapas 02 a 05)
├── client-vue/    → interface em Vue 3 (Etapa 08) — é a interface atual
├── server/        → API REST e acesso ao banco
├── docs/          → documentação de cada etapa e evidências
└── README.md
```

## Execução

### Requisitos

- **Node.js 22 ou superior** (confira com `node -v`). O `better-sqlite3` exige essa versão.
- Um servidor estático para o front-end. O projeto foi desenvolvido com a extensão **Live Server** do VS Code.

### 1. API

```bash
cd server
npm install
npm start
```

A API sobe em `http://localhost:3000`. O banco é criado sozinho na primeira execução, em `server/data/tubeclone.db`, já com vídeos de exemplo. Para recriá-lo do zero, pare o servidor e apague esse arquivo.

### 2. Interface

Abra `client-vue/index.html` com o Live Server (botão **Go Live** do VS Code), normalmente em `http://localhost:5500`. A API precisa estar rodando: todos os dados vêm dela.

A interface antiga, em JavaScript puro, continua funcionando em `client/index.html`; ela usa o JSON local `client/data/videos.json`, não a API.

### Endpoints

| Método | Rota | O que faz |
|---|---|---|
| `GET` | `/videos` | Lista todos os vídeos |
| `GET` | `/videos/:id` | Consulta um vídeo |
| `POST` | `/videos` | Cria um vídeo |
| `PUT` | `/videos/:id` | Altera um vídeo |
| `DELETE` | `/videos/:id` | Exclui um vídeo |

Detalhes dos formatos e dos códigos de erro em `docs/etapa-06.md`.

## Testes

A API é testada pela coleção Postman em `docs/api/TubeClone.postman_collection.json`, que cobre o CRUD completo e os erros de validação (9 requisições, 13 verificações). Com o servidor rodando:

```bash
# pelo Postman: importar a coleção e usar o Runner
# ou, pela linha de comando:
npx newman run docs/api/TubeClone.postman_collection.json
```

A jornada completa da interface (consultar, visualizar, criar, editar e excluir) foi verificada no navegador; as telas estão em `docs/evidencias/etapa-08/`.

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

## Decisões e limitações

- **SQLite** foi escolhido por não exigir servidor de banco instalado; a justificativa completa está em `docs/etapa-07.md`.
- **Vue 3 sem build**: o framework está versionado em `client-vue/vendor/`, então não há `npm install` nem `node_modules` no front-end. A justificativa está em `docs/etapa-08.md`.
- **Não há autenticação real.** A tela de login não valida credenciais contra o servidor, e não existe tabela de usuários.
- **Não há upload de arquivo de vídeo.** O que se publica é o registro do vídeo (título, descrição e canal), não o arquivo.
- Comentários e curtidas foram retirados do escopo para simplificar o projeto.

## Responsabilidade sobre as informações

Esta aplicação tem finalidades exclusivamente didáticas e funcionais. Não deve ser utilizada como produto real, e nenhum conteúdo, dado de usuário ou vídeo hospedado deve ser tratado como confiável ou de produção.

## Licença

A licença do projeto será definida posteriormente.

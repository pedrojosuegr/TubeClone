# Etapa 07 — Persistência e CRUD com banco de dados

## Objetivo

Substituir os dados em memória da API (Etapa 06) por um banco de dados real, de modo que os vídeos sobrevivam à reinicialização do servidor.

## Escolha do banco: SQLite

Foi escolhido o **SQLite**, um banco **relacional** que guarda tudo em um único arquivo.

| Critério | Decisão |
|---|---|
| Por que relacional | Os dados do domínio são relacionados e de estrutura fixa: um canal possui vários vídeos. Um banco relacional garante essa relação (chave estrangeira) e permite consultas com `JOIN`. |
| Por que SQLite | Não exige instalar, configurar nem manter um servidor de banco: basta `npm install`. Funciona igual em qualquer computador, o que facilita testar e apresentar. Usa SQL padrão, então a migração futura para PostgreSQL ou MySQL se limita à camada de banco. |
| Por que não PostgreSQL/MySQL | Exigiriam instalar e manter um servidor, o que seria excesso para um projeto didático desta escala. |
| Por que não NoSQL (ex.: MongoDB) | Não há necessidade de esquema flexível; o que o projeto precisa é justamente de relações e integridade. |
| Limitação conhecida | Suporta pouca escrita concorrente, então não é a melhor opção para uma aplicação com muitos usuários simultâneos. Para o escopo atual é suficiente. |

O driver usado é o `better-sqlite3`, que tem interface síncrona e simples.

## Como executar e criar o banco

**Requisito: Node.js 22 ou superior** (verifique com `node -v`). O `better-sqlite3` exige Node 22+; em versões anteriores ele chega a instalar, mas o servidor encerra de forma abrupta ao abrir o banco. Por isso o `server/.npmrc` ativa `engine-strict`, que faz o `npm install` falhar com uma mensagem clara (`EBADENGINE`) em versão incompatível.

```bash
cd server
npm install      # agora instala também o better-sqlite3
npm start
```

O `server/.npmrc` também contém `ignore-scripts=true`. Sem isso, o npm tenta compilar o `better-sqlite3` com `node-gyp` (exigindo Python e compilador C++), embora o pacote já traga o binário pronto para Windows, macOS e Linux.

**O banco é criado automaticamente na primeira execução**, em `server/data/tubeclone.db`: o servidor executa `src/db/schema.sql` (tabelas) e `src/db/seed.sql` (5 vídeos de exemplo). Isso acontece uma única vez, controlado pelo `PRAGMA user_version` do SQLite; depois, o banco só é aberto, e dados apagados pelo usuário não reaparecem.

- **Recriar do zero:** pare o servidor, apague `server/data/tubeclone.db` e inicie de novo.
- **Outro local para o arquivo:** variável `DB_PATH` (ex.: `DB_PATH=/caminho/meu.db npm start`).
- O arquivo do banco **não é versionado** (está no `.gitignore`); o `schema.sql` e o `seed.sql` bastam para recriá-lo.
- Para inspecionar visualmente, abra o arquivo no [DB Browser for SQLite](https://sqlitebrowser.org/) (opcional).

## Modelo do banco

```
┌─────────────────┐ 1            N ┌──────────────────┐
│     canais      │────────────────│      videos      │
├─────────────────┤                ├──────────────────┤
│ id    (PK)      │                │ id        (PK)   │
│ nome  (UNIQUE)  │◄───────────────│ canal_id  (FK)   │
└─────────────────┘                │ titulo           │
                                   │ descricao        │
                                   │ publicado_em     │
                                   └──────────────────┘
```

Definição completa em `server/src/db/schema.sql`:

```sql
CREATE TABLE canais (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT    NOT NULL UNIQUE CHECK (length(trim(nome)) > 0)
);

CREATE TABLE videos (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo       TEXT    NOT NULL CHECK (length(trim(titulo)) >= 3),
  descricao    TEXT    NOT NULL DEFAULT '',
  canal_id     INTEGER NOT NULL REFERENCES canais (id),
  publicado_em TEXT    NOT NULL  -- AAAA-MM-DD
);

CREATE INDEX idx_videos_canal ON videos (canal_id);
```

## Entidades

### `canais`

Canal que reúne vídeos (no domínio da Etapa 01, o canal pertence a um usuário; a tabela de usuários ainda não existe nesta etapa).

| Coluna | Tipo | Restrições |
|---|---|---|
| `id` | inteiro | Chave primária, gerada automaticamente |
| `nome` | texto | Obrigatório, único, não pode ser vazio |

### `videos`

Vídeo publicado em um canal.

| Coluna | Tipo | Restrições |
|---|---|---|
| `id` | inteiro | Chave primária, gerada automaticamente (ids excluídos não são reaproveitados) |
| `titulo` | texto | Obrigatório, mínimo 3 caracteres |
| `descricao` | texto | Obrigatória no banco, padrão vazio |
| `canal_id` | inteiro | Chave estrangeira para `canais.id`, obrigatória |
| `publicado_em` | texto | Obrigatória, formato `AAAA-MM-DD`, definida pelo servidor |

## Relacionamento

**Um canal possui muitos vídeos (1 : N)**, por meio de `videos.canal_id → canais.id`.

- Todo vídeo pertence a um canal (`canal_id` é `NOT NULL`).
- As chaves estrangeiras estão ativas (`PRAGMA foreign_keys = ON`): o banco recusa um vídeo de canal inexistente e recusa excluir um canal que ainda tem vídeos.
- Na API, o campo `canal` do vídeo é o **nome** do canal, como já era na Etapa 06. Ao criar ou alterar um vídeo, se não existir canal com aquele nome, ele é criado; se existir, é reutilizado. Por isso o contrato da API não mudou.
- Ainda não há endpoints próprios para canais; eles são gerenciados por meio dos vídeos.

## Validações

Há duas camadas:

1. **Na API** (`src/validacao.js`): rejeita dados inválidos com `400` e mensagem por campo, antes de chegar ao banco.
2. **No banco** (`NOT NULL`, `UNIQUE`, `CHECK`, chave estrangeira): segunda barreira, que protege os dados mesmo se algo ignorar a API.

## Tratamento de erros de persistência

| Situação | Comportamento |
|---|---|
| Falha do banco durante uma requisição (arquivo inacessível, tabela ausente, violação de restrição) | Resposta `500` com `ERRO_BANCO` e mensagem genérica; o detalhe técnico vai só para o log do servidor |
| Banco impossível de abrir ao iniciar | Mensagem clara no terminal e o servidor encerra, em vez de subir quebrado |
| Criação/alteração envolvendo canal e vídeo | Executada em **transação**: ou grava tudo, ou nada |

Exemplo de resposta quando o banco falha:

```
500 Internal Server Error
```
```json
{ "erro": { "codigo": "ERRO_BANCO", "mensagem": "Erro ao acessar o banco de dados." } }
```

## Desacoplamento entre API e banco

```
routes/videos.js  →  repositorio.js  →  db/conexao.js  →  SQLite
 (HTTP, validação)     (único com SQL)    (abre o arquivo)
```

- `routes/videos.js` **não contém SQL**: só chama `listar`, `buscar`, `criar`, `atualizar` e `remover`.
- Todo o SQL fica em `src/repositorio.js`. Trocar de banco significa reescrever esse arquivo e a pasta `db/`; as rotas e a validação não mudam.
- Na migração da Etapa 06 para a 07, `routes/videos.js` mudou **apenas o `import`** (de `store.js` para `repositorio.js`), porque a interface das funções foi mantida.
- Como o contrato da API continua o mesmo, a coleção Postman da Etapa 06 segue válida sem alterações (testada: 9 requisições, 13 verificações, sem falhas).

## Estrutura do servidor após esta etapa

```
server/
├── package.json
├── .npmrc             ← ignore-scripts e engine-strict
├── data/tubeclone.db      ← criado automaticamente (não versionado)
└── src/
    ├── server.js
    ├── app.js
    ├── routes/videos.js
    ├── repositorio.js     ← SQL (substitui o store.js em memória)
    ├── db/
    │   ├── conexao.js     ← abre o banco e cria tabelas na 1ª vez
    │   ├── schema.sql
    │   └── seed.sql
    ├── validacao.js
    └── erro.js
```

## Exemplos de operações CRUD

Cada operação da API e o SQL que o repositório executa:

| Operação | Requisição | SQL |
|---|---|---|
| Criar | `POST /videos` | `SELECT id FROM canais WHERE nome = ?`; se não existir, `INSERT INTO canais (nome) VALUES (?)`; depois `INSERT INTO videos (titulo, descricao, canal_id, publicado_em) VALUES (?, ?, ?, ?)` |
| Consultar todos | `GET /videos` | `SELECT v.id, v.titulo, v.descricao, c.nome AS canal, v.publicado_em AS publicadoEm FROM videos v JOIN canais c ON c.id = v.canal_id ORDER BY v.id` |
| Consultar um | `GET /videos/:id` | O mesmo `SELECT`, com `WHERE v.id = ?` |
| Alterar | `PUT /videos/:id` | `UPDATE videos SET titulo = ?, descricao = ?, canal_id = ? WHERE id = ?` |
| Excluir | `DELETE /videos/:id` | `DELETE FROM videos WHERE id = ?` |

### Sequência completa, incluindo a persistência

Com o servidor recém-criado (banco com os 5 vídeos de exemplo):

**1. Criar**

```bash
curl -X POST http://localhost:3000/videos \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Aprendendo SQLite","descricao":"Meu primeiro vídeo com banco","canal":"Canal de Pedro"}'
```
```
201 Created
Location: /videos/6
```
```json
{ "id": 6, "titulo": "Aprendendo SQLite", "descricao": "Meu primeiro vídeo com banco", "canal": "Canal de Pedro", "publicadoEm": "2026-11-25" }
```

**2. Consultar**

```bash
curl http://localhost:3000/videos/6
```
```
200 OK
```
```json
{ "id": 6, "titulo": "Aprendendo SQLite", "descricao": "Meu primeiro vídeo com banco", "canal": "Canal de Pedro", "publicadoEm": "2026-11-25" }
```

**3. Alterar**

```bash
curl -X PUT http://localhost:3000/videos/6 \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Aprendendo SQLite (editado)","descricao":"Descrição atualizada","canal":"Canal de Pedro"}'
```
```
200 OK
```
```json
{ "id": 6, "titulo": "Aprendendo SQLite (editado)", "descricao": "Descrição atualizada", "canal": "Canal de Pedro", "publicadoEm": "2026-11-25" }
```

**4. Parar o servidor (`Ctrl+C`) e iniciar de novo (`npm start`), depois consultar**

```bash
curl http://localhost:3000/videos/6
```
```
200 OK
```
```json
{ "id": 6, "titulo": "Aprendendo SQLite (editado)", "descricao": "Descrição atualizada", "canal": "Canal de Pedro", "publicadoEm": "2026-11-25" }
```

O vídeo, já com a alteração, continua lá: os dados persistiram entre reinicializações.

**5. Excluir**

```bash
curl -X DELETE http://localhost:3000/videos/6
```
```
204 No Content
```

```bash
curl http://localhost:3000/videos/6
```
```
404 Not Found
```
```json
{ "erro": { "codigo": "VIDEO_NAO_ENCONTRADO", "mensagem": "Não existe vídeo com o id 6." } }
```

Os demais endpoints e códigos de erro estão em `docs/etapa-06.md`, e a coleção Postman em `docs/api/TubeClone.postman_collection.json`.

## Observações

- O front-end continua usando o JSON local e o serviço simulado da Etapa 05; a integração com a API fica para a etapa de integração completa.
- Autenticação e a tabela de usuários ainda não existem; o relacionamento do domínio avança nas etapas seguintes.

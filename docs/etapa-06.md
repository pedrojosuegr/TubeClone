# Etapa 06 — API REST da aplicação

## Objetivo

Implementar o servidor da aplicação e expor o recurso principal, **vídeos**, por uma API REST em JSON, feita com Node.js e Express.

## Como executar

Requer Node.js 18 ou superior.

```bash
cd server
npm install
npm start
```

A API sobe em `http://localhost:3000`. Para usar outra porta: `PORT=4000 npm start`.

Os dados ficam **em memória**: voltam ao estado inicial (5 vídeos de exemplo) quando o servidor reinicia. O banco de dados é tema da Etapa 07.

## Estrutura do servidor

```
server/
├── package.json
└── src/
    ├── server.js          ← abre a porta
    ├── app.js             ← monta o Express (JSON, rotas, erros)
    ├── routes/videos.js   ← rotas de /videos
    ├── store.js           ← dados em memória
    ├── validacao.js       ← regras de validação
    └── erro.js            ← formato único de erro
```

## Endpoints

| Método | Rota | Descrição | Sucesso |
|---|---|---|---|
| GET | `/videos` | Lista todos os vídeos | `200` |
| GET | `/videos/:id` | Consulta um vídeo | `200` |
| POST | `/videos` | Cria um vídeo | `201` + header `Location` |
| PUT | `/videos/:id` | Altera um vídeo | `200` |
| DELETE | `/videos/:id` | Exclui um vídeo | `204` (sem corpo) |

### Modelo do vídeo

| Campo | Tipo | Regra |
|---|---|---|
| `id` | número | Gerado pelo servidor; nunca muda |
| `titulo` | texto | Obrigatório, mínimo 3 caracteres |
| `descricao` | texto | Opcional (padrão: vazio) |
| `canal` | texto | Obrigatório |
| `publicadoEm` | texto `AAAA-MM-DD` | Gerado pelo servidor; nunca muda |

No `POST` e no `PUT` só `titulo`, `descricao` e `canal` são lidos; `id` e `publicadoEm` enviados no corpo são ignorados. O `PUT` substitui os campos editáveis, então `titulo` e `canal` precisam ser enviados de novo.

## Exemplos de requisições e respostas

Os exemplos supõem o servidor recém-iniciado.

### Listar — `GET /videos`

```bash
curl http://localhost:3000/videos
```

```
200 OK
```
```json
[
  { "id": 1, "titulo": "Como estruturar um projeto HTML semântico", "descricao": "", "canal": "Canal Exemplo", "publicadoEm": "2026-09-01" },
  { "id": 2, "titulo": "Introdução ao CSS responsivo", "descricao": "", "canal": "Canal Exemplo", "publicadoEm": "2026-08-25" },
  ...
]
```

### Consultar um — `GET /videos/:id`

```bash
curl http://localhost:3000/videos/4
```

```
200 OK
```
```json
{ "id": 4, "titulo": "Meu primeiro layout com Flexbox", "descricao": "", "canal": "Canal de Pedro", "publicadoEm": "2026-10-10" }
```

### Criar — `POST /videos`

```bash
curl -X POST http://localhost:3000/videos \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Aprendendo APIs REST","descricao":"Primeiro vídeo sobre APIs","canal":"Canal de Pedro"}'
```

```
201 Created
Location: /videos/6
```
```json
{ "id": 6, "titulo": "Aprendendo APIs REST", "descricao": "Primeiro vídeo sobre APIs", "canal": "Canal de Pedro", "publicadoEm": "2026-11-18" }
```

### Alterar — `PUT /videos/:id`

```bash
curl -X PUT http://localhost:3000/videos/6 \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Aprendendo APIs REST (editado)","descricao":"Descrição atualizada","canal":"Canal de Pedro"}'
```

```
200 OK
```
```json
{ "id": 6, "titulo": "Aprendendo APIs REST (editado)", "descricao": "Descrição atualizada", "canal": "Canal de Pedro", "publicadoEm": "2026-11-18" }
```

### Excluir — `DELETE /videos/:id`

```bash
curl -X DELETE http://localhost:3000/videos/6
```

```
204 No Content
```

## Erros

Todo erro tem o mesmo formato:

```json
{ "erro": { "codigo": "...", "mensagem": "...", "detalhes": { } } }
```

`detalhes` só aparece nos erros de validação e traz uma mensagem por campo.

| Situação | Status | `codigo` |
|---|---|---|
| Dados inválidos no POST/PUT | `400` | `VALIDACAO` |
| Corpo com JSON malformado | `400` | `JSON_INVALIDO` |
| `id` que não é inteiro positivo (ex.: `abc`, `0`) | `400` | `ID_INVALIDO` |
| Vídeo não existe | `404` | `VIDEO_NAO_ENCONTRADO` |
| Rota ou método inexistente | `404` | `ROTA_NAO_ENCONTRADA` |
| Falha inesperada no servidor | `500` | `ERRO_INTERNO` |

### Exemplo — validação

```bash
curl -X POST http://localhost:3000/videos \
  -H "Content-Type: application/json" \
  -d '{"titulo":"ok","canal":""}'
```

```
400 Bad Request
```
```json
{
  "erro": {
    "codigo": "VALIDACAO",
    "mensagem": "Dados inválidos.",
    "detalhes": {
      "titulo": "O título é obrigatório e deve ter pelo menos 3 caracteres.",
      "canal": "O canal é obrigatório."
    }
  }
}
```

### Exemplo — não encontrado

```bash
curl http://localhost:3000/videos/999
```

```
404 Not Found
```
```json
{ "erro": { "codigo": "VIDEO_NAO_ENCONTRADO", "mensagem": "Não existe vídeo com o id 999." } }
```

## Testando com Postman

A coleção está em `docs/api/TubeClone.postman_collection.json` (também abre no Insomnia).

1. Suba a API (`npm start` dentro de `server/`).
2. No Postman: **Import** → selecione o arquivo da coleção.
3. Execute as requisições na ordem, ou use **Run collection**. A requisição "Criar vídeo" guarda o `id` criado em `{{videoId}}`, que as seguintes (alterar, excluir, consultar excluído) reutilizam.

A coleção tem a pasta **CRUD** (os 5 endpoints, mais a conferência do 404 após excluir) e a pasta **Erros** (validação, id inexistente e id inválido). Cada requisição já traz verificações automáticas de status e conteúdo. Para outra porta, altere a variável `baseUrl` da coleção.

## Observações

- A etapa pede `PUT` **ou** `PATCH`; foi implementado só o `PUT`.
- O front-end continua lendo `client/data/videos.json` e usando o serviço simulado da Etapa 05. A troca para esta API fica para a etapa de integração.
- Fora do escopo desta etapa: autenticação, paginação e filtros na listagem.

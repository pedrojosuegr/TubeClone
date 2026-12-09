# API do TubeClone — referência atual

Estado da API depois da Etapa 08. O desenho original está em `docs/etapa-06.md` e a persistência em `docs/etapa-07.md`; este arquivo é a referência de como ela está hoje.

Endereço base: `http://localhost:3000`

O mesmo servidor também entrega os arquivos do front-end: qualquer caminho que não seja das rotas abaixo cai no `client/`.

## Autenticação

Consultar é público. Publicar, alterar, excluir e curtir exigem login.

O login devolve um **token**. A partir daí o cliente manda esse token em todas as requisições:

```
Authorization: Bearer <token>
```

O token é um valor aleatório gravado na tabela `sessoes`, junto com o id do usuário. Como fica no banco e não na memória do processo, o usuário continua logado mesmo se o servidor for reiniciado.

A senha nunca é guardada como texto: o banco guarda `salt:hash`, com `scrypt` do módulo `crypto` do Node (`server/src/senha.js`).

### `POST /sessao` — entrar

```json
{ "email": "pedro@tubeclone.com", "senha": "1234" }
```

```
201 Created
```
```json
{
  "token": "c445037a2950...",
  "usuario": { "id": 1, "nome": "Pedro", "email": "pedro@tubeclone.com" },
  "canal":   { "id": 1, "nome": "Canal de Pedro" }
}
```

E-mail inexistente e senha errada devolvem a **mesma** resposta, `401 CREDENCIAIS_INVALIDAS`. Dizer qual dos dois falhou revelaria quais e-mails têm conta.

### `DELETE /sessao` — sair

Apaga a sessão no servidor. Responde `204`. Exige o token.

## Vídeos

| Método | Rota | Precisa de login | O que faz |
|---|---|---|---|
| `GET` | `/videos` | não | Lista todos os vídeos |
| `GET` | `/videos?canal=<id>` | não | Lista os vídeos de um canal |
| `GET` | `/videos/:id` | não | Consulta um vídeo |
| `POST` | `/videos` | sim | Publica um vídeo, com o arquivo |
| `PUT` | `/videos/:id` | sim, e ser o dono | Altera título e descrição |
| `DELETE` | `/videos/:id` | sim, e ser o dono | Exclui o vídeo e o arquivo |
| `POST` | `/videos/:id/curtida` | sim | Curte |
| `DELETE` | `/videos/:id/curtida` | sim | Descurte |
| `GET` | `/arquivos/<arquivo>` | não | Serve o `.mp4` |

Formato de um vídeo:

```json
{
  "id": 4,
  "titulo": "Meu primeiro layout com Flexbox",
  "descricao": "Alinhando os cartões da página inicial.",
  "arquivo": "exemplo-4.mp4",
  "canal": "Canal de Pedro",
  "canalId": 1,
  "usuarioId": 1,
  "publicadoEm": "2026-10-10",
  "curtidas": 1,
  "curtiu": false
}
```

`curtiu` depende de quem está pedindo: é `true` se **este** usuário já curtiu. Sem token, é sempre `false`.

### `POST /videos` — publicar

O corpo é `multipart/form-data`, porque leva um arquivo junto:

| Campo | Tipo | Obrigatório |
|---|---|---|
| `titulo` | texto, mínimo 3 caracteres | sim |
| `descricao` | texto | não |
| `arquivo` | arquivo `.mp4`, até 100 MB | sim |

Responde `201` com o vídeo criado e o cabeçalho `Location`.

O arquivo recebe um nome novo e aleatório e vai para `server/data/videos/`. O banco guarda só o nome. **O binário não entra no banco:** isso incharia o arquivo do SQLite e deixaria as consultas lentas.

Exemplo com `curl`:

```bash
curl -X POST http://localhost:3000/videos \
  -H "Authorization: Bearer $TOKEN" \
  -F "titulo=Meu vídeo" \
  -F "descricao=teste" \
  -F "arquivo=@/caminho/do/video.mp4;type=video/mp4"
```

### `PUT /videos/:id` — alterar

Corpo JSON com `titulo` e `descricao`. O arquivo, o canal e a data de publicação não mudam.

### `DELETE /videos/:id` — excluir

Responde `204`. Apaga também as curtidas e o arquivo em disco.

## Erros

Todo erro tem o mesmo formato:

```json
{ "erro": { "codigo": "VALIDACAO", "mensagem": "Dados inválidos.", "detalhes": { "titulo": "..." } } }
```

| Status | Código | Quando |
|---|---|---|
| `400` | `VALIDACAO` | Campo inválido; `detalhes` traz a mensagem de cada campo |
| `400` | `ID_INVALIDO` | O id não é um inteiro positivo |
| `400` | `CANAL_INVALIDO` | O `?canal=` não é um inteiro positivo |
| `400` | `UPLOAD_INVALIDO` | Arquivo acima de 100 MB, ou envio malformado |
| `400` | `JSON_INVALIDO` | Corpo não é um JSON válido |
| `401` | `NAO_AUTENTICADO` | Rota que exige login, sem token válido |
| `401` | `CREDENCIAIS_INVALIDAS` | E-mail ou senha errados |
| `403` | `NAO_E_DONO` | Logado, mas o vídeo é de outro canal |
| `404` | `VIDEO_NAO_ENCONTRADO` | Não existe vídeo com aquele id |
| `404` | `ROTA_NAO_ENCONTRADA` | Rota inexistente |
| `500` | `ERRO_BANCO` | Falha do banco; o detalhe técnico fica só no log |
| `500` | `ERRO_INTERNO` | Qualquer outra falha |

## Testes

A coleção `docs/api/TubeClone.postman_collection.json` cobre login, o CRUD completo com upload, curtida e os casos de erro. Com o servidor rodando:

```bash
npx newman run docs/api/TubeClone.postman_collection.json
```

No Postman, importe a coleção e use o Runner. A requisição de login guarda o token numa variável, que as seguintes usam sozinhas.

> A requisição de publicar envia um arquivo. No Postman, selecione um `.mp4` no campo `arquivo` da aba **Body** antes de rodar; pela linha de comando, use `--working-dir` apontando para uma pasta que contenha um arquivo chamado `exemplo.mp4`.

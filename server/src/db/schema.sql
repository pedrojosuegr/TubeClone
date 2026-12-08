-- Estrutura do banco do TubeClone.
-- Executado uma única vez, na primeira execução do servidor (ver conexao.js).

-- Quem acessa a aplicação.
CREATE TABLE usuarios (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  nome  TEXT    NOT NULL CHECK (length(trim(nome)) > 0),
  email TEXT    NOT NULL UNIQUE CHECK (length(trim(email)) > 0),
  senha TEXT    NOT NULL   -- guardada como "salt:hash" (ver src/senha.js)
);

-- Cada usuário tem um canal; cada canal é de um usuário só.
CREATE TABLE canais (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nome       TEXT    NOT NULL UNIQUE CHECK (length(trim(nome)) > 0),
  usuario_id INTEGER NOT NULL UNIQUE REFERENCES usuarios (id)
);

-- Um canal tem vários vídeos.
CREATE TABLE videos (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo       TEXT    NOT NULL CHECK (length(trim(titulo)) >= 3),
  descricao    TEXT    NOT NULL DEFAULT '',
  arquivo      TEXT    NOT NULL,  -- nome do mp4 em server/data/videos/
  canal_id     INTEGER NOT NULL REFERENCES canais (id),
  publicado_em TEXT    NOT NULL   -- AAAA-MM-DD
);

-- Curtida: um usuário curte um vídeo no máximo uma vez.
-- A chave primária composta é o que garante isso.
CREATE TABLE curtidas (
  usuario_id INTEGER NOT NULL REFERENCES usuarios (id),
  video_id   INTEGER NOT NULL REFERENCES videos (id) ON DELETE CASCADE,
  PRIMARY KEY (usuario_id, video_id)
);

-- Sessão aberta por um login. Fica no banco para o usuário continuar
-- logado mesmo se o servidor for reiniciado.
CREATE TABLE sessoes (
  token      TEXT    PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
  criada_em  TEXT    NOT NULL
);

CREATE INDEX idx_videos_canal ON videos (canal_id);
CREATE INDEX idx_curtidas_video ON curtidas (video_id);

-- Modelo do banco do TubeClone (SQLite)
-- Relacionamento: um canal possui muitos vídeos (1 : N).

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

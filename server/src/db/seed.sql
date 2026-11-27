-- Dados de exemplo, inseridos só quando o banco é criado pela primeira vez.

INSERT INTO canais (nome) VALUES ('Canal Exemplo'), ('Canal de Pedro');

INSERT INTO videos (titulo, descricao, canal_id, publicado_em) VALUES
  ('Como estruturar um projeto HTML semântico', '', (SELECT id FROM canais WHERE nome = 'Canal Exemplo'), '2026-09-01'),
  ('Introdução ao CSS responsivo',              '', (SELECT id FROM canais WHERE nome = 'Canal Exemplo'), '2026-08-25'),
  ('Primeiros passos com JavaScript',           '', (SELECT id FROM canais WHERE nome = 'Canal Exemplo'), '2026-08-18'),
  ('Meu primeiro layout com Flexbox',           '', (SELECT id FROM canais WHERE nome = 'Canal de Pedro'), '2026-10-10'),
  ('Entendendo o CSS Grid',                     '', (SELECT id FROM canais WHERE nome = 'Canal de Pedro'), '2026-10-03');

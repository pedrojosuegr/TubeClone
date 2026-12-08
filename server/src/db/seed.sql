-- Dados de exemplo, inseridos junto com a criação do banco.
-- A senha dos dois usuários é 1234, guardada como "salt:hash" (ver src/senha.js).

INSERT INTO usuarios (id, nome, email, senha) VALUES
  (1, 'Pedro', 'pedro@tubeclone.com', 'bc8cc84b1d1068074a5f1bb8d7c841b9:2819b6f293e5c9cd45614061678bfdcf474aed63a2c235d7e1be84fb0978534638eeabf3dfa8df3e522d6a378057917560c50b358fa0b3445457fadf86d4ffaf'),
  (2, 'Ana',   'ana@tubeclone.com',   '679c8b36b88a66affaea90410f9d38ab:2ba69d2b8bb98a01e29e5737fdd14ba05946e5c6c24450f09c12a6697b985883cf6d171a6b697ca0cb9712a80f4d08dedf1f6b4335cec62008f1bb5aa91967f1');

INSERT INTO canais (id, nome, usuario_id) VALUES
  (1, 'Canal de Pedro', 1),
  (2, 'Canal da Ana',   2);

INSERT INTO videos (titulo, descricao, arquivo, canal_id, publicado_em) VALUES
  ('Como estruturar um projeto HTML semântico', 'Cabeçalho, nav, main, section e footer na prática.', 'exemplo-1.mp4', 2, '2026-09-01'),
  ('Introdução ao CSS responsivo',              'Flexbox, Grid e media queries.',                     'exemplo-2.mp4', 2, '2026-08-25'),
  ('Primeiros passos com JavaScript',           'Eventos, DOM e validação de formulário.',            'exemplo-3.mp4', 2, '2026-08-18'),
  ('Meu primeiro layout com Flexbox',           'Alinhando os cartões da página inicial.',            'exemplo-4.mp4', 1, '2026-10-10'),
  ('Entendendo o CSS Grid',                     'Montando a grade de vídeos.',                        'exemplo-5.mp4', 1, '2026-10-03');

-- Algumas curtidas de exemplo, para a contagem não começar toda zerada.
INSERT INTO curtidas (usuario_id, video_id) VALUES
  (1, 1),
  (1, 2),
  (2, 4);

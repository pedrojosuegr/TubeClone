// src/server.js — ponto de entrada: abre a porta.
import app from './app.js';

const PORTA = process.env.PORT || 3000;

app.listen(PORTA, () => {
  console.log('API do TubeClone rodando em http://localhost:' + PORTA);
});

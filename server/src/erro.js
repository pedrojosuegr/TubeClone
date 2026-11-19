// src/erro.js
// Formato único para todos os erros da API:
// { "erro": { "codigo": "...", "mensagem": "...", "detalhes": { ... } } }

export function enviarErro(res, status, codigo, mensagem, detalhes) {
  const erro = { codigo, mensagem };
  if (detalhes) erro.detalhes = detalhes;
  return res.status(status).json({ erro });
}

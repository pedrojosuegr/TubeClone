// src/senha.js
// Guarda e confere senhas. A senha NUNCA é gravada como texto puro: o banco
// guarda "salt:hash", onde o hash é feito com scrypt, do módulo crypto que já
// vem no Node (nenhuma biblioteca a mais).
//
// O salt é um valor aleatório por usuário. Ele existe para que duas pessoas
// com a mesma senha tenham hashes diferentes, e para impedir ataques com
// tabelas de hashes já calculados.
import crypto from 'node:crypto';

const TAMANHO = 64;

export function gerarHash(senha) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(senha, salt, TAMANHO).toString('hex');
  return salt + ':' + hash;
}

export function conferir(senha, guardada) {
  const [salt, hash] = String(guardada).split(':');
  if (!salt || !hash) return false;

  const calculado = crypto.scryptSync(senha, salt, TAMANHO);
  const esperado = Buffer.from(hash, 'hex');

  // timingSafeEqual compara sempre no mesmo tempo, para que o atacante não
  // descubra a senha medindo quanto demora cada tentativa.
  return esperado.length === calculado.length && crypto.timingSafeEqual(esperado, calculado);
}

export function gerarToken() {
  return crypto.randomBytes(32).toString('hex');
}

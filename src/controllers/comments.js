const queries = require('../db/queries');

// ─── TODO — Tarea 3: implementa los controladores de comentarios ──────────────

/**
 * GET /articles/:id/comments
 * Devuelve los comentarios de un artículo.
 * Si el artículo no existe → 404.
 */
async function index(req, res) {
  // TODO
  res.status(501).json({ error: 'No implementado' });
}

/**
 * POST /articles/:id/comments
 * Crea un comentario en el artículo indicado.
 * Body esperado: { author, content }
 * Si falta author o content → 400.
 * Si el artículo no existe → 404.
 * Respuesta exitosa → 201 con el comentario creado.
 */
async function store(req, res) {
  // TODO
  res.status(501).json({ error: 'No implementado' });
}

module.exports = { index, store };

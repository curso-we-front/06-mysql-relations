const queries = require("../db/queries");

// ─── TODO — Tarea 3: implementa los controladores de comentarios ──────────────

/**
 * GET /articles/:id/comments
 * Devuelve los comentarios de un artículo.
 * Si el artículo no existe → 404.
 */
async function index(req, res) {
  // TODO
  try {
    const id = req.params.id;
    const article = await queries.findArticleWithComments(id);
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }
    return res.json(article.comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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
  try {
    const id = req.params.id;
    const { author, content } = req.body;
    if (!author || !content) {
      return res.status(400).json({ Error: "Missing required information" });
    }
    const article = await queries.findById(id);
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    const comment = await queries.addComment(id, { author, content });
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { index, store };

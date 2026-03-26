const queries = require("../db/queries");

// ─── TODO — Tarea 3: implementa los controladores de comentarios ──────────────

/**
 * GET /articles/:id/comments
 * Devuelve los comentarios de un artículo.
 * Si el artículo no existe → 404.
 */
async function index(req, res) {
  // TODO

  const commentsArticles = await queries.findArticleWithComments(req.params.id);
  if (!commentsArticles) {
    return res.status(404).json({ error: "No existe el articulo" });
  }
  return res.status(200).json(commentsArticles.comments);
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
  try {
    const { author, content } = req.body;

    if (!author || !content) {
      return res
        .status(400)
        .json({ error: "author y content son obligatorios" });
    }

    const comment = await queries.addComment(req.params.id, {
      author,
      content,
    });

    return res.status(201).json(comment);
  } catch (error) {
    if (error.message === "El articulo no existe") {
      return res.status(404).json({ error: error.message });
    }
    return res.status(500).json({ error: "Error interno del servidor" });
  }
}

module.exports = { index, store };

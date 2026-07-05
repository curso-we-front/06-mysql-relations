const queries = require("../db/queries")

async function index(req, res) {
  const id = Number(req.params.id)
  const articleComments = await queries.findArticleWithComments(id)
  if (!articleComments) {
    return res.status(404).json({ error: "Artículo no encontrado" })
  }
  return res.status(200).json(articleComments.comments)
}

async function store(req, res) {
  const { author, content } = req.body
  const id = Number(req.params.id)
  if (!author || !content) {
    return res.status(400).json({ error: "El autor y el contenido deben ser rellenados" })
  }
  try {
    const articleComment = await queries.addComment(id, { author, content })
    return res.status(201).json(articleComment)
  } catch (error) {
    return res.status(404).json({ error: error.message })
  }
}

module.exports = { index, store }

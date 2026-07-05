const queries = require("../db/queries")

async function index(req, res) {
  const categories = await queries.getAllCategories()
  if (!categories) {
    return res.status(404).json({ error: "Categoría inexistente" })
  }
  return res.status(200).json(categories)
}

async function store(req, res) {
  try {
    const articleId = Number(req.params.id)
    const { categoryId } = req.body
    if (!categoryId) {
      return res.status(400).json({ error: "Falta categoryId" })
    }
    await queries.addCategory(articleId, categoryId)
    return res.status(201).json({ message: "Categoría asociada con éxito" })
  } catch (error) {
    return res.status(404).json({ error: error.message })
  }
}
module.exports = { index, store }

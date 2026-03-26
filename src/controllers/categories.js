const queries = require("../db/queries");

async function categories(req, res) {
  const categories = await queries.allCategories();
  if (!categories) {
    return res.status(404).json({ error: "No existe ninguna categoria" });
  }
  return res.status(200).json(categories);
}

async function store(req, res) {
  try {
    const articleId = req.params.id;

    const { categoryId } = req.body;

    if (!categoryId) {
      return res.status(404).json({ error: "category_id es obligatorio" });
    }

    const result = await queries.addCategory(articleId, categoryId);

    return res.status(200).json(result);
  } catch (error) {
    if (error.message === "El articulo no existe") {
      return res.status(404).json({ error: error.message });
    }

    if (error.message === "La categoría no existe") {
      return res.status(404).json({ error: error.message });
    }

    if (error.message.includes("ya está asociada")) {
      return res.status(400).json({ error: error.message });
    }
    return res.status(400).json({ error: error.message });
  }
}

module.exports = { categories, store };

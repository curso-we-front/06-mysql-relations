const queries = require("../db/queries");

async function index(req, res) {
  try {
    const categories = await queries.allCategories();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function assignCategory(req, res) {
  try {
    const articleId = req.params.id;
    const categoryId = req.body.categoryId;
    console.log(articleId, categoryId);
    
    const isSaved = await queries.assignCategory(articleId, categoryId);

    if (!isSaved) {
      return res.status(404).json({ error: "Error" });
    }
    res.status(200).json({ Ok: "Category successfully assigned" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
module.exports = { index, assignCategory };

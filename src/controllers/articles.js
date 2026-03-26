const queries = require("../db/queries");

// GET /articles
async function index(req, res) {
  try {
    const articles = await queries.findAll();
    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /articles/:id
async function show(req, res) {
  try {
    const article = await queries.findById(req.params.id);
    if (!article)
      return res.status(404).json({ error: "Artículo no encontrado" });
    res.json(article);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// POST /articles
async function store(req, res) {
  try {
    const { title, content, author, published } = req.body;
    if (!title || !content || !author) {
      return res
        .status(400)
        .json({ error: "title, content y author son obligatorios" });
    }
    const article = await queries.create({ title, content, author, published });
    res.status(201).json(article);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// PUT /articles/:id
async function update(req, res) {
  try {
    const article = await queries.findById(req.params.id);
    if (!article)
      return res.status(404).json({ error: "Artículo no encontrado" });

    const { title, content, author, published } = req.body;
    if (!title || !content || !author) {
      return res
        .status(400)
        .json({ error: "title, content y author son obligatorios" });
    }
    const updated = await queries.update(req.params.id, {
      title,
      content,
      author,
      published,
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// DELETE /articles/:id
async function destroy(req, res) {
  try {
    const deleted = await queries.remove(req.params.id);
    if (!deleted)
      return res.status(404).json({ error: "Artículo no encontrado" });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { index, show, store, update, destroy };

const pool = require("./connection");

// ─── Queries existentes (artículos) ──────────────────────────────────────────

async function findAll() {
  const [rows] = await pool.query(
    "SELECT * FROM articles WHERE published = true ORDER BY created_at DESC",
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query("SELECT * FROM articles WHERE id = ?", [id]);
  return rows[0] || null;
}

async function create({ title, content, author, published = false }) {
  const [result] = await pool.query(
    "INSERT INTO articles (title, content, author, published) VALUES (?, ?, ?, ?)",
    [title, content, author, published],
  );
  return findById(result.insertId);
}

async function update(id, { title, content, author, published }) {
  await pool.query(
    "UPDATE articles SET title = ?, content = ?, author = ?, published = ? WHERE id = ?",
    [title, content, author, published, id],
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query("DELETE FROM articles WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

// ─── TODO — Tarea 2: implementa las queries con JOIN ─────────────────────────

/**
 * Devuelve todos los artículos con su array de categorías.
 * Cada artículo debe tener la propiedad `categories: []`.
 * Pista: haz un LEFT JOIN con article_categories y categories,
 *        luego agrupa las filas por artículo.
 *
 */
async function findAllWithCategories() {
  // TODO
  const [rows] = await pool.query(`
      SELECT articles.*, 
        IFNULL(JSON_ARRAYAGG(categories.name), '[]') AS categories
      FROM articles 
      LEFT JOIN article_categories ON article_categories.article_id = articles.id
      LEFT JOIN categories ON categories.id = article_categories.category_id 
      GROUP BY articles.id
    `);
  const articles = rows.map((article) => {
    return { ...article, categories: JSON.parse(article.categories) };
  });

  return articles;
}

/**
 * Devuelve el artículo con el id dado junto con sus comentarios.
 * El resultado debe tener la propiedad `comments: []`.
 * Devuelve null si el artículo no existe.
 */
async function findArticleWithComments(id) {
  // TODO

  const [rows] = await pool.query(
    `SELECT articles.*,
    IFNULL(JSON_ARRAYAGG(comments.content), '[]') AS comments
    FROM articles
    LEFT JOIN comments ON articles.id = comments.article_id
    WHERE articles.id = ?
    `,
    [id],
  );

  const article = { ...rows[0], comments: JSON.parse(rows[0].comments) };

  if (!article.id) {
    return null;
  }

  return article;
}

/**
 * Asocia una categoría a un artículo (tabla article_categories).
 * Lanza un error si el artículo o la categoría no existen.
 */
async function addCategory(articleId, categoryId) {
  // TODO
  const [articles] = await pool.query(`SELECT * FROM articles WHERE id = ?`, [
    articleId,
  ]);

  const [categories] = await pool.query(
    `SELECT * FROM categories WHERE id = ?`,
    [categoryId],
  );

  if (articles.length === 0 || categories.length === 0) {
    throw new Error("Article or category not found");
  }

  await pool.query(
    `INSERT INTO article_categories (article_id, category_id) VALUES (?, ?)`,
    [articleId, categoryId],
  );
}

/**
 * Crea un comentario asociado a un artículo.
 * @param {number} articleId
 * @param {{ author: string, content: string }} data
 * @returns {object} el comentario creado
 * Lanza un error si el artículo no existe.
 */
async function addComment(articleId, { author, content }) {
  // TODO
  const article = findById(articleId);
  if (!article) {
    throw new Error("Article not found");
  }

  const [result] = await pool.query(
    `
    INSERT INTO comments (article_id, author, content) VALUES (?, ?, ?)
    `,
    [articleId, author, content],
  );

  const [comment] = await pool.query("SELECT * FROM comments WHERE id = ?", [
    result.insertId,
  ]);

  return comment[0];
}

async function allCategories() {
  const [categories] = await pool.query(`SELECT * FROM categories`);
  return categories;
}

async function assignCategory(articleId, categoryId) {
  const article = await findById(articleId);
  if (!article) {
    return false;
  }

  const [result] = await pool.query(
    `INSERT INTO article_categories (article_id, category_id) VALUES (?, ?)`,
    [articleId, categoryId],
  );

  return true;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  findAllWithCategories,
  findArticleWithComments,
  addCategory,
  addComment,
  allCategories,
  assignCategory,
};

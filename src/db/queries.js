const pool = require('./connection');

// ─── Queries existentes (artículos) ──────────────────────────────────────────

async function findAll() {
  const [rows] = await pool.query(
    'SELECT * FROM articles WHERE published = true ORDER BY created_at DESC'
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create({ title, content, author, published = false }) {
  const [result] = await pool.query(
    'INSERT INTO articles (title, content, author, published) VALUES (?, ?, ?, ?)',
    [title, content, author, published]
  );
  return findById(result.insertId);
}

async function update(id, { title, content, author, published }) {
  await pool.query(
    'UPDATE articles SET title = ?, content = ?, author = ?, published = ? WHERE id = ?',
    [title, content, author, published, id]
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM articles WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

// ─── TODO — Tarea 2: implementa las queries con JOIN ─────────────────────────

/**
 * Devuelve todos los artículos con su array de categorías.
 * Cada artículo debe tener la propiedad `categories: []`.
 * Pista: haz un LEFT JOIN con article_categories y categories,
 *        luego agrupa las filas por artículo.
 */
async function findAllWithCategories() {
  // TODO
  throw new Error('findAllWithCategories no implementado');
}

/**
 * Devuelve el artículo con el id dado junto con sus comentarios.
 * El resultado debe tener la propiedad `comments: []`.
 * Devuelve null si el artículo no existe.
 */
async function findArticleWithComments(id) {
  // TODO
  throw new Error('findArticleWithComments no implementado');
}

/**
 * Asocia una categoría a un artículo (tabla article_categories).
 * Lanza un error si el artículo o la categoría no existen.
 */
async function addCategory(articleId, categoryId) {
  // TODO
  throw new Error('addCategory no implementado');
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
  throw new Error('addComment no implementado');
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
};

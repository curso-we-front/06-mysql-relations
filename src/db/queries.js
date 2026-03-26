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
 */
async function findAllWithCategories() {
  const [rows] = await pool.query(
    `SELECT articles.*,
            categories.id   AS cat_id,
            categories.name AS cat_name,
            categories.slug AS cat_slug
     FROM articles
     LEFT JOIN article_categories ON articles.id = article_categories.article_id
     LEFT JOIN categories          ON categories.id = article_categories.category_id`,
  );

  const articles = rows.reduce((accumulator, row) => {
    let article = accumulator.find((article) => article.id === row.id);

    if (!article) {
      article = {
        id: row.id,
        title: row.title,
        content: row.content,
        author: row.author,
        published: row.published,
        created_at: row.created_at,
        categories: [],
      };
      accumulator.push(article);
    }

    if (row.cat_id) {
      article.categories.push({
        id: row.cat_id,
        name: row.cat_name,
        slug: row.cat_slug,
      });
    }

    return accumulator;
  }, []);

  return articles;
}

/**
 * Devuelve el artículo con el id dado junto con sus comentarios.
 * El resultado debe tener la propiedad `comments: []`.
 * Devuelve null si el artículo no existe.
 */
async function findArticleWithComments(id) {
  const [rows] = await pool.query(
    `SELECT articles.*,
            comments.id   AS comments_id,
            comments.article_id AS art_id,
            comments.author AS comments_author,
            comments.content AS comments_content,
            comments.created_at AS comments_created           
     FROM articles 
     LEFT JOIN comments ON articles.id = comments.article_id
     WHERE articles.id = ?`,
    [id],
  );

  if (rows.length === 0) {
    return null;
  }

  const articles = rows.reduce((accumulator, row) => {
    let article = accumulator.find((article) => article.id === row.id);

    if (!article) {
      article = {
        id: row.id,
        title: row.title,
        content: row.content,
        author: row.author,
        published: row.published,
        created_at: row.created_at,
        comments: [],
      };
      accumulator.push(article);
    }

    if (row.comments_id) {
      article.comments.push({
        id: row.comments_id,
        article_id: row.art_id,
        author: row.comments_author,
        content: row.comments_content,
        create_at: row.comments_created,
      });
    }

    return accumulator;
  }, []);

  return articles[0];
}

/**
 * Asocia una categoría a un artículo (tabla article_categories).
 * Lanza un error si el artículo o la categoría no existen.
 */
async function addCategory(articleId, categoryId) {
  const [articles] = await pool.query("SELECT * FROM articles WHERE id = ?", [
    articleId,
  ]);

  if (articles.length === 0) {
    throw new Error("El articulo no existe");
  }

  const [categories] = await pool.query(
    "SELECT * FROM categories WHERE id = ?",
    [categoryId],
  );

  if (categories.length === 0) {
    throw new Error("La categoría no existe");
  }

  const [exist] = await pool.query(
    "SELECT * FROM article_categories where article_id = ? AND category_id = ?",
    [articleId, categoryId],
  );
  if (exist.length > 0) {
    throw new Error("La categoría ya está asociada a este artículo");
  }

  await pool.query(
    `INSERT INTO article_categories (article_id, category_id)
     VALUES (?, ?)`,
    [articleId, categoryId],
  );

  return { message: "Categoría asociada correctamente" };
}

/**
 * Crea un comentario asociado a un artículo.
 * @param {number} articleId
 * @param {{ author: string, content: string }} data
 * @returns {object} el comentario creado
 * Lanza un error si el artículo no existe.
 */
async function addComment(articleId, { author, content }) {
  const [articles] = await pool.query("SELECT * FROM articles WHERE id = ?", [
    articleId,
  ]);

  if (articles.length === 0) {
    throw new Error("El articulo no existe");
  }

  const [result] = await pool.query(
    "INSERT INTO comments(article_id, author, content, created_at) VALUES (?,?,?,NOW())",
    [articleId, author, content],
  );

  return {
    id: result.insertId,
    article_id: articleId,
    author,
    content,
  };
}

async function allCategories() {
  const [categories] = await pool.query("SELECT * FROM categories");

  if (categories.length === 0) {
    throw new Error("No existe ninguna categoria");
  }

  return categories;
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
};

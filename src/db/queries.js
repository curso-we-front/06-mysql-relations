const pool = require("./connection")

async function findAll() {
  const [rows] = await pool.query(
    "SELECT * FROM articles WHERE published = true ORDER BY created_at DESC",
  )
  return rows
}

async function findById(id) {
  const [rows] = await pool.query("SELECT * FROM articles WHERE id = ?", [id])
  return rows[0] || null
}

async function create({ title, content, author, published = false }) {
  const [result] = await pool.query(
    "INSERT INTO articles (title, content, author, published) VALUES (?, ?, ?, ?)",
    [title, content, author, published],
  )
  return findById(result.insertId)
}

async function update(id, { title, content, author, published }) {
  await pool.query(
    "UPDATE articles SET title = ?, content = ?, author = ?, published = ? WHERE id = ?",
    [title, content, author, published, id],
  )
  return findById(id)
}

async function remove(id) {
  const [result] = await pool.query("DELETE FROM articles WHERE id = ?", [id])
  return result.affectedRows > 0
}

async function findAllWithCategories() {
  const [rows] = await pool.query(`
    SELECT articles.*,
                  categories.id AS categories_id,
                  categories.name AS categories_name,
                  categories.slug AS categories_slug
            FROM articles
            LEFT JOIN article_categories
              ON articles.id = article_categories.article_id
            LEFT JOIN categories
              ON article_categories.category_id = categories.id
    `)
  const result = []
  rows.map((row) => {
    let article = result.find((item) => item.id === row.id)
    if (!article) {
      article = {
        ...row,
        categories: [],
      }
      result.push(article)
    }
    if (row.categories_id) {
      article.categories.push({
        id: row.categories_id,
        name: row.categories_name,
        slug: row.categories_slug,
      })
    }
  })
  return result
}

async function findArticleWithComments(id) {
  const [rows] = await pool.query(
    `SELECT articles.*,
      comments.id AS comments_id,
      comments.author AS comments_author,
      comments.content AS comments_content,
      comments.created_at AS comments_created_at
    FROM articles
    LEFT JOIN comments
      ON articles.id = comments.article_id
    WHERE articles.id = ?`,
    [id],
  )
  if (rows.length === 0) {
    return null
  }
  const article = { ...rows[0], comments: [] }
  rows.map((row) => {
    if (row.comments_id) {
      article.comments.push({
        id: row.comments_id,
        author: row.comments_author,
        content: row.comments_content,
        created_at: row.comments_created_at,
      })
    }
  })
  return article
}

async function addCategory(articleId, categoryId) {
  const [articles] = await pool.query(`SELECT id FROM articles WHERE id = ?`, [articleId])
  if (articles.length === 0) {
    throw new Error("Artículo inexistente")
  }
  const [categories] = await pool.query(`SELECT id FROM categories WHERE id = ?`, [categoryId])
  if (categories.length === 0) {
    throw new Error("Categoría inexistente")
  }
  await pool.query(`INSERT INTO article_categories (article_id, category_id) VALUES (?, ?)`, [
    articleId,
    categoryId,
  ])
}

async function addComment(articleId, { author, content }) {
  const [article] = await pool.query(`SELECT id FROM articles WHERE id = ?`, [articleId])
  if (article.length === 0) {
    throw new Error("Artículo no encontrado")
  }
  const [result] = await pool.query(
    `INSERT INTO comments (article_id, author, content) VALUES (?, ?, ?)`,
    [articleId, author, content],
  )

  return {
    id: result.insertId,
    article_id: articleId,
    author,
    content,
    created_at: new Date(),
  }
}

async function getAllCategories() {
  const [categories] = await pool.query(`
    SELECT * FROM categories
    `)
  if (categories.length === 0) {
    return null
  }
  return categories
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
  getAllCategories,
}

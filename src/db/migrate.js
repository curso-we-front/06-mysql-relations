const pool = require("./connection");

async function migrate() {
  const conn = await pool.getConnection();

  try {
    // Tabla base: articles
    await conn.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        title      VARCHAR(255) NOT NULL,
        content    TEXT         NOT NULL,
        author     VARCHAR(100) NOT NULL,
        published  BOOLEAN      NOT NULL DEFAULT false,
        created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✓ Tabla articles");

    // -------------------------------------------------------
    // TODO — Tarea 1: crea la tabla categories
    //
    // Columnas: id, name VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL UNIQUE
    // -------------------------------------------------------

    await conn.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        name      VARCHAR(100) NOT NULL,
        slug    VARCHAR(100) NOT NULL UNIQUE
      )
    `);
    console.log("✓ Tabla categories");

    // -------------------------------------------------------
    // TODO — Tarea 1: crea la tabla article_categories (N:M)
    //
    // Columnas: article_id, category_id  → clave primaria compuesta
    // Claves foráneas a articles(id) y categories(id) con ON DELETE CASCADE
    // -------------------------------------------------------

    await conn.query(`
      CREATE TABLE IF NOT EXISTS article_categories (
        article_id  INT NOT NULL,
        category_id INT NOT NULL,
        PRIMARY KEY (article_id, category_id),
        FOREIGN KEY (article_id) REFERENCES articles (id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
        
      )
    `);
    console.log("✓ Tabla article_categories");

    // -------------------------------------------------------
    // TODO — Tarea 1: crea la tabla comments (1:N con articles)
    //
    // Columnas: id, article_id (FK → articles.id ON DELETE CASCADE),
    //           author VARCHAR(100) NOT NULL,
    //           content TEXT NOT NULL,
    //           created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    // -------------------------------------------------------

    await conn.query(`
      CREATE TABLE IF NOT EXISTS comments (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      article_id INT NOT NULL,
      author     VARCHAR(100) NOT NULL,
      content    TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
      )
    `);
    console.log("✓ Tabla comments");

    console.log("Migración completada");
  } finally {
    conn.release();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error("Error en migración:", err.message);
  process.exit(1);
});

const pool = require("./connection");

const articles = [
  {
    id: 1,
    title: "Introducción a Node.js",
    content:
      "Node.js es un entorno de ejecución de JavaScript del lado del servidor construido sobre el motor V8 de Chrome.",
    author: "Ana García",
    published: true,
  },
  {
    id: 2,
    title: "Express Framework Básico",
    content:
      "Express es el framework web más popular para Node.js. Simplifica la creación de servidores HTTP y APIs REST.",
    author: "Carlos López",
    published: true,
  },
  {
    id: 3,
    title: "Borrador: MongoDB Avanzado",
    content:
      "Este artículo aún está en borrador y no debería mostrarse en la API.",
    author: "Ana García",
    published: false,
  },
  {
    id: 4,
    title: "Diseño de APIs REST",
    content:
      "Una buena API REST sigue convenciones claras: uso correcto de verbos HTTP, status codes semánticos y URLs coherentes.",
    author: "María Torres",
    published: true,
  },
  {
    id: 5,
    title: "Autenticación con JWT",
    content:
      "JSON Web Tokens permiten implementar autenticación stateless en APIs REST de forma segura y escalable.",
    author: "Carlos López",
    published: false,
  },
];

const categories = [
  { id: 1, name: "Backend", slug: "backend" },
  { id: 2, name: "Frontend", slug: "frontend" },
  { id: 3, name: "Bases de datos", slug: "bases-de-datos" },
  { id: 4, name: "Seguridad", slug: "seguridad" },
];

// article_id → [category_ids]
const articleCategories = [
  [1, 1], // Node.js → Backend
  [2, 1], // Express → Backend
  [4, 1], // APIs REST → Backend
  [5, 1], // JWT → Backend
  [5, 4], // JWT → Seguridad
];

const comments = [
  {
    article_id: 1,
    author: "Pedro Sanz",
    content: "Muy buen artículo, me ayudó mucho a entender Node.",
  },
  {
    article_id: 1,
    author: "Laura Ruiz",
    content: "¿Hay algún ejemplo con TypeScript?",
  },
  {
    article_id: 2,
    author: "Pedro Sanz",
    content: "Express sigue siendo mi opción favorita para APIs rápidas.",
  },
  {
    article_id: 4,
    author: "Marta Gil",
    content: "Los status codes son muy importantes, gracias por aclararlo.",
  },
];

async function seed() {
  const conn = await pool.getConnection();

  try {
    // Limpiar en orden inverso a las FK
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");
    await conn.query("TRUNCATE TABLE comments");
    await conn.query("TRUNCATE TABLE article_categories");
    await conn.query("TRUNCATE TABLE categories");
    await conn.query("TRUNCATE TABLE articles");
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");

    // Insertar artículos
    for (const a of articles) {
      await conn.query(
        "INSERT INTO articles (id, title, content, author, published) VALUES (?, ?, ?, ?, ?)",
        [a.id, a.title, a.content, a.author, a.published],
      );
    }
    console.log(`✓ ${articles.length} artículos insertados`);

    // Insertar categorías
    for (const c of categories) {
      await conn.query(
        "INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)",
        [c.id, c.name, c.slug],
      );
    }
    console.log(`✓ ${categories.length} categorías insertadas`);

    // Asociar artículos ↔ categorías
    for (const [articleId, categoryId] of articleCategories) {
      await conn.query(
        "INSERT INTO article_categories (article_id, category_id) VALUES (?, ?)",
        [articleId, categoryId],
      );
    }
    console.log(
      `✓ ${articleCategories.length} relaciones article_categories insertadas`,
    );

    // Insertar comentarios
    for (const c of comments) {
      await conn.query(
        "INSERT INTO comments (article_id, author, content) VALUES (?, ?, ?)",
        [c.article_id, c.author, c.content],
      );
    }
    console.log(`✓ ${comments.length} comentarios insertados`);

    console.log("Seed completado");
  } finally {
    conn.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Error en seed:", err.message);
  process.exit(1);
});

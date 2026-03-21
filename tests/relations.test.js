/**
 * Tests — Tarea 1 & 2 & 3 (categorías y JOIN)
 *
 * Prerequisito: haber ejecutado `npm run migrate` y `npm run seed`.
 */
const request = require('supertest');
const app     = require('../src/app');
const pool    = require('../src/db/connection');
const queries = require('../src/db/queries');

afterAll(async () => {
  await pool.end();
});

// ─── findAllWithCategories ────────────────────────────────────────────────────

describe('queries.findAllWithCategories()', () => {
  test('devuelve un array', async () => {
    const articles = await queries.findAllWithCategories();
    expect(Array.isArray(articles)).toBe(true);
  });

  test('cada artículo tiene la propiedad categories como array', async () => {
    const articles = await queries.findAllWithCategories();
    expect(articles.length).toBeGreaterThan(0);
    for (const a of articles) {
      expect(Array.isArray(a.categories)).toBe(true);
    }
  });

  test('no devuelve filas duplicadas (agrupa correctamente)', async () => {
    const articles = await queries.findAllWithCategories();
    const ids = articles.map((a) => a.id);
    const uniqueIds = [...new Set(ids)];
    expect(ids).toHaveLength(uniqueIds.length);
  });

  test('un artículo con varias categorías las muestra todas en el array', async () => {
    // El artículo 5 ("Autenticación con JWT") tiene 2 categorías según el seed
    const articles = await queries.findAllWithCategories();
    const jwt = articles.find((a) => a.id === 5);
    expect(jwt).toBeDefined();
    expect(jwt.categories.length).toBeGreaterThanOrEqual(2);
  });
});

// ─── addCategory ─────────────────────────────────────────────────────────────

describe('queries.addCategory()', () => {
  afterEach(async () => {
    // Limpieza: elimina la asociación de prueba si existe
    await pool.query(
      'DELETE FROM article_categories WHERE article_id = 3 AND category_id = 3'
    );
  });

  test('asocia una categoría a un artículo sin error', async () => {
    await expect(queries.addCategory(3, 3)).resolves.not.toThrow();
  });

  test('la asociación queda guardada en la base de datos', async () => {
    await queries.addCategory(3, 3);
    const [rows] = await pool.query(
      'SELECT * FROM article_categories WHERE article_id = 3 AND category_id = 3'
    );
    expect(rows).toHaveLength(1);
  });
});

// ─── GET /categories ──────────────────────────────────────────────────────────

describe('GET /categories', () => {
  test('responde con status 200', async () => {
    const res = await request(app).get('/categories');
    expect(res.status).toBe(200);
  });

  test('devuelve un array de categorías', async () => {
    const res = await request(app).get('/categories');
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('cada categoría tiene id, name y slug', async () => {
    const res = await request(app).get('/categories');
    for (const cat of res.body) {
      expect(cat).toHaveProperty('id');
      expect(cat).toHaveProperty('name');
      expect(cat).toHaveProperty('slug');
    }
  });
});

// ─── POST /articles/:id/categories ───────────────────────────────────────────

describe('POST /articles/:id/categories', () => {
  afterEach(async () => {
    await pool.query(
      'DELETE FROM article_categories WHERE article_id = 2 AND category_id = 3'
    );
  });

  test('responde con status 200 o 201 al asociar categoría', async () => {
    const res = await request(app)
      .post('/articles/2/categories')
      .send({ categoryId: 3 });
    expect([200, 201]).toContain(res.status);
  });

  test('devuelve 404 si el artículo no existe', async () => {
    const res = await request(app)
      .post('/articles/9999/categories')
      .send({ categoryId: 1 });
    expect(res.status).toBe(404);
  });
});

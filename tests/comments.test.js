/**
 * Tests — Tarea 2 & 3 (comentarios)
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

// ─── findArticleWithComments ──────────────────────────────────────────────────

describe('queries.findArticleWithComments(id)', () => {
  test('devuelve el artículo con su array de comments', async () => {
    const article = await queries.findArticleWithComments(1);
    expect(article).not.toBeNull();
    expect(article).toHaveProperty('id', 1);
    expect(Array.isArray(article.comments)).toBe(true);
  });

  test('el artículo 1 tiene al menos 2 comentarios (según el seed)', async () => {
    const article = await queries.findArticleWithComments(1);
    expect(article.comments.length).toBeGreaterThanOrEqual(2);
  });

  test('devuelve null si el artículo no existe', async () => {
    const article = await queries.findArticleWithComments(9999);
    expect(article).toBeNull();
  });
});

// ─── addComment ───────────────────────────────────────────────────────────────

describe('queries.addComment()', () => {
  let insertedId;

  afterEach(async () => {
    if (insertedId) {
      await pool.query('DELETE FROM comments WHERE id = ?', [insertedId]);
      insertedId = null;
    }
  });

  test('crea el comentario y lo devuelve', async () => {
    const comment = await queries.addComment(1, {
      author: 'Test User',
      content: 'Comentario de prueba',
    });
    insertedId = comment.id;
    expect(comment).toHaveProperty('id');
    expect(comment.author).toBe('Test User');
    expect(comment.article_id).toBe(1);
  });

  test('lanza error si el artículo no existe', async () => {
    await expect(
      queries.addComment(9999, { author: 'x', content: 'y' })
    ).rejects.toThrow();
  });
});

// ─── GET /articles/:id/comments ──────────────────────────────────────────────

describe('GET /articles/:id/comments', () => {
  test('devuelve 200 con array de comentarios', async () => {
    const res = await request(app).get('/articles/1/comments');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('devuelve 404 si el artículo no existe', async () => {
    const res = await request(app).get('/articles/9999/comments');
    expect(res.status).toBe(404);
  });
});

// ─── POST /articles/:id/comments ─────────────────────────────────────────────

describe('POST /articles/:id/comments', () => {
  afterEach(async () => {
    await pool.query(
      "DELETE FROM comments WHERE author = 'Test Jest' AND article_id = 1"
    );
  });

  test('crea un comentario y devuelve 201', async () => {
    const res = await request(app)
      .post('/articles/1/comments')
      .send({ author: 'Test Jest', content: 'Contenido de prueba' });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.author).toBe('Test Jest');
  });

  test('devuelve 400 si falta author', async () => {
    const res = await request(app)
      .post('/articles/1/comments')
      .send({ content: 'Falta author' });
    expect(res.status).toBe(400);
  });

  test('devuelve 400 si falta content', async () => {
    const res = await request(app)
      .post('/articles/1/comments')
      .send({ author: 'Alguien' });
    expect(res.status).toBe(400);
  });

  test('devuelve 404 si el artículo no existe', async () => {
    const res = await request(app)
      .post('/articles/9999/comments')
      .send({ author: 'Test Jest', content: 'Contenido' });
    expect(res.status).toBe(404);
  });
});

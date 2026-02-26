# 06 — Relaciones en MySQL: JOINs y claves foráneas

## Objetivo

Modelar y consultar relaciones entre tablas: un blog con artículos, categorías (N:M) y comentarios (1:N).

## Contexto

Ampliamos el modelo del blog. Cada artículo puede pertenecer a varias categorías, y cada artículo puede tener varios comentarios.

## Modelo de datos

```
articles       categories        article_categories   comments
-----------    -------------     ------------------   -----------------
id             id                article_id           id
title          name              category_id          article_id (FK)
content        slug                                   author
author                                                content
published                                             created_at
created_at
```

## Tareas

### Tarea 1 — Migración extendida (`src/db/migrate.js`)
Añade las tablas `categories`, `article_categories` y `comments` con sus claves foráneas y `ON DELETE CASCADE`.

### Tarea 2 — Queries con JOINs (`src/db/queries.js`)
Implementa:
- `findAllWithCategories()` → artículos con su array de categorías usando JOIN
- `findArticleWithComments(id)` → artículo con sus comentarios
- `addCategory(articleId, categoryId)` → asocia artículo y categoría
- `addComment(articleId, { author, content })` → crea comentario

### Tarea 3 — Endpoints nuevos
- `GET /articles/:id/comments` → comentarios del artículo
- `POST /articles/:id/comments` → crea comentario (valida `author` y `content`)
- `GET /categories` → lista de categorías
- `POST /articles/:id/categories` → asocia una categoría al artículo

## Estructura esperada

```
06-mysql-relations/
├── src/
│   ├── controllers/
│   │   ├── articles.js
│   │   └── comments.js     ← nuevo
│   ├── db/
│   │   ├── connection.js
│   │   ├── migrate.js
│   │   ├── seed.js
│   │   └── queries.js
│   ├── routes/
│   │   ├── articles.js
│   │   └── categories.js   ← nuevo
│   └── app.js
├── tests/
│   ├── relations.test.js
│   └── comments.test.js
└── package.json
```

## Cómo empezar

```bash
npm install
npm run migrate
npm run seed
npm test
```

## Criterios de evaluación

- [ ] Las claves foráneas tienen `ON DELETE CASCADE`
- [ ] `findAllWithCategories` agrupa categorías por artículo (no duplica filas)
- [ ] Crear un comentario con `article_id` inexistente devuelve 404
- [ ] Los endpoints nuevos respetan las convenciones REST
- [ ] Los tests pasan

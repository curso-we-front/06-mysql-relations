const { Router } = require('express');
const articlesCtrl = require('../controllers/articles');
const commentsCtrl = require('../controllers/comments');

const router = Router();

// Rutas existentes
router.get('/',     articlesCtrl.index);
router.get('/:id',  articlesCtrl.show);
router.post('/',    articlesCtrl.store);
router.put('/:id',  articlesCtrl.update);
router.delete('/:id', articlesCtrl.destroy);

// ─── TODO — Tarea 3: añade las rutas de comentarios y categorías ──────────────
//
// GET  /articles/:id/comments        → commentsCtrl.index
// POST /articles/:id/comments        → commentsCtrl.store
// POST /articles/:id/categories      → (importa el controlador de categorías)

module.exports = router;

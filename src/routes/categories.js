const { Router } = require("express");
const categoriesCtrl = require("../controllers/categories");

const router = Router();

// ─── TODO — Tarea 3: implementa las rutas de categorías ──────────────────────
//
// GET /categories  → devuelve la lista de categorías
//
// Pista: necesitarás un controlador (puedes crearlo en src/controllers/)
//        y una query que haga SELECT * FROM categories

router.get("/categories", categoriesCtrl.categories);

module.exports = router;

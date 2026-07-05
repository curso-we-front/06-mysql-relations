const { Router } = require("express")
const articlesCtrl = require("../controllers/articles")
const commentsCtrl = require("../controllers/comments")
const categoriesCtrl = require("../controllers/categories")

const router = Router()

router.get("/", articlesCtrl.index)
router.get("/:id", articlesCtrl.show)
router.post("/", articlesCtrl.store)
router.put("/:id", articlesCtrl.update)
router.delete("/:id", articlesCtrl.destroy)
router.get("/:id/comments", commentsCtrl.index)
router.post("/:id/comments", commentsCtrl.store)
router.post("/:id/categories", categoriesCtrl.store)

module.exports = router

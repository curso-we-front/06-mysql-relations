const { Router } = require("express")
const categoriesRouter = require("../controllers/categories")

const router = Router()

router.get("/", categoriesRouter.index)

module.exports = router

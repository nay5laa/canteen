const router = require("express").Router();
const menu = require("../controllers/menu.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const upload = require("../middlewares/upload.middleware");

router.get("/all", auth, menu.getAllMenu);

router.post("/", auth, role("SELLER"), upload.single("foto"), menu.createMenu);
router.get("/", auth, role("SELLER"), menu.getMyMenu);
router.put("/:id", auth, role("SELLER"), upload.single("foto"), menu.updateMenu);
router.delete("/:id", auth, role("SELLER"), menu.deleteMenu);

module.exports = router;

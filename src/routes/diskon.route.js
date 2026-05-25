const router = require("express").Router();
const diskon = require("../controllers/diskon.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const upload = require("../middlewares/upload.middleware");

router.post("/", auth, role("SELLER"), upload.none(), diskon.createDiskon);
router.get("/", auth, role("SELLER"), diskon.getAllDiskon);
router.put("/:id", auth, role("SELLER"), upload.none(), diskon.updateDiskon);
router.delete("/:id", auth, role("SELLER"), diskon.deleteDiskon);
router.post("/attach", auth, role("SELLER"), upload.none(), diskon.attachDiskonToMenu);

module.exports = router;
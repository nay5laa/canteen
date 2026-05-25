const router = require("express").Router();
const auth = require("../controllers/auth.controller");
const upload = require("../middlewares/upload.middleware");

router.post("/register/siswa", upload.single("foto"), auth.registerSiswa);
router.post("/register/stan", upload.none(), auth.registerStan);
router.post("/login", upload.none(), auth.login);

module.exports = router;
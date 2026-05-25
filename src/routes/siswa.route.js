const router = require("express").Router();
const siswa = require("../controllers/siswa.controller");
const auth = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");
const role = require("../middlewares/role.middleware");

router.get("/profile", auth, role("STUDENT"), siswa.getProfile);
router.put("/profile", auth, role("STUDENT"), upload.single("foto"), siswa.updateProfile)
router.delete("/profile", auth, role("STUDENT"), siswa.deleteProfile);

module.exports = router;
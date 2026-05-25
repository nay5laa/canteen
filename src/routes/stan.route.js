const router = require("express").Router();
const stan = require("../controllers/stan.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const upload = require("../middlewares/upload.middleware");

router.get("/profile", auth, role("SELLER"), stan.getProfile);
router.put("/profile", auth, role("SELLER"), upload.none(), stan.updateProfile);
router.delete("/profile", auth, role("SELLER"), stan.deleteProfile);
router.get("/pelanggan", auth, role("SELLER"), stan.getPelangganStan);

module.exports = router;
const router = require("express").Router();
const transaksi = require("../controllers/transaksi.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const upload = require("../middlewares/upload.middleware");

router.post("/", auth, upload.none(), transaksi.createTransaksi);
router.get("/siswa", auth, transaksi.getTransaksiSiswa);
router.get("/siswa/bulan", auth, role("STUDENT"), transaksi.getHistoriTransaksiBulanan);
router.get("/:id/nota", auth, transaksi.getNota);

router.get("/stan", auth, role("SELLER"), transaksi.getTransaksiByStan);
router.put("/:id/status", auth, role("SELLER"), upload.none(), transaksi.updateStatusTransaksi);
router.get("/stan/bulan", auth, role("SELLER"), transaksi.getHistoriTransaksiBulanan);
router.get("/rekap/bulan", auth, role("SELLER"), transaksi.getRekapPemasukanBulanan);

module.exports = router;
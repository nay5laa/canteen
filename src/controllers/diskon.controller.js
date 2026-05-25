const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.createDiskon = async (req, res) => {
  try {
    const { nama_diskon, persentase_diskon, tanggal_awal, tanggal_akhir } = req.body;

    const diskon = await prisma.diskon.create({
      data: {
        nama_diskon,
        persentase_diskon: Number(persentase_diskon),
        tanggal_awal: new Date(tanggal_awal),
        tanggal_akhir: new Date(tanggal_akhir),
      },
    });

    res.json({ message: "Diskon berhasil dibuat", diskon });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllDiskon = async (req, res) => {
  const diskon = await prisma.diskon.findMany({
    orderBy: { tanggal_awal: "desc" },
  });
  res.json(diskon);
};

exports.updateDiskon = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await prisma.diskon.update({
      where: { id: Number(id) },
      data: {
        ...req.body,
        persentase_diskon: req.body.persentase_diskon
          ? Number(req.body.persentase_diskon)
          : undefined,
        tanggal_awal: req.body.tanggal_awal
          ? new Date(req.body.tanggal_awal)
          : undefined,
        tanggal_akhir: req.body.tanggal_akhir
          ? new Date(req.body.tanggal_akhir)
          : undefined,
      },
    });

    res.json({ message: "Diskon berhasil diupdate", updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteDiskon = async (req, res) => {
  try {
    const { id } = req.params;

    // 1️⃣ hapus relasi menu_diskon dulu
    await prisma.menuDiskon.deleteMany({
      where: {
        id_diskon: Number(id)
      }
    });

    // 2️⃣ baru hapus diskon
    await prisma.diskon.delete({
      where: {
        id: Number(id)
      }
    });

    res.json({
      message: "Diskon berhasil dihapus"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.attachDiskonToMenu = async (req, res) => {
  try {
    const { id_menu, id_diskon } = req.body;

    const result = await prisma.menuDiskon.create({
      data: {
        id_menu: Number(id_menu),
        id_diskon: Number(id_diskon),
      },
    });

    res.json({ message: "Diskon berhasil dipasang ke menu", result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const prisma = require("../prisma");

exports.createMenu = async (req, res) => {
  try {
    const { nama_makanan, harga, jenis, deskripsi } = req.body;
    const foto = req.file ? req.file.filename : null;
    const userId = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
    });

    const menu = await prisma.menu.create({
      data: {
        nama_makanan,
        harga: parseFloat(harga),
        jenis,
        deskripsi,
        foto,
        id_stan: stan.id,
      },
    });

    res.json({ message: "Menu berhasil ditambahkan", menu });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyMenu = async (req, res) => {
  try {
    const userId = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
      include: { menu: true },
    });

    if (!stan) {
      return res.status(403).json({ message: "Stan tidak ditemukan" });
    }

    res.json(stan.menu);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateMenu = async (req, res) => {
  try {
    const menuId = parseInt(req.params.id);
    if (isNaN(menuId)) {
      return res.status(400).json({
        ok: false,
        error: "ID menu tidak valid",
      });
    }

    const userId = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
    });

    if (!stan) {
      return res.status(403).json({
        ok: false,
        error: "Stan tidak ditemukan",
      });
    }

    const menu = await prisma.menu.findFirst({
      where: {
        id: menuId,
        id_stan: stan.id,
      },
    });

    if (!menu) {
      return res.status(403).json({
        ok: false,
        error: "Menu bukan milik stan kamu",
      });
    }

    const { nama_makanan, harga, jenis, deskripsi } = req.body;
    const foto = req.file ? req.file.filename : menu.foto;

    const updated = await prisma.menu.update({
      where: { id: menuId },
      data: {
        nama_makanan,
        harga: Number(harga),
        jenis,
        deskripsi,
        foto,
      },
    });

    res.json({
      ok: true,
      message: "Menu berhasil diupdate",
      data: updated,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message,
    });
  }
};

exports.deleteMenu = async (req, res) => {
  try {
    const menuId = parseInt(req.params.id);
    const userId = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
    });

    if (!stan) {
      return res.status(403).json({
        ok: false,
        error: "Stan tidak ditemukan",
      });
    }

    const menu = await prisma.menu.findFirst({
      where: {
        id: menuId,
        id_stan: stan.id,
      },
    });

    if (!menu) {
      return res.status(403).json({
        ok: false,
        error: "Menu bukan milik stan kamu",
      });
    }

    await prisma.menu.delete({
      where: { id: menuId },
    });

    res.json({
      ok: true,
      message: "Menu berhasil dihapus",
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message,
    });
  }
};

exports.getAllMenu = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

    const menus = await prisma.menu.findMany({
      include: {
        stan: {
          select: { nama_stan: true },
        },
        menu_diskon: {
          include: {
            diskon: true,
          },
        },
      },
    });

    const result = menus.map((menu) => {
      let harga_diskon = null;

      for (const md of menu.menu_diskon) {
        const start = md.diskon.tanggal_awal.toISOString().slice(0, 10);
        const end = md.diskon.tanggal_akhir.toISOString().slice(0, 10);

        if (today >= start && today <= end) {
          harga_diskon =
            menu.harga - (menu.harga * md.diskon.persentase_diskon) / 100;
          break;
        }
      }

      return {
        id: menu.id,
        nama_makanan: menu.nama_makanan,
        harga_asli: menu.harga,
        harga_diskon,
        jenis: menu.jenis,
        foto: menu.foto,
        deskripsi: menu.deskripsi,
        stan: menu.stan,
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
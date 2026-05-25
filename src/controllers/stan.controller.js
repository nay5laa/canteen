const prisma = require("../prisma");

exports.getProfile = async (req, res) => {
  try {
    const id_user = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: {
        id_user: id_user
      },
      include: {
        user: true,
        menu: true,
        transaksi: true
      }
    });

    if (!stan) {
      return res.status(404).json({
        ok: false,
        error: "Profil stan tidak ditemukan"
      });
    }

    res.json({
      ok: true,
      data: stan
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const id_user = req.user.id;
    const { nama_stan, nama_pemilik, telp } = req.body;

    const stan = await prisma.stan.update({
      where: {
        id_user: id_user
      },
      data: {
        nama_stan,
        nama_pemilik,
        telp
      }
    });

    res.json({
      ok: true,
      data: stan
    });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error.message
    });
  }
};

exports.deleteProfile = async (req, res) => {
  try {
    const id_user = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: { id_user }
    });

    if (!stan) {
      return res.status(404).json({
        ok: false,
        error: "Profil stan tidak ditemukan"
      });
    }

    // 1. hapus detail transaksi
    await prisma.detailTransaksi.deleteMany({
      where: {
        transaksi: {
          id_stan: stan.id
        }
      }
    });

    // 2. hapus transaksi
    await prisma.transaksi.deleteMany({
      where: {
        id_stan: stan.id
      }
    });

    // 3. hapus menu diskon
    await prisma.menuDiskon.deleteMany({
      where: {
        menu: {
          id_stan: stan.id
        }
      }
    });

    // 4. hapus menu
    await prisma.menu.deleteMany({
      where: {
        id_stan: stan.id
      }
    });

    // 5. hapus stan
    await prisma.stan.delete({
      where: { id_user }
    });

    // 6. hapus user
    await prisma.user.delete({
      where: { id: id_user }
    });

    res.json({
      ok: true,
      message: "Akun stan berhasil dihapus"
    });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error.message
    });
  }
};

exports.getPelangganStan = async (req, res) => {
  try {
    const userId = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
    });

    if (!stan) {
      return res.status(403).json({
        message: "Bukan akun admin stan",
      });
    }

    const transaksi = await prisma.transaksi.findMany({
      where: {
        id_stan: stan.id,
      },
      include: {
        siswa: {
          select: {
            id: true,
            nama_siswa: true,
            kelas: true,
          },
        },
      },
    });

    const pelangganMap = {};
    transaksi.forEach((t) => {
      if (t.siswa) {
        pelangganMap[t.siswa.id] = t.siswa;
      }
    });

    const pelanggan = Object.values(pelangganMap);

    res.json({
      total_pelanggan: pelanggan.length,
      pelanggan,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
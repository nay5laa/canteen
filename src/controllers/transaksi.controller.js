const prisma = require("../prisma");

exports.createTransaksi = async (req, res) => {
  try {
    const userId = req.user.id;
    let { id_stan, items } = req.body;

    const siswa = await prisma.siswa.findUnique({
      where: { id_user: userId }
    });

    if (!siswa) {
      return res.status(403).json({ message: "Bukan akun siswa" });
    }

    if (typeof items === "string") {
      items = JSON.parse(items);
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Items harus array" });
    }

    const stan = await prisma.stan.findUnique({
      where: { id: Number(id_stan) }
    });

    if (!stan) {
      return res.status(400).json({ message: "Stan tidak ditemukan" });
    }

    const transaksi = await prisma.transaksi.create({
      data: {
        id_stan: stan.id,
        id_siswa: siswa.id,
        status: "PENDING"
      }
    });

    let total = 0;
    const now = new Date();

    for (const item of items) {
      const menu = await prisma.menu.findUnique({
        where: { id: Number(item.id_menu) }
      });

      if (!menu) continue;

      let hargaAkhir = menu.harga;

      const diskonRelasi = await prisma.menuDiskon.findFirst({
        where: {
          id_menu: menu.id,
          diskon: {
            tanggal_awal: { lte: now },
            tanggal_akhir: { gte: now }
          }
        },
        include: {
          diskon: true
        }
      });

      if (diskonRelasi) {
        hargaAkhir =
          menu.harga -
          (menu.harga * diskonRelasi.diskon.persentase_diskon) / 100;
      }

      total += hargaAkhir * Number(item.qty);

      await prisma.detailTransaksi.create({
        data: {
          id_transaksi: transaksi.id,
          id_menu: menu.id,
          qty: Number(item.qty),
          harga_beli: hargaAkhir
        }
      });
    }

    res.status(201).json({
      message: "Transaksi berhasil dibuat",
      transaksi_id: transaksi.id,
      total
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getTransaksiByStan = async (req, res) => {
  try {
    const userId = req.user.id;

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
    });

    if (!stan) {
      return res.status(403).json({ message: "Bukan akun stan" });
    }

    const transaksi = await prisma.transaksi.findMany({
      where: { id_stan: stan.id },
      include: {
        siswa: {
          select: { nama_siswa: true },
        },
        detail_transaksi: {
          include: {
            menu: {
              select: { nama_makanan: true },
            },
          },
        },
      },
      orderBy: { tanggal: "desc" },
    });

    res.json(transaksi);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStatusTransaksi = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
    });

    if (!stan) {
      return res.status(403).json({
        message: "Bukan akun admin stan",
      });
    }

    const transaksi = await prisma.transaksi.findUnique({
      where: { id: Number(id) },
    });

    if (!transaksi || transaksi.id_stan !== stan.id) {
      return res.status(403).json({
        message: "Transaksi bukan milik stan ini",
      });
    }

    const updated = await prisma.transaksi.update({
      where: { id: transaksi.id },
      data: { status },
    });

    res.json({
      message: "Status pesanan berhasil diupdate",
      transaksi: updated,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getTransaksiSiswa = async (req, res) => {
  try {
    const userId = req.user.id;

    const siswa = await prisma.siswa.findUnique({
      where: { id_user: userId },
    });

    if (!siswa) {
      return res.status(403).json({ message: "Bukan akun siswa" });
    }

    const transaksi = await prisma.transaksi.findMany({
      where: {
        id_siswa: siswa.id,
      },
      include: {
        stan: {
          select: {
            nama_stan: true,
          },
        },
        detail_transaksi: {
          include: {
            menu: {
              select: {
                nama_makanan: true,
              },
            },
          },
        },
      },
      orderBy: {
        tanggal: "desc",
      },
    });

    res.json(transaksi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getHistoriTransaksiBulanan = async (req, res) => {
  try {
    const { bulan, tahun } = req.query;
    const user = req.user;

    if (!bulan || !tahun) {
      return res.status(400).json({
        message: "bulan dan tahun wajib diisi",
      });
    }

    const start = new Date(`${tahun}-${bulan}-01`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    let where = {
      tanggal: {
        gte: start,
        lt: end,
      },
    };

    if (user.role === "STUDENT") {
      const siswa = await prisma.siswa.findUnique({
        where: { id_user: user.id },
      });

      if (!siswa) {
        return res.status(403).json({ message: "Bukan akun siswa" });
      }

      where.id_siswa = siswa.id;
    }

    if (user.role === "SELLER") {
      const stan = await prisma.stan.findUnique({
        where: { id_user: user.id },
      });

      if (!stan) {
        return res.status(403).json({ message: "Bukan akun stan" });
      }

      where.id_stan = stan.id;
    }

    const transaksi = await prisma.transaksi.findMany({
      where,
      include: {
        stan: {
          select: { nama_stan: true },
        },
        detail_transaksi: {
          include: {
            menu: {
              select: { nama_makanan: true },
            },
          },
        },
      },
      orderBy: {
        tanggal: "desc",
      },
    });

    res.json({
      bulan,
      tahun,
      total_transaksi: transaksi.length,
      transaksi,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getNota = async (req, res) => {
  try {
    const userId = req.user.id;
    const transaksiId = Number(req.params.id);

    const siswa = await prisma.siswa.findUnique({
      where: { id_user: userId },
    });

    if (!siswa) {
      return res.status(403).json({ message: "Bukan akun siswa" });
    }

    const transaksi = await prisma.transaksi.findUnique({
      where: { id: transaksiId },
      include: {
        siswa: {
          select: { nama_siswa: true },
        },
        stan: {
          select: { nama_stan: true },
        },
        detail_transaksi: {
          include: {
            menu: {
              select: { nama_makanan: true },
            },
          },
        },
      },
    });

    if (!transaksi || transaksi.id_siswa !== siswa.id) {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    let total = 0;

    const items = transaksi.detail_transaksi.map((d) => {
      const subtotal = d.qty * d.harga_beli;
      total += subtotal;

      return {
        menu: d.menu.nama_makanan,
        qty: d.qty,
        harga: d.harga_beli,
        subtotal,
      };
    });

    res.json({
      nota: {
        id_transaksi: transaksi.id,
        tanggal: transaksi.tanggal,
        siswa: transaksi.siswa.nama_siswa,
        stan: transaksi.stan.nama_stan,
        status: transaksi.status,
        items,
        total,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getRekapPemasukanBulanan = async (req, res) => {
  try {
    const userId = req.user.id;
    const { bulan, tahun } = req.query;

    if (!bulan || !tahun) {
      return res.status(400).json({
        message: "Parameter bulan dan tahun wajib diisi",
      });
    }

    const stan = await prisma.stan.findUnique({
      where: { id_user: userId },
    });

    if (!stan) {
      return res.status(403).json({
        message: "Bukan akun admin stan",
      });
    }

    const start = new Date(`${tahun}-${bulan}-01`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const transaksi = await prisma.transaksi.findMany({
      where: {
        id_stan: stan.id,
        status: "COMPLETED",
        tanggal: {
          gte: start,
          lt: end,
        },
      },
      include: {
        detail_transaksi: true,
      },
    });

    let total_pemasukan = 0;
    let total_item_terjual = 0;

    transaksi.forEach((trx) => {
      trx.detail_transaksi.forEach((item) => {
        total_pemasukan += item.qty * item.harga_beli;
        total_item_terjual += item.qty;
      });
    });

    res.json({
      bulan,
      tahun,
      total_transaksi: transaksi.length,
      total_item_terjual,
      total_pemasukan,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
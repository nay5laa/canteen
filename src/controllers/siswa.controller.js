const prisma = require("../prisma");

exports.getProfile = async (req, res) => {
  try {
    const id_user = req.user.id;

    const siswa = await prisma.siswa.findUnique({
      where: {
        id_user: id_user,
      },
      include: {
        user: true,
      },
    });

    if (!siswa) {
      return res.status(404).json({
        ok: false,
        error: "Profil siswa tidak ditemukan",
      });
    }

    res.json({
      ok: true,
      data: siswa,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const id_user = req.user.id;
    const { nama_siswa, alamat, telp } = req.body;

    const dataUpdate = {
      nama_siswa,
      alamat,
      telp,
    };

    if (req.file) {
      dataUpdate.foto = req.file.filename;
    }

    const siswa = await prisma.siswa.update({
      where: {
        id_user: id_user,
      },
      data: dataUpdate,
    });

    res.json({
      ok: true,
      data: siswa,
    });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error.message,
    });
  }
};

exports.deleteProfile = async (req, res) => {
  try {
    const id_user = req.user.id;

    const siswa = await prisma.siswa.findUnique({
      where: { id_user }
    });

    if (!siswa) {
      return res.status(404).json({
        ok: false,
        error: "Profil siswa tidak ditemukan"
      });
    }

    // 1. hapus detail transaksi
    await prisma.detailTransaksi.deleteMany({
      where: {
        transaksi: {
          id_siswa: siswa.id
        }
      }
    });

    // 2. hapus transaksi siswa
    await prisma.transaksi.deleteMany({
      where: {
        id_siswa: siswa.id
      }
    });

    // 3. hapus siswa
    await prisma.siswa.delete({
      where: { id_user }
    });

    // 4. hapus user
    await prisma.user.delete({
      where: { id: id_user }
    });

    res.json({
      ok: true,
      message: "Akun siswa berhasil dihapus"
    });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error.message
    });
  }
};
const prisma = require("../prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.registerSiswa = async (req, res) => {
  try {
    const { username, password, nama_siswa, alamat, telp } = req.body;
    const foto = req.file ? req.file.filename : null;

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashed,
        role: "STUDENT",
        siswa: {
          create: {
            nama_siswa,
            alamat,
            telp,
            foto,
          },
        },
      },
    });

    res.json({ message: "Register siswa berhasil", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.registerStan = async (req, res) => {
  try {
    const { username, password, nama_stan, nama_pemilik, telp } = req.body;

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashed,
        role: "SELLER",
        stan: {
          create: {
            nama_stan,
            nama_pemilik,
            telp,
          },
        },
      },
    });

    res.json({ message: "Register stan berhasil", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return res.status(401).json({ message: "User tidak ditemukan" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Password salah" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({ message: "Login berhasil", token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
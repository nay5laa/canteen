const express = require("express");
const cors = require("cors");

const authRoute = require("./routes/auth.route");
const menuRoute = require("./routes/menu.route");
const transaksiRoute = require("./routes/transaksi.route");
const siswaRoute = require("./routes/siswa.route");
const stanRoute = require("./routes/stan.route");
const diskonRoute = require("./routes/diskon.route");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoute);
app.use("/api/menu", menuRoute);
app.use("/api/transaksi", transaksiRoute);
app.use("/api/siswa", siswaRoute);
app.use("/api/stan", stanRoute);
app.use("/api/diskon", diskonRoute);

module.exports = app;
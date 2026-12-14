const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const verifyToken = require("../middleware/verifyToken");
const router = express.Router();

router.post("/login", async function (req, res) {
  const { login_name, password } = req.body;
  const user = await User.findOne({ login_name: login_name });

  if (!user || user.password !== password) {
    return res.status(400).send("Sai ten dang nhap hoac mat khau");
  }

  const loginUser = {
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
  };
  const token = jwt.sign({ user: loginUser }, process.env.JWT_SECRET, { expiresIn: "1d" });

  res.json({ user: loginUser, token: token });
});

router.post("/logout", verifyToken, function (req, res) {
  res.send({ message: "Dang xuat thanh cong" });
});

router.get("/me", verifyToken, async function (req, res) {
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(401).send("Tai khoan khong ton tai");
  }

  res.send({
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
  });
});

module.exports = router;

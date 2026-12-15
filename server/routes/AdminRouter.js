const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const { JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

// POST /admin/login
router.post("/login", async (req, res) => {
  const { login_name, password } = req.body;

  if (!login_name || !password) {
    return res.status(400).send("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
  }

  try {
    const user = await User.findOne({ login_name });
    if (!user || user.password !== password) {
      return res.status(400).send("Tên đăng nhập hoặc mật khẩu không chính xác.");
    }

    const token = jwt.sign(
      { _id: user._id, login_name: user.login_name, first_name: user.first_name },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Chỉ trả về các trường cần thiết (không trả về password)
    return res.status(200).json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      token,
    });
  } catch (err) {
    return res.status(500).send("Lỗi máy chủ khi đăng nhập.");
  }
});

// POST /admin/logout
router.post("/logout", (req, res) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(400).send("Người dùng chưa đăng nhập.");
  }
  return res.status(200).json({ message: "Đăng xuất thành công." });
});

module.exports = router;
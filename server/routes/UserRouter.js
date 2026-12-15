const express = require("express");
const User = require("../db/userModel");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// POST /api/user (hoặc /user) - Đăng ký tài khoản mới
router.post("/", async (req, res) => {
  const {
    login_name,
    password,
    first_name,
    last_name,
    location,
    description,
    occupation,
  } = req.body;

  if (!login_name || !login_name.trim()) {
    return res.status(400).send("Tên đăng nhập (login_name) không được để trống.");
  }
  if (!password || !password.trim()) {
    return res.status(400).send("Mật khẩu không được để trống.");
  }
  if (!first_name || !first_name.trim() || !last_name || !last_name.trim()) {
    return res.status(400).send("Họ và tên không được để trống.");
  }

  try {
    const existing = await User.findOne({ login_name: login_name.trim() });
    if (existing) {
      return res.status(400).send("Tên đăng nhập đã tồn tại, vui lòng chọn tên khác.");
    }

    const newUser = await User.create({
      login_name: login_name.trim(),
      password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    });

    return res.status(200).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
    });
  } catch (err) {
    return res.status(400).send("Không thể tạo tài khoản: " + err.message);
  }
});

// GET /api/user/list - Cần đăng nhập
router.get("/list", authMiddleware, async (req, res) => {
  try {
    const users = await User.find({}, "_id first_name last_name");
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/user/:id - Cần đăng nhập
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(
      req.params.id,
      "_id first_name last_name location description occupation"
    );
    if (!user) return res.status(400).send("Không tìm thấy người dùng.");
    res.status(200).json(user);
  } catch (err) {
    res.status(400).send("ID người dùng không hợp lệ.");
  }
});

module.exports = router;
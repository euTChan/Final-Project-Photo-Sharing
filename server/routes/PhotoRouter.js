const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// Cấu hình Multer lưu file vào server/images/ với tên duy nhất
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../images");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `U${Date.now()}_${Math.round(Math.random() * 1e6)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// Áp dụng xác thực cho toàn bộ route ảnh và bình luận
router.use(authMiddleware);

// GET /photosOfUser/:id
router.get("/photosOfUser/:id", async (req, res) => {
  try {
    const photos = await Photo.find({ user_id: req.params.id }).lean();
    const result = await Promise.all(
      photos.map(async (photo) => {
        const comments = await Promise.all(
          (photo.comments || []).map(async (c) => {
            const user = await User.findById(c.user_id, "_id first_name last_name");
            return {
              _id: c._id,
              comment: c.comment,
              date_time: c.date_time,
              user: user || { _id: c.user_id, first_name: "Unknown", last_name: "" },
            };
          })
        );
        return {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments,
        };
      })
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(400).send("ID không hợp lệ.");
  }
});

// POST /photos/new - Upload ảnh mới
router.post("/photos/new", upload.single("uploadedphoto"), async (req, res) => {
  if (!req.file) {
    return res.status(400).send("Không có tệp ảnh nào được tải lên.");
  }

  try {
    const newPhoto = await Photo.create({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: req.user._id,
      comments: [],
    });
    return res.status(200).json(newPhoto);
  } catch (err) {
    return res.status(500).send("Lỗi khi lưu ảnh vào cơ sở dữ liệu.");
  }
});

// DELETE /photos/:photo_id - Xóa ảnh của chính mình
router.delete("/photos/:photo_id", async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) return res.status(404).send("Không tìm thấy ảnh.");
    if (photo.user_id.toString() !== req.user._id) {
      return res.status(403).send("Bạn không có quyền xóa ảnh này.");
    }

    const filePath = path.join(__dirname, "../images", photo.file_name);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await Photo.findByIdAndDelete(req.params.photo_id);
    return res.status(200).json({ message: "Đã xóa ảnh." });
  } catch (err) {
    return res.status(400).send("Lỗi khi xóa ảnh.");
  }
});

// POST /commentsOfPhoto/:photo_id - Thêm bình luận
router.post("/commentsOfPhoto/:photo_id", async (req, res) => {
  const { comment } = req.body;
  if (!comment || !comment.trim()) {
    return res.status(400).send("Nội dung bình luận không được để trống.");
  }

  try {
    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) return res.status(404).send("Không tìm thấy ảnh.");

    photo.comments.push({
      comment: comment.trim(),
      user_id: req.user._id,
      date_time: new Date(),
    });

    await photo.save();
    return res.status(200).json(photo);
  } catch (err) {
    return res.status(400).send("Không thể thêm bình luận.");
  }
});

// DELETE /commentsOfPhoto/:photo_id/:comment_id - Xóa bình luận của chính mình
router.delete("/commentsOfPhoto/:photo_id/:comment_id", async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) return res.status(404).send("Không tìm thấy ảnh.");

    const commentObj = photo.comments.id(req.params.comment_id);
    if (!commentObj) return res.status(404).send("Không tìm thấy bình luận.");
    if (commentObj.user_id.toString() !== req.user._id) {
      return res.status(403).send("Bạn không có quyền xóa bình luận này.");
    }

    commentObj.deleteOne();
    await photo.save();
    return res.status(200).json({ message: "Đã xóa bình luận." });
  } catch (err) {
    return res.status(400).send("Lỗi khi xóa bình luận.");
  }
});

module.exports = router;
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "photo_sharing_secret_key";

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: "Unauthorized: Vui lòng đăng nhập" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { _id, login_name, first_name }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized: Token không hợp lệ" });
  }
}

module.exports = { authMiddleware, JWT_SECRET };
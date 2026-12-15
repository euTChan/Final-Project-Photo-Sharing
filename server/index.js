const express = require("express");
const cors = require("cors");
const path = require("path");
const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

// Mount API voi tien to /api
app.use("/api/admin", AdminRouter);
app.use("/api/user", UserRouter);
app.use("/api/photo", PhotoRouter);

// Alias tuong thich voi URL cu
app.use("/admin", AdminRouter);
app.use("/user", UserRouter);
app.use("/", PhotoRouter);

const PORT = process.env.PORT || 8081;

// Chi mo cong server sau khi MongoDB ket noi thanh cong.
dbConnect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Khong the khoi dong server vi MongoDB chua ket noi:", error.message);
    process.exit(1);
  });

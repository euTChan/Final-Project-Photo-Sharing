// Nap lai bo du lieu mau cho Photo Sharing App.
// CANH BAO: Script se xoa du lieu cu trong 3 collection Users, Photos, SchemaInfos.
// Chi chay khi ban chac chan muon reset database.

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const mongoose = require("mongoose");
const models = require("../modelData/models");
const User = require("./userModel");
const Photo = require("./photoModel");
const SchemaInfo = require("./schemaInfo");

const DEMO_PASSWORD = "123456";

async function loadDatabase() {
  if (!process.env.DB_URL) {
    throw new Error("Khong tim thay DB_URL trong server/.env");
  }

  if (process.env.CONFIRM_DB_RESET !== "YES") {
    throw new Error(
      'De tranh xoa nham du lieu, hay chay: $env:CONFIRM_DB_RESET="YES"; npm run load-db'
    );
  }

  try {
    await mongoose.connect(process.env.DB_URL, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log("Da ket noi MongoDB.");

    // Reset bo du lieu cua ung dung theo xac nhan cua nguoi dung.
    await Promise.all([
      User.deleteMany({}),
      Photo.deleteMany({}),
      SchemaInfo.deleteMany({}),
    ]);

    const oldUsers = models.userListModel();
    const idMap = new Map();

    // Tao lai 6 tai khoan mau. Mat khau demo giong nhau: 123456.
    for (const oldUser of oldUsers) {
      const loginName = oldUser.last_name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

      const newUser = await User.create({
        first_name: oldUser.first_name,
        last_name: oldUser.last_name,
        location: oldUser.location || "",
        description: oldUser.description || "",
        occupation: oldUser.occupation || "",
        login_name: loginName,
        password: DEMO_PASSWORD,
      });

      idMap.set(oldUser._id, newUser._id);
      console.log(`Da tao user: ${oldUser.first_name} ${oldUser.last_name} (login: ${loginName})`);
    }

    // Tao 12 ban ghi anh va chuyen cac comment sang ObjectId moi.
    let photoCount = 0;
    let commentCount = 0;

    for (const oldUser of oldUsers) {
      const userPhotos = models.photoOfUserModel(oldUser._id);

      for (const oldPhoto of userPhotos) {
        const comments = (oldPhoto.comments || []).map((item) => ({
          comment: item.comment,
          date_time: item.date_time,
          user_id: idMap.get(item.user._id),
        }));

        await Photo.create({
          file_name: oldPhoto.file_name,
          date_time: oldPhoto.date_time,
          user_id: idMap.get(oldPhoto.user_id),
          comments,
        });

        photoCount += 1;
        commentCount += comments.length;
      }
    }

    await SchemaInfo.create({ version: "1.0" });

    console.log("----------------------------------------");
    console.log("NAP DU LIEU MAU THANH CONG");
    console.log(`Users: ${oldUsers.length}`);
    console.log(`Photos: ${photoCount}`);
    console.log(`Comments: ${commentCount}`);
    console.log(`Mat khau demo cua cac tai khoan: ${DEMO_PASSWORD}`);
    console.log("----------------------------------------");
    console.log("Luu y: file anh JPG goc can co trong server/images.");
  } finally {
    await mongoose.disconnect();
  }
}

loadDatabase().catch((error) => {
  console.error("Khong nap duoc du lieu:", error.message);
  process.exit(1);
});

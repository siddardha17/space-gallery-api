const express = require("express");
const router = express.Router();
const {
  uploadImage,
  getAllImages,
  getImageById,
  updateImage,
  deleteImage,
  getMyImages,
} = require("../controller/galleryController");
const authMiddleware = require("../middleware/authMiddleware");
const { upload } = require("../config/cloudinary");

// Public routes
router.get("/", getAllImages);
router.get("/my", authMiddleware, getMyImages);
router.get("/:id", getImageById);

// Protected routes
router.post("/upload", authMiddleware, upload.single("image"), uploadImage);
router.put("/:id", authMiddleware, updateImage);
router.delete("/:id", authMiddleware, deleteImage);

module.exports = router;

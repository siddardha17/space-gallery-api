const SpaceImage = require("../models/SpaceImage");
const { cloudinary } = require("../config/cloudinary");

// POST /api/v1/gallery/upload  (protected)
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    const { title, description, category, tags } = req.body;

    const image = await SpaceImage.create({
      title,
      description,
      category,
      tags: tags ? tags.split(",").map((t) => t.trim()) : [],
      imageUrl: req.file.path,       // Cloudinary URL
      publicId: req.file.filename,   // Cloudinary public_id
      uploadedBy: req.user.id,
    });

    res.status(201).json({ message: "Image uploaded", image });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/gallery  (public) — supports ?category=planet&tag=nasa
exports.getAllImages = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.tag) filter.tags = req.query.tag;

    const images = await SpaceImage.find(filter)
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ message: "All images", count: images.length, images });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/gallery/:id  (public)
exports.getImageById = async (req, res) => {
  try {
    const image = await SpaceImage.findById(req.params.id).populate(
      "uploadedBy",
      "name email"
    );
    if (!image) return res.status(404).json({ message: "Image not found" });
    res.status(200).json({ message: "Image details", image });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/v1/gallery/:id  (protected — only uploader)
exports.updateImage = async (req, res) => {
  try {
    const image = await SpaceImage.findById(req.params.id);
    if (!image) return res.status(404).json({ message: "Image not found" });

    if (image.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { title, description, category, tags } = req.body;
    if (title) image.title = title;
    if (description) image.description = description;
    if (category) image.category = category;
    if (tags) image.tags = tags.split(",").map((t) => t.trim());

    await image.save();
    res.status(200).json({ message: "Image updated", image });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/v1/gallery/:id  (protected — only uploader)
exports.deleteImage = async (req, res) => {
  try {
    const image = await SpaceImage.findById(req.params.id);
    if (!image) return res.status(404).json({ message: "Image not found" });

    if (image.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(image.publicId);

    await image.deleteOne();
    res.status(200).json({ message: "Image deleted from gallery and Cloudinary" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/gallery/my  (protected — logged in user's uploads)
exports.getMyImages = async (req, res) => {
  try {
    const images = await SpaceImage.find({ uploadedBy: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ message: "My uploads", count: images.length, images });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

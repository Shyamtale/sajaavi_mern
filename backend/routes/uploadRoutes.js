const express = require('express');
const router = express.Router();
const { upload } = require('../middleware/cloudinaryUpload');

// POST /api/upload
// The upload.single('image') middleware will parse the multipart/form-data
router.post('/', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }
    // File is successfully uploaded to Cloudinary.
    // Return the full secure URL
    res.json({ imageUrl: req.file.path });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

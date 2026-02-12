const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Set up storage engine for multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Support both single-file uploads (field name: 'image') and multiple files (field name: 'images')
// We accept either form and return { imageUrl } for single upload or { urls: [] } for multiple uploads.
const uploadFields = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 10 }
]);

// POST /api/upload
router.post('/', uploadFields, (req, res) => {
  try {
    const files = [];

    // multer places single-file fields in req.files as arrays for fields()
    if (req.files) {
      if (Array.isArray(req.files.image)) files.push(...req.files.image);
      if (Array.isArray(req.files.images)) files.push(...req.files.images);
    }

    // Also support legacy req.file if other middleware used upload.single somewhere
    if (req.file) files.push(req.file);

    if (!files.length) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const urls = files.map(f => `/uploads/${f.filename}`);

    if (urls.length === 1) {
      return res.json({ imageUrl: urls[0] });
    }

    return res.json({ urls });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: 'Server error during file upload' });
  }
});

module.exports = router;

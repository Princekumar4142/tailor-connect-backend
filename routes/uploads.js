const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { protect } = require('../middleware/auth');

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

const ALLOWED_FOLDERS = new Set([
  'tailor-connect/orders',
  'tailor-connect/portfolio',
  'tailor-connect/tryon',
  'tailor-connect/avatars',
]);

// @route  POST /api/uploads/image
// @desc   Upload multipart file or base64 dataURL directly to Cloudinary CDN
router.post('/image', protect, upload.single('image'), async (req, res) => {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ message: 'Cloudinary storage credentials not configured on server' });
    }

    const folder = ALLOWED_FOLDERS.has(req.body?.folder)
      ? req.body.folder
      : 'tailor-connect/orders';

    let result;
    if (req.file && req.file.buffer) {
      result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: 'image',
            transformation: [{ width: 1600, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
          },
          (err, uploadRes) => {
            if (err) reject(err);
            else resolve(uploadRes);
          }
        );
        stream.end(req.file.buffer);
      });
    } else if (req.body?.imageData && typeof req.body.imageData === 'string') {
      result = await cloudinary.uploader.upload(req.body.imageData, {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1600, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
      });
    } else {
      return res.status(400).json({ message: 'Provide an image file or base64 imageData' });
    }

    res.status(201).json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    res.status(500).json({ message: 'Image upload failed', error: err.message });
  }
});

module.exports = router;

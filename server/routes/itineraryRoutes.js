const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  uploadAndExtract,
  generateAndSave,
  getAllItineraries,
  getItineraryById,
  deleteItinerary,
  regenerateItinerary,
} = require('../controllers/itineraryController');

// ---------------------------------------------------------------------------
// Multer Storage Configuration
// ---------------------------------------------------------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads');
  },
  filename: (req, file, cb) => {
    // Unique filename: userId-timestamp-originalname
    const uniqueSuffix = `${req.user?._id || 'anon'}-${Date.now()}`;
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext)
      .replace(/\s+/g, '-')
      .substring(0, 30);
    cb(null, `${uniqueSuffix}-${basename}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, PNG, JPG, and JPEG are supported.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
  },
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// Upload & extract text (OCR)
router.post('/upload', protect, upload.single('file'), uploadAndExtract);

// Generate & save itinerary using AI
router.post('/itinerary/generate', protect, generateAndSave);

// Get all itineraries for logged-in user
router.get('/itinerary', protect, getAllItineraries);

// Get single itinerary by ID
router.get('/itinerary/:id', protect, getItineraryById);

// Delete itinerary
router.delete('/itinerary/:id', protect, deleteItinerary);

// Regenerate itinerary
router.post('/itinerary/:id/regenerate', protect, regenerateItinerary);

module.exports = router;

const fs = require('fs');
const path = require('path');
const Itinerary = require('../models/Itinerary');
const { extractText } = require('../services/ocrService');
const { extractStructuredData, generateItinerary } = require('../services/aiService');

// ---------------------------------------------------------------------------
// @desc    Upload file and extract raw text via OCR
// @route   POST /api/upload
// @access  Private
// ---------------------------------------------------------------------------
const uploadAndExtract = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file (PDF, PNG, JPG, or JPEG)',
      });
    }

    const { path: filePath, originalname, mimetype } = req.file;

    // Extract raw text from uploaded file
    let rawText = '';
    try {
      rawText = await extractText(filePath, mimetype);
    } catch (ocrError) {
      console.error('OCR failed:', ocrError.message);
      rawText = '';
    }

    res.json({
      success: true,
      message: 'File uploaded and text extracted successfully',
      data: {
        originalFile: originalname,
        filePath: filePath,
        extractedText: rawText,
        textLength: rawText.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Generate itinerary from extracted text using AI
// @route   POST /api/itinerary/generate
// @access  Private
// ---------------------------------------------------------------------------
const generateAndSave = async (req, res, next) => {
  try {
    const { extractedText, originalFile, filePath } = req.body;

    if (!extractedText && !originalFile) {
      return res.status(400).json({
        success: false,
        message: 'No extracted text provided',
      });
    }

    // Step 1: Use AI to convert raw text → structured JSON
    console.log('🧠 Step 1: Extracting structured data from raw text...');
    const structuredData = await extractStructuredData(extractedText || '');

    // Step 2: Use AI to generate day-by-day itinerary
    console.log('✈️  Step 2: Generating travel itinerary...');
    const generatedItinerary = await generateItinerary(structuredData);

    // Step 3: Derive destination and travel dates from structured data
    const destination =
      generatedItinerary?.primaryDestination ||
      structuredData?.destinations?.[0] ||
      'Unknown Destination';

    const travelDates = [
      structuredData?.travelDates?.start,
      structuredData?.travelDates?.end,
    ]
      .filter(Boolean)
      .join(' → ') || '';

    // Step 4: Save to MongoDB
    const itinerary = await Itinerary.create({
      userId: req.user._id,
      originalFile: originalFile || '',
      extractedText: extractedText || '',
      structuredData,
      generatedItinerary,
      destination,
      travelDates,
    });

    res.status(201).json({
      success: true,
      message: 'Itinerary generated and saved successfully',
      data: itinerary,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Get all itineraries for the logged-in user
// @route   GET /api/itinerary
// @access  Private
// ---------------------------------------------------------------------------
const getAllItineraries = async (req, res, next) => {
  try {
    const itineraries = await Itinerary.find({ userId: req.user._id })
      .select('-extractedText -structuredData -generatedItinerary')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: itineraries.length,
      data: itineraries,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Get single itinerary by ID
// @route   GET /api/itinerary/:id
// @access  Private
// ---------------------------------------------------------------------------
const getItineraryById = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found',
      });
    }

    res.json({
      success: true,
      data: itinerary,
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Delete an itinerary
// @route   DELETE /api/itinerary/:id
// @access  Private
// ---------------------------------------------------------------------------
const deleteItinerary = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found',
      });
    }

    // Clean up uploaded file if it exists
    if (itinerary.originalFile) {
      const uploadDir = process.env.UPLOAD_PATH || './uploads';
      const files = fs
        .readdirSync(uploadDir)
        .filter((f) => f.includes(itinerary._id.toString()));
      files.forEach((file) => {
        try {
          fs.unlinkSync(path.join(uploadDir, file));
        } catch { /* ignore */ }
      });
    }

    res.json({
      success: true,
      message: 'Itinerary deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// @desc    Regenerate itinerary using existing extracted text
// @route   POST /api/itinerary/:id/regenerate
// @access  Private
// ---------------------------------------------------------------------------
const regenerateItinerary = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found',
      });
    }

    // Re-run AI generation
    const structuredData = await extractStructuredData(itinerary.extractedText || '');
    const generatedItinerary = await generateItinerary(structuredData);

    const destination =
      generatedItinerary?.primaryDestination ||
      structuredData?.destinations?.[0] ||
      itinerary.destination;

    itinerary.structuredData = structuredData;
    itinerary.generatedItinerary = generatedItinerary;
    itinerary.destination = destination;
    await itinerary.save();

    res.json({
      success: true,
      message: 'Itinerary regenerated successfully',
      data: itinerary,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadAndExtract,
  generateAndSave,
  getAllItineraries,
  getItineraryById,
  deleteItinerary,
  regenerateItinerary,
};

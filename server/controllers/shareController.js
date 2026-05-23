const Itinerary = require('../models/Itinerary');

// ---------------------------------------------------------------------------
// @desc    Get a shared itinerary by shareId (public, no auth required)
// @route   GET /api/share/:shareId
// @access  Public
// ---------------------------------------------------------------------------
const getSharedItinerary = async (req, res, next) => {
  try {
    const { shareId } = req.params;

    const itinerary = await Itinerary.findOne({ shareId })
      .populate('userId', 'name') // Only expose the planner's name
      .select('-extractedText'); // Don't expose raw OCR text

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Shared itinerary not found or link has expired',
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

module.exports = { getSharedItinerary };

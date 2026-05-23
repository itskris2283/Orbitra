const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const itinerarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalFile: {
      type: String,
      default: '',
    },
    extractedText: {
      type: String,
      default: '',
    },
    structuredData: {
      travelerName: { type: String, default: '' },
      destinations: { type: [String], default: [] },
      flights: { type: mongoose.Schema.Types.Mixed, default: [] },
      hotels: { type: mongoose.Schema.Types.Mixed, default: [] },
      travelDates: { type: mongoose.Schema.Types.Mixed, default: {} },
      transportation: { type: mongoose.Schema.Types.Mixed, default: [] },
      importantNotes: { type: [String], default: [] },
    },
    generatedItinerary: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    destination: {
      type: String,
      default: 'Unknown Destination',
      trim: true,
    },
    travelDates: {
      type: String,
      default: '',
    },
    shareId: {
      type: String,
      unique: true,
      default: () => uuidv4(),
    },
    isShared: {
      type: Boolean,
      default: true, // All itineraries are shareable by default
    },
    budget: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast queries
itinerarySchema.index({ userId: 1, createdAt: -1 });
itinerarySchema.index({ shareId: 1 });

module.exports = mongoose.model('Itinerary', itinerarySchema);

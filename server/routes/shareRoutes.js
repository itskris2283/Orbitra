const express = require('express');
const router = express.Router();
const { getSharedItinerary } = require('../controllers/shareController');

// Public sharing endpoint — no authentication required
router.get('/:shareId', getSharedItinerary);

module.exports = router;

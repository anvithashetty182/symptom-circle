const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { semanticSearch, getJourneySummary, getJourneyPatterns, checkEmergency } = require('../controllers/ai.controller');

router.post('/search', protect, semanticSearch);
router.get('/summary/:journalId', protect, getJourneySummary);
router.get('/patterns', protect, getJourneyPatterns);
router.post('/emergency-check', checkEmergency);

module.exports = router;

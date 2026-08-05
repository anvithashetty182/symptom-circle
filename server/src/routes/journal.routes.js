const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
const {
  createJournal, getMyJournals, getJournal,
  updateJournal, deleteJournal, addEntry, removeEntry, getSimilarJourneys,
} = require('../controllers/journal.controller');

router.post('/', protect, createJournal);
router.get('/', protect, getMyJournals);
router.get('/:id', optionalAuth, getJournal);
router.put('/:id', protect, updateJournal);
router.delete('/:id', protect, deleteJournal);
router.post('/:id/entries', protect, addEntry);
router.delete('/:id/entries/:entryId', protect, removeEntry);
router.get('/:id/similar', protect, getSimilarJourneys);

module.exports = router;

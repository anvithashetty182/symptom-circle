const journalService = require('../services/journal.service');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { buildPaginationMeta } = require('../utils/pagination');

const createJournal = async (req, res, next) => {
  try {
    const journal = await journalService.createJournal(req.user._id, req.body);
    sendSuccess(res, { journal }, 'Journal created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getMyJournals = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const { journals, total } = await journalService.getUserJournals(req.user._id, { page, limit });
    sendPaginated(
      res,
      { journals },
      buildPaginationMeta(total, parseInt(page) || 1, parseInt(limit) || 10),
      'Journals retrieved'
    );
  } catch (error) {
    next(error);
  }
};

const getJournal = async (req, res, next) => {
  try {
    const journal = await journalService.getJournalById(req.params.id, req.user?._id);
    sendSuccess(res, { journal }, 'Journal retrieved');
  } catch (error) {
    next(error);
  }
};

const updateJournal = async (req, res, next) => {
  try {
    const journal = await journalService.updateJournal(req.params.id, req.user._id, req.body);
    sendSuccess(res, { journal }, 'Journal updated');
  } catch (error) {
    next(error);
  }
};

const deleteJournal = async (req, res, next) => {
  try {
    await journalService.deleteJournal(req.params.id, req.user._id);
    sendSuccess(res, {}, 'Journal deleted');
  } catch (error) {
    next(error);
  }
};

const addEntry = async (req, res, next) => {
  try {
    const journal = await journalService.addEntry(req.params.id, req.user._id, req.body);
    sendSuccess(res, { journal }, 'Entry added to timeline', 201);
  } catch (error) {
    next(error);
  }
};

const removeEntry = async (req, res, next) => {
  try {
    const journal = await journalService.removeEntry(req.params.id, req.user._id, req.params.entryId);
    sendSuccess(res, { journal }, 'Entry removed');
  } catch (error) {
    next(error);
  }
};

const getSimilarJourneys = async (req, res, next) => {
  try {
    const result = await journalService.findSimilarJourneys(
      req.params.id,
      req.user._id,
      parseInt(req.query.limit) || 10
    );
    sendSuccess(res, result, 'Similar journeys found');
  } catch (error) {
    next(error);
  }
};

module.exports = { createJournal, getMyJournals, getJournal, updateJournal, deleteJournal, addEntry, removeEntry, getSimilarJourneys };

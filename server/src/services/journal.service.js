/**
 * Journal Service — core business logic for symptom journals & timelines
 */

const Journal = require('../models/Journal');
const Post = require('../models/Post');
const { generateEmbedding } = require('./ai/aiProvider');
const { findTopSimilar } = require('./ai/similarityEngine');
const logger = require('../utils/logger');

/**
 * Create a new journal
 */
const createJournal = async (userId, journalData) => {
  const journal = await Journal.create({
    user: userId,
    ...journalData,
  });

  // Generate embedding asynchronously
  generateJournalEmbedding(journal._id, journalData.primarySymptoms).catch(() => {});

  return journal;
};

/**
 * Get all journals for a user with pagination
 */
const getUserJournals = async (userId, { page = 1, limit = 10 } = {}) => {
  const skip = (page - 1) * limit;
  const [journals, total] = await Promise.all([
    Journal.find({ user: userId })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-embedding -entries.images'),
    Journal.countDocuments({ user: userId }),
  ]);

  return { journals, total, page, limit };
};

/**
 * Get single journal (with access control)
 */
const getJournalById = async (journalId, requestingUserId) => {
  const journal = await Journal.findById(journalId)
    .populate('user', 'name avatar')
    .select('-embedding');

  if (!journal) {
    const error = new Error('Journal not found');
    error.statusCode = 404;
    throw error;
  }

  const isOwner = journal.user._id.toString() === requestingUserId?.toString();
  const canView = isOwner || journal.isPublic;

  if (!canView) {
    const error = new Error('You do not have permission to view this journal');
    error.statusCode = 403;
    throw error;
  }

  // Increment view count for non-owner public views
  if (!isOwner && journal.isPublic) {
    Journal.findByIdAndUpdate(journalId, { $inc: { viewCount: 1 } }).catch(() => {});
  }

  return journal;
};

/**
 * Update journal
 */
const updateJournal = async (journalId, userId, updateData) => {
  const journal = await Journal.findOne({ _id: journalId, user: userId });

  if (!journal) {
    const error = new Error('Journal not found or access denied');
    error.statusCode = 404;
    throw error;
  }

  Object.assign(journal, updateData);
  await journal.save();

  // Re-embed if symptoms changed
  if (updateData.primarySymptoms) {
    generateJournalEmbedding(journalId, updateData.primarySymptoms).catch(() => {});
  }

  return journal;
};

/**
 * Add an entry to a journal timeline
 */
const addEntry = async (journalId, userId, entryData) => {
  const journal = await Journal.findOne({ _id: journalId, user: userId });

  if (!journal) {
    const error = new Error('Journal not found or access denied');
    error.statusCode = 404;
    throw error;
  }

  journal.entries.push(entryData);
  journal.entries.sort((a, b) => new Date(b.date) - new Date(a.date));
  await journal.save();

  return journal;
};

/**
 * Remove a journal entry
 */
const removeEntry = async (journalId, userId, entryId) => {
  const journal = await Journal.findOne({ _id: journalId, user: userId });

  if (!journal) {
    const error = new Error('Journal not found');
    error.statusCode = 404;
    throw error;
  }

  journal.entries = journal.entries.filter((e) => e._id.toString() !== entryId);
  await journal.save();

  return journal;
};

/**
 * Delete journal
 */
const deleteJournal = async (journalId, userId) => {
  const journal = await Journal.findOneAndDelete({ _id: journalId, user: userId });

  if (!journal) {
    const error = new Error('Journal not found or access denied');
    error.statusCode = 404;
    throw error;
  }

  return journal;
};

/**
 * Generate embedding for a journal and find similar ones
 */
const generateJournalEmbedding = async (journalId, symptoms) => {
  if (!symptoms || symptoms.length === 0) return;

  try {
    const text = symptoms.join(', ');
    const embedding = await generateEmbedding(text);

    await Journal.findByIdAndUpdate(journalId, {
      embedding,
      embeddingUpdatedAt: new Date(),
    });

    logger.info(`Embedding generated for journal ${journalId}`);
  } catch (error) {
    logger.warn(`Failed to generate embedding for journal ${journalId}: ${error.message}`);
  }
};

/**
 * Find similar journeys for a given journal
 */
const findSimilarJourneys = async (journalId, userId, topN = 10) => {
  const sourceJournal = await Journal.findById(journalId).select('embedding primarySymptoms');

  if (!sourceJournal || !sourceJournal.embedding?.length) {
    return { similar: [], message: 'No embedding available for similarity search' };
  }

  // Get all public, anonymous journeys (excluding own)
  const candidates = await Journal.find({
    _id: { $ne: journalId },
    user: { $ne: userId },
    isPublic: true,
    isAnonymous: true,
    embedding: { $exists: true, $ne: [] },
  }).select('embedding primarySymptoms status entries.type createdAt');

  const similar = findTopSimilar(sourceJournal.embedding, candidates, topN);

  return {
    similar: similar.map((j) => ({
      journalId: j._id,
      symptoms: j.primarySymptoms,
      status: j.status,
      similarityScore: j.similarityScore,
      entryTypes: [...new Set(j.entries?.map((e) => e.type) || [])],
      durationDays: Math.floor(
        (new Date() - new Date(j.createdAt)) / (1000 * 60 * 60 * 24)
      ),
    })),
    total: similar.length,
  };
};

module.exports = {
  createJournal,
  getUserJournals,
  getJournalById,
  updateJournal,
  addEntry,
  removeEntry,
  deleteJournal,
  findSimilarJourneys,
  generateJournalEmbedding,
};

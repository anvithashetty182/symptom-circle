const Journal = require('../models/Journal');
const Post = require('../models/Post');
const { generateEmbedding } = require('../services/ai/aiProvider');
const { findTopSimilar, toPercentage } = require('../services/ai/similarityEngine');
const { summarizeJourneys, predictJourneyPatterns } = require('../services/ai/summaryService');
const { detectEmergency } = require('../utils/emergencyDetector');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../utils/logger');

/**
 * Semantic symptom search — returns similar posts/journeys
 */
const semanticSearch = async (req, res, next) => {
  try {
    const { query, type = 'posts', limit = 10 } = req.body;

    if (!query || query.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Query must be at least 3 characters' });
    }

    // Emergency detection
    const emergency = detectEmergency(query);

    let embedding;
    let aiAvailable = true;
    try {
      embedding = await generateEmbedding(query);
    } catch (embErr) {
      logger.warn(`Embedding failed, falling back to text search: ${embErr.message}`);
      aiAvailable = false;
    }

    let results = [];

    if (aiAvailable && embedding) {
      // Semantic search using embeddings
      const candidates = type === 'journals'
        ? await Journal.find({ isPublic: true, isAnonymous: true, embedding: { $exists: true, $ne: [] } })
            .select('embedding primarySymptoms status entries createdAt')
        : await Post.find({ isHidden: false, embedding: { $exists: true, $ne: [] } })
            .select('embedding title symptoms status category createdAt upvotes');

      const similar = findTopSimilar(embedding, candidates, parseInt(limit));

      results = similar.map((item) => ({
        _id: item._id,
        title: item.title,
        symptoms: item.symptoms || item.primarySymptoms,
        status: item.status,
        similarityScore: toPercentage(item.similarityScore),
        category: item.category,
        upvoteCount: item.upvotes?.length || 0,
        createdAt: item.createdAt,
      }));
    } else {
      // Fallback: keyword search
      const textQuery = {
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { symptoms: { $in: [new RegExp(query, 'i')] } },
          { content: { $regex: query, $options: 'i' } },
        ],
        isHidden: false,
      };

      results = await Post.find(textQuery)
        .limit(parseInt(limit))
        .select('title symptoms status category createdAt upvotes')
        .lean();
    }

    sendSuccess(res, {
      results,
      query,
      searchType: aiAvailable ? 'semantic' : 'keyword',
      emergencyDetected: emergency.isEmergency,
      emergencyPhrases: emergency.matchedPhrases,
      disclaimer: '⚕️ These are community experiences, not medical advice.',
    }, `Found ${results.length} results`);
  } catch (error) {
    next(error);
  }
};

/**
 * Get AI-generated summary of similar journeys
 */
const getJourneySummary = async (req, res, next) => {
  try {
    const { journalId } = req.params;

    const sourceJournal = await Journal.findById(journalId).select('embedding primarySymptoms');
    if (!sourceJournal) {
      return res.status(404).json({ success: false, message: 'Journal not found' });
    }

    let similarJourneys = [];

    if (sourceJournal.embedding?.length) {
      const candidates = await Journal.find({
        _id: { $ne: journalId },
        isPublic: true,
        isAnonymous: true,
        embedding: { $exists: true, $ne: [] },
      }).select('embedding primarySymptoms status entries');

      const similar = findTopSimilar(sourceJournal.embedding, candidates, 20);
      similarJourneys = similar.map((j) => ({
        primarySymptoms: j.primarySymptoms,
        status: j.status,
        entries: j.entries?.slice(0, 5),
      }));
    }

    const summary = await summarizeJourneys(similarJourneys);

    sendSuccess(res, {
      summary,
      basedOnJourneys: similarJourneys.length,
      disclaimer: '⚕️ This is community data only. Consult a healthcare professional.',
    }, 'Summary generated');
  } catch (error) {
    next(error);
  }
};

/**
 * Get community journey patterns (no diagnosis)
 */
const getJourneyPatterns = async (req, res, next) => {
  try {
    const { symptoms } = req.query;
    if (!symptoms) {
      return res.status(400).json({ success: false, message: 'Symptoms query required' });
    }

    const symptomList = symptoms.split(',').map((s) => s.trim());

    const relatedJourneys = await Journal.find({
      isPublic: true,
      isAnonymous: true,
      primarySymptoms: { $in: symptomList.map((s) => new RegExp(s, 'i')) },
    }).select('primarySymptoms status entries createdAt');

    const patterns = await predictJourneyPatterns(symptomList, relatedJourneys);

    sendSuccess(res, {
      patterns,
      disclaimer: '⚕️ Community patterns only — not medical predictions or advice.',
    }, 'Patterns retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Emergency phrase detection endpoint
 */
const checkEmergency = async (req, res, next) => {
  try {
    const { text } = req.body;
    const result = detectEmergency(text || '');
    sendSuccess(res, result, 'Emergency check complete');
  } catch (error) {
    next(error);
  }
};

module.exports = { semanticSearch, getJourneySummary, getJourneyPatterns, checkEmergency };

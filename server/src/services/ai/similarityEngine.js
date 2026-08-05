/**
 * Similarity Engine
 * Computes cosine similarity between embedding vectors
 * Used for patient journey matching
 */

/**
 * Cosine similarity between two vectors
 */
const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;

  return dotProduct / denominator;
};

/**
 * Find top-N similar items from a list based on embedding similarity
 */
const findTopSimilar = (queryEmbedding, items, topN = 10) => {
  if (!queryEmbedding || !items || items.length === 0) return [];

  const scored = items
    .filter((item) => item.embedding && item.embedding.length > 0)
    .map((item) => ({
      ...item,
      similarityScore: cosineSimilarity(queryEmbedding, item.embedding),
    }))
    .filter((item) => item.similarityScore > 0.3) // Minimum threshold
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, topN);

  return scored;
};

/**
 * Normalize a similarity score to a percentage
 */
const toPercentage = (score) => Math.round(score * 100);

module.exports = { cosineSimilarity, findTopSimilar, toPercentage };

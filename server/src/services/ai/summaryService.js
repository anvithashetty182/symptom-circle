/**
 * Summary Service
 * Generates AI-powered community summaries without diagnosing
 */

const { generateText } = require('./aiProvider');
const logger = require('../../utils/logger');

const SYSTEM_PROMPT = `You are a compassionate health journey summarizer for Symptom Circle.
Your role:
- Summarize anonymous community health journey patterns
- Show what similar people experienced and what happened next
- NEVER diagnose diseases
- NEVER recommend specific medications
- NEVER replace professional medical advice
- Always include a disclaimer to seek professional medical help
- Focus on patterns, timelines, and community experiences
- Be empathetic, clear, and factual
- Use plain language accessible to everyone`;

/**
 * Summarize a group of similar patient journeys
 * Returns aggregated insights without any diagnosis
 */
const summarizeJourneys = async (journeys) => {
  if (!journeys || journeys.length === 0) {
    return {
      summary: 'No similar journeys found yet. Be the first to share your experience!',
      insights: [],
      disclaimer: 'This is community data only. Always consult a healthcare professional.',
    };
  }

  try {
    const journeyTexts = journeys.map((j, idx) => {
      const entries = j.entries?.slice(0, 5).map((e) => `  - ${e.type}: ${e.title}`).join('\n') || '';
      return `Journey ${idx + 1} (Status: ${j.status}):\nSymptoms: ${j.primarySymptoms?.join(', ')}\nTimeline:\n${entries}`;
    }).join('\n\n');

    const prompt = `Based on these ${journeys.length} anonymous health journeys with similar symptoms, provide:
1. A brief summary of common patterns (2-3 sentences)
2. What most people experienced next (list 3-5 points)
3. Common journey durations observed
4. Types of healthcare providers most visited

IMPORTANT: Do not diagnose. Do not recommend treatments. Only summarize community patterns.

Journeys:
${journeyTexts}

Format your response as JSON:
{
  "summary": "...",
  "commonPatterns": ["...", "..."],
  "typicalTimeline": "...",
  "healthcareVisits": ["...", "..."]
}`;

    const response = await generateText(prompt, SYSTEM_PROMPT);

    // Parse JSON response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        ...parsed,
        journeyCount: journeys.length,
        disclaimer: '⚕️ This summary reflects community experiences only and does not constitute medical advice. Always consult a qualified healthcare professional.',
      };
    }

    // Fallback if JSON parsing fails
    return {
      summary: response.substring(0, 500),
      journeyCount: journeys.length,
      disclaimer: '⚕️ This summary reflects community experiences only and does not constitute medical advice.',
    };
  } catch (error) {
    logger.error(`Summary service error: ${error.message}`);
    return {
      summary: 'Unable to generate summary at this time. Please try again later.',
      journeyCount: journeys.length,
      disclaimer: '⚕️ Always consult a qualified healthcare professional.',
    };
  }
};

/**
 * Predict journey patterns based on community data (never diagnoses)
 */
const predictJourneyPatterns = async (symptoms, similarJourneys) => {
  if (!similarJourneys || similarJourneys.length < 3) {
    return {
      patterns: [],
      message: 'Not enough community data yet for pattern insights.',
      disclaimer: '⚕️ Consult a healthcare professional for personalized advice.',
    };
  }

  try {
    const prompt = `Based on ${similarJourneys.length} community journeys with symptoms: ${symptoms.join(', ')},
    provide ONLY community pattern observations (not diagnosis):
    
    Format as JSON:
    {
      "patterns": [
        "X% of similar journeys resolved within N months",
        "Most visited [specialist type]",
        "Common next steps in the community"
      ],
      "averageDuration": "X weeks/months",
      "communityOutcomes": {
        "recovered": X,
        "managing": X,
        "ongoing": X
      }
    }`;

    const outcomes = similarJourneys.reduce((acc, j) => {
      acc[j.status] = (acc[j.status] || 0) + 1;
      return acc;
    }, {});

    const response = await generateText(prompt, SYSTEM_PROMPT);
    const jsonMatch = response.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        ...parsed,
        totalJourneys: similarJourneys.length,
        actualOutcomes: outcomes,
        disclaimer: '⚕️ These are community patterns, not medical predictions. Consult a doctor.',
      };
    }

    return {
      patterns: [],
      actualOutcomes: outcomes,
      totalJourneys: similarJourneys.length,
      disclaimer: '⚕️ Consult a healthcare professional.',
    };
  } catch (error) {
    logger.error(`Pattern prediction error: ${error.message}`);
    return {
      patterns: [],
      disclaimer: '⚕️ Unable to generate patterns. Consult a healthcare professional.',
    };
  }
};

module.exports = { summarizeJourneys, predictJourneyPatterns };

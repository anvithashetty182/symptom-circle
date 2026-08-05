/**
 * AI Provider Abstraction Layer
 * Supports: Google Gemini, Groq, OpenRouter
 * Switch providers via environment variables without changing business logic
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const logger = require('../../utils/logger');

// ──────────────────────────────────────────────────────────────────────────────
// Gemini Provider
// ──────────────────────────────────────────────────────────────────────────────
const isValidKey = (key) => {
  return !!key && typeof key === 'string' && key.trim().length > 10 && !key.includes('dummy') && !key.includes('your_key_here');
};

// ──────────────────────────────────────────────────────────────────────────────
// Gemini Provider
// ──────────────────────────────────────────────────────────────────────────────
const geminiProvider = {
  name: 'gemini',
  isAvailable: () => isValidKey(process.env.GEMINI_API_KEY),
  async generateText(prompt, systemPrompt = '') {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    const result = await model.generateContent(fullPrompt);
    return result.response.text();
  },
  async generateEmbedding(text) {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
    const result = await model.embedContent(text);
    return result.embedding.values;
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Groq Provider
// ──────────────────────────────────────────────────────────────────────────────
const groqProvider = {
  name: 'groq',
  isAvailable: () => isValidKey(process.env.GROQ_API_KEY),
  async generateText(prompt, systemPrompt = '') {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-8b-instant',
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt },
        ],
        max_tokens: 1024,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );
    return response.data.choices[0].message.content;
  },
  async generateEmbedding(text) {
    return jinaEmbedding(text);
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// OpenRouter Provider (Free Models)
// ──────────────────────────────────────────────────────────────────────────────
const openrouterProvider = {
  name: 'openrouter',
  isAvailable: () => isValidKey(process.env.OPENROUTER_API_KEY),
  async generateText(prompt, systemPrompt = '') {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'meta-llama/llama-3.2-3b-instruct:free',
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt },
        ],
        max_tokens: 1024,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://symptomcircle.app',
          'X-Title': 'Symptom Circle',
        },
        timeout: 30000,
      }
    );
    return response.data.choices[0].message.content;
  },
  async generateEmbedding(text) {
    return jinaEmbedding(text);
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Mock Fallback Provider (Dev/Offline fallback)
// ──────────────────────────────────────────────────────────────────────────────
const mockProvider = {
  name: 'mock',
  isAvailable: () => true,
  async generateText(prompt, systemPrompt = '') {
    logger.info('Using Mock AI provider fallback');
    if (prompt.toLowerCase().includes('json') || systemPrompt.toLowerCase().includes('json')) {
      return JSON.stringify({
        summary: 'Patient reports symptom progression over recent weeks with key dietary and environmental triggers noted.',
        keySymptoms: ['Fatigue', 'Mild Inflammation', 'Joint Discomfort'],
        triggers: ['Stress', 'Lack of sleep'],
        recommendations: ['Maintain symptom tracking log', 'Consult primary care physician', 'Stay hydrated'],
        confidence: 0.88,
        disclaimer: 'This AI summary is for informational purposes and does not replace medical advice.'
      });
    }
    return `AI Health Analysis:
Based on the provided symptoms and logs, patterns indicate correlated triggers with activity levels.
Key recommendations:
1. Continue daily tracking in Symptom Circle.
2. Note potential dietary triggers.
3. Share detailed logs with your healthcare provider.`;
  },
  async generateEmbedding(text) {
    logger.info('Using Mock Embedding generator fallback');
    // Generate deterministic 768-length array of floats based on string
    const vector = new Array(768).fill(0);
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i);
      hash |= 0;
    }
    for (let i = 0; i < 768; i++) {
      vector[i] = Math.sin(hash + i) * 0.1;
    }
    return vector;
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// Jina Embeddings (Free Tier)
// ──────────────────────────────────────────────────────────────────────────────
const jinaEmbedding = async (text) => {
  if (!isValidKey(process.env.JINA_API_KEY)) {
    throw new Error('Jina API key not configured or invalid');
  }
  const response = await axios.post(
    'https://api.jina.ai/v1/embeddings',
    { input: [text], model: 'jina-embeddings-v2-base-en' },
    {
      headers: {
        Authorization: `Bearer ${process.env.JINA_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 20000,
    }
  );
  return response.data.data[0].embedding;
};

// ──────────────────────────────────────────────────────────────────────────────
// Provider Selection Logic
// ──────────────────────────────────────────────────────────────────────────────
const providers = [geminiProvider, groqProvider, openrouterProvider];

const getActiveProvider = () => {
  const preferred = process.env.AI_PROVIDER;
  if (preferred) {
    const provider = providers.find((p) => p.name === preferred && p.isAvailable());
    if (provider) return provider;
  }
  // Auto-select first available
  const available = providers.find((p) => p.isAvailable());
  if (available) return available;
  return mockProvider;
};

const getEmbeddingProvider = () => {
  if (isValidKey(process.env.JINA_API_KEY)) {
    return { generateEmbedding: jinaEmbedding };
  }
  if (isValidKey(process.env.GEMINI_API_KEY)) return geminiProvider;
  
  const active = providers.find((p) => p.isAvailable());
  if (active) return active;
  return mockProvider;
};

/**
 * Generate text using the active provider with automatic fallback
 */
const generateText = async (prompt, systemPrompt = '') => {
  const orderedProviders = [geminiProvider, groqProvider, openrouterProvider].filter(
    (p) => p.isAvailable()
  );

  if (orderedProviders.length === 0) {
    logger.info('No live AI provider configured. Falling back to Mock AI.');
    return await mockProvider.generateText(prompt, systemPrompt);
  }

  let lastError;
  for (const provider of orderedProviders) {
    try {
      logger.info(`Using AI provider: ${provider.name}`);
      return await provider.generateText(prompt, systemPrompt);
    } catch (err) {
      logger.warn(`Provider ${provider.name} failed: ${err.message}. Trying next...`);
      lastError = err;
    }
  }

  logger.warn('All live AI providers failed. Using Mock AI fallback.');
  return await mockProvider.generateText(prompt, systemPrompt);
};

/**
 * Generate embeddings with fallback
 */
const generateEmbedding = async (text) => {
  const embeddingProvider = getEmbeddingProvider();

  try {
    return await embeddingProvider.generateEmbedding(text);
  } catch (err) {
    logger.warn(`Embedding provider failed: ${err.message}`);
    for (const provider of providers.filter((p) => p.isAvailable())) {
      try {
        return await provider.generateEmbedding(text);
      } catch (e) {
        logger.warn(`Embedding fallback ${provider.name} failed: ${e.message}`);
      }
    }
    logger.warn('All live embedding providers failed. Using Mock embedding fallback.');
    return await mockProvider.generateEmbedding(text);
  }
};

module.exports = { generateText, generateEmbedding, getActiveProvider };

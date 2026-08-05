const EMERGENCY_PHRASES = [
  'chest pain', 'heart attack', 'can\'t breathe', 'difficulty breathing',
  'stroke', 'unconscious', 'unresponsive', 'severe bleeding', 'not breathing',
  'overdose', 'suicidal', 'want to die', 'kill myself', 'emergency',
  'ambulance', 'call 911', 'seizure', 'anaphylaxis', 'allergic reaction',
  'severe allergic', 'loss of consciousness', 'sudden numbness', 'sudden confusion',
  'sudden severe headache', 'slurred speech', 'facial drooping', 'arm weakness',
  'crushing chest', 'severe abdominal pain', 'coughing blood', 'vomiting blood',
];

/**
 * Detects emergency keywords in text.
 * Returns { isEmergency: boolean, matchedPhrases: string[] }
 */
const detectEmergency = (text = '') => {
  if (!text) return { isEmergency: false, matchedPhrases: [] };

  const lowerText = text.toLowerCase();
  const matchedPhrases = EMERGENCY_PHRASES.filter((phrase) =>
    lowerText.includes(phrase)
  );

  return {
    isEmergency: matchedPhrases.length > 0,
    matchedPhrases,
  };
};

module.exports = { detectEmergency, EMERGENCY_PHRASES };

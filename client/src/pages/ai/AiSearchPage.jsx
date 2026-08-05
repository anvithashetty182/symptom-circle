import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { aiApi } from '../../api';
import { Search, Sparkles, AlertCircle, TrendingUp, Clock, Loader2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const EXAMPLE_QUERIES = [
  'persistent headache and neck stiffness',
  'extreme fatigue after eating',
  'joint pain that comes and goes',
  'shortness of breath without exercise',
];

const AiSearchPage = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);

  const searchMutation = useMutation({
    mutationFn: (q) => aiApi.search({ query: q, type: 'posts', limit: 10 }),
    onSuccess: (res) => setResults(res.data.data),
    onError: (err) => toast.error(err?.response?.data?.message || 'Search failed'),
  });

  const handleSearch = (q = query) => {
    const val = (q || query).trim();
    if (val.length < 3) { toast.error('Please enter at least 3 characters'); return; }
    setQuery(val);
    searchMutation.mutate(val);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'linear-gradient(135deg, oklch(0.97 0.02 280), oklch(0.97 0.03 15))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', border: '1px solid oklch(0.86 0.10 280 / 0.3)' }}>
          <Sparkles size={28} style={{ color: 'oklch(0.55 0.24 280)' }} />
        </div>
        <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2.25rem', fontWeight: 700, color: '#09090b', marginBottom: '12px' }}>AI Symptom Search</h1>
        <p style={{ color: '#71717a', fontSize: '1.0625rem', maxWidth: '520px', margin: '0 auto', lineHeight: 1.7 }}>
          Describe your symptoms in plain language. Our AI finds community members who experienced similar things — using meaning, not just keywords.
        </p>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#a1a1aa' }} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }}
              placeholder="e.g. I've had persistent headaches and dizziness for 3 weeks..."
              className="input-base"
              style={{ paddingLeft: '44px', fontSize: '1rem', padding: '14px 16px 14px 44px' }}
            />
          </div>
          <motion.button onClick={() => handleSearch()} disabled={searchMutation.isPending} whileTap={{ scale: 0.97 }} className="btn btn-primary" style={{ padding: '14px 24px', whiteSpace: 'nowrap' }}>
            {searchMutation.isPending ? <Loader2 size={18} /> : <><Search size={16} /> Search</>}
          </motion.button>
        </div>

        {/* Examples */}
        {!results && (
          <div style={{ marginTop: '16px' }}>
            <p style={{ fontSize: '0.8125rem', color: '#a1a1aa', marginBottom: '8px' }}>Try an example:</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {EXAMPLE_QUERIES.map(eq => (
                <button key={eq} onClick={() => { setQuery(eq); handleSearch(eq); }} style={{ padding: '6px 12px', borderRadius: '999px', border: '1px solid #e4e4e7', background: 'white', color: '#71717a', cursor: 'pointer', fontSize: '0.8125rem', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f4f4f5'; e.currentTarget.style.color = '#3f3f46'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#71717a'; }}
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Emergency Banner */}
      <AnimatePresence>
        {results?.emergencyDetected && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ background: 'oklch(0.97 0.03 15)', border: '1.5px solid oklch(0.88 0.08 15)', borderRadius: '14px', padding: '20px 24px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <AlertCircle size={24} style={{ color: 'oklch(0.58 0.22 15)', flexShrink: 0 }} />
              <div>
                <h3 style={{ fontWeight: 700, color: 'oklch(0.50 0.24 15)', marginBottom: '6px' }}>⚠️ Your query contains emergency phrases</h3>
                <p style={{ color: 'oklch(0.50 0.24 15)', lineHeight: 1.65, fontSize: '0.9375rem' }}>
                  If you or someone else is experiencing a medical emergency, please <strong>call emergency services immediately</strong> (911 in the US). Do not wait for community responses.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence mode="wait">
        {searchMutation.isPending && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ color: '#71717a', fontSize: '0.9rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Searching with semantic AI...
            </p>
            {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '12px' }} />)}
          </motion.div>
        )}

        {results && !searchMutation.isPending && (
          <motion.div key="results" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <p style={{ fontWeight: 600, color: '#09090b', fontSize: '1rem' }}>
                  {results.results?.length} similar {results.results?.length === 1 ? 'experience' : 'experiences'} found
                </p>
                <p style={{ fontSize: '0.8125rem', color: '#a1a1aa' }}>
                  Using {results.searchType === 'semantic' ? '🧠 semantic AI' : '🔤 keyword'} matching
                </p>
              </div>
            </div>

            {results.results?.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Sparkles size={40} style={{ color: '#d4d4d8', margin: '0 auto 16px' }} />
                <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>No similar experiences yet</h3>
                <p style={{ color: '#71717a', marginBottom: '20px' }}>The community is growing. Your post could be the first to help others with these symptoms.</p>
                <Link to="/community/new" className="btn btn-primary"><ArrowRight size={15} /> Share your experience</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {results.results.map((item, i) => (
                  <motion.div key={item._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                    <Link to={`/community/${item._id}`} style={{ textDecoration: 'none', display: 'block' }}>
                      <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '18px 22px', display: 'flex', gap: '16px', transition: 'all 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)'; e.currentTarget.style.borderColor = 'oklch(0.86 0.10 280)'; }}
                        onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#e4e4e7'; }}
                      >
                        {/* Similarity score */}
                        <div style={{ textAlign: 'center', flexShrink: 0 }}>
                          <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: `conic-gradient(oklch(0.55 0.24 280) ${item.similarityScore * 3.6}deg, #f4f4f5 0deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'oklch(0.55 0.24 280)' }}>
                              {item.similarityScore}%
                            </div>
                          </div>
                          <p style={{ fontSize: '0.625rem', color: '#a1a1aa', marginTop: '4px' }}>match</p>
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#09090b', marginBottom: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</h3>
                          {item.symptoms?.length > 0 && (
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                              {item.symptoms.slice(0, 3).map(s => <span key={s} className="tag">{s}</span>)}
                            </div>
                          )}
                          <div style={{ display: 'flex', gap: '12px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
                            {item.status && item.status !== 'unknown' && <span style={{ textTransform: 'capitalize', color: '#71717a', fontWeight: 500 }}>{item.status}</span>}
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><TrendingUp size={12} /> {item.upvoteCount || 0}</span>
                          </div>
                        </div>
                        <ArrowRight size={16} style={{ color: '#d4d4d8', alignSelf: 'center', flexShrink: 0 }} />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}

            <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
              ⚕️ {results.disclaimer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AiSearchPage;

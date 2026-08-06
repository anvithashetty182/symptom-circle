import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { journalsApi, aiApi, reviewsApi } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import {
  ArrowLeft, Plus, Trash2, Calendar, Activity, Stethoscope,
  FlaskConical, HeartPulse, Pill, TrendingUp, FileText, Loader2,
  Sparkles, ChevronDown, ChevronUp, Globe, Lock, Share2, Brain,
  BarChart2, Smile, Meh, Frown, ShieldCheck, CheckCircle2, AlertTriangle,
  X, Send,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const MOOD_CONFIG = {
  great:    { color: 'oklch(0.47 0.12 150)', label: 'Great',    icon: Smile  },
  good:     { color: 'oklch(0.55 0.24 150)', label: 'Good',     icon: Smile  },
  neutral:  { color: 'oklch(0.55 0.24 45)',  label: 'Neutral',  icon: Meh    },
  bad:      { color: 'oklch(0.58 0.22 15)',  label: 'Bad',      icon: Frown  },
  terrible: { color: 'oklch(0.50 0.24 15)',  label: 'Terrible', icon: Frown  },
};

const ENTRY_TYPES = [
  { value: 'symptom',     label: 'Symptom Log',    icon: Activity,     color: 'oklch(0.55 0.24 280)' },
  { value: 'doctor_visit',label: 'Doctor Visit',   icon: Stethoscope,  color: 'oklch(0.47 0.12 150)' },
  { value: 'test',        label: 'Test / Lab',     icon: FlaskConical, color: 'oklch(0.58 0.22 15)'  },
  { value: 'diagnosis',   label: 'Diagnosis',      icon: HeartPulse,   color: 'oklch(0.50 0.24 15)'  },
  { value: 'treatment',   label: 'Treatment',      icon: Pill,         color: 'oklch(0.55 0.24 280)' },
  { value: 'recovery',    label: 'Recovery Note',  icon: TrendingUp,   color: 'oklch(0.47 0.12 150)' },
  { value: 'note',        label: 'General Note',   icon: FileText,     color: '#71717a'               },
];

const STATUS_META = {
  active:    { label: 'Active',    bg: 'oklch(0.97 0.02 280)', color: 'oklch(0.47 0.26 280)' },
  managing:  { label: 'Managing', bg: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)' },
  recovered: { label: 'Recovered',bg: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)' },
  chronic:   { label: 'Chronic',  bg: 'oklch(0.97 0.03 15)',  color: 'oklch(0.50 0.24 15)'  },
  ongoing:   { label: 'Ongoing',  bg: '#f4f4f5',              color: '#71717a'               },
};

const JournalDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [selectedType, setSelectedType] = useState('symptom');
  const [entryForm, setEntryForm] = useState({ title: '', description: '', date: new Date().toISOString().split('T')[0] });
  const [showSimilar, setShowSimilar] = useState(false);
  const [expandedEntries, setExpandedEntries] = useState({});
  const [showAiSummary, setShowAiSummary] = useState(false);
  const [showMoodChart, setShowMoodChart] = useState(false);

  // Doctor Review modal state
  const [showReviewRequestModal, setShowReviewRequestModal] = useState(false);
  const [patientNote, setPatientNote] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['journal', id],
    queryFn: () => journalsApi.getById(id),
  });

  const { data: reviewData } = useQuery({
    queryKey: ['journal-reviews', id],
    queryFn: () => reviewsApi.getJournalReviews(id),
  });

  const { data: similarData, isLoading: similarLoading, refetch: fetchSimilar } = useQuery({
    queryKey: ['similar-journeys', id],
    queryFn: () => journalsApi.getSimilar(id),
    enabled: false,
  });

  const { data: aiSummaryData, isLoading: aiSummaryLoading, refetch: fetchAiSummary } = useQuery({
    queryKey: ['ai-summary', id],
    queryFn: () => aiApi.getJourneySummary(id),
    enabled: false,
  });

  const aiSummary = aiSummaryData?.data?.data;
  const reviews = reviewData?.data?.data?.reviews || [];
  const latestReview = reviews[0];

  const addEntryMutation = useMutation({
    mutationFn: (entry) => journalsApi.addEntry(id, entry),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journal', id] });
      toast.success('Entry added to timeline');
      setShowAddEntry(false);
      setEntryForm({ title: '', description: '', date: new Date().toISOString().split('T')[0] });
    },
    onError: () => toast.error('Failed to add entry'),
  });

  const removeEntryMutation = useMutation({
    mutationFn: (entryId) => journalsApi.removeEntry(id, entryId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['journal', id] }); toast.success('Entry removed'); },
  });

  // Request review mutation
  const requestReviewMutation = useMutation({
    mutationFn: (data) => reviewsApi.requestReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journal', id] });
      queryClient.invalidateQueries({ queryKey: ['journal-reviews', id] });
      toast.success('Doctor review requested! Doctors will be notified.');
      setShowReviewRequestModal(false);
      setPatientNote('');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to request doctor review');
    },
  });

  const journal = data?.data?.data?.journal;
  const similar = similarData?.data?.data?.similar || [];

  if (isLoading) return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
      <div className="skeleton" style={{ height: '40px', width: '60%', borderRadius: '8px', marginBottom: '24px' }} />
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '14px', marginBottom: '12px' }} />)}
    </div>
  );

  if (!journal) return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px', textAlign: 'center' }}>
      <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Journal not found</h2>
      <Link to="/journals" className="btn btn-secondary">Back to journals</Link>
    </div>
  );

  const sm = STATUS_META[journal.status] || STATUS_META.ongoing;
  const entries = [...(journal.entries || [])].sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleAddEntry = () => {
    if (!entryForm.title || !entryForm.description) { toast.error('Title and description are required'); return; }
    addEntryMutation.mutate({ type: selectedType, ...entryForm });
  };

  const handleRequestReview = (e) => {
    e.preventDefault();
    requestReviewMutation.mutate({ journalId: id, patientNote });
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
      <Link to="/journals" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '28px' }}>
        <ArrowLeft size={15} /> All journals
      </Link>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b' }}>{journal.title}</h1>
              <span style={{ padding: '3px 12px', borderRadius: '999px', fontSize: '0.8125rem', fontWeight: 600, background: sm.bg, color: sm.color }}>{sm.label}</span>
              {journal.reviewStatus === 'pending' && (
                <span style={{ padding: '3px 12px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: 'oklch(0.97 0.03 45)', color: 'oklch(0.55 0.24 45)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Stethoscope size={12} /> Doctor Review Pending
                </span>
              )}
              {journal.reviewStatus === 'reviewed' && (
                <span style={{ padding: '3px 12px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={12} /> Doctor Reviewed ✓
                </span>
              )}
            </div>
            {journal.primarySymptoms?.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                {journal.primarySymptoms.map(s => <span key={s} className="tag">{s}</span>)}
              </div>
            )}
            <div style={{ display: 'flex', gap: '16px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={13} /> Started {format(new Date(journal.startDate || journal.createdAt), 'MMM d, yyyy')}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Activity size={13} /> {entries.length} entries</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>{journal.isPublic ? <><Globe size={13} /> Public</> : <><Lock size={13} /> Private</>}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {journal.reviewStatus === 'none' && user?.role === 'patient' && (
              <button
                onClick={() => setShowReviewRequestModal(true)}
                className="btn btn-primary"
                style={{ fontSize: '0.875rem', background: 'oklch(0.40 0.14 150)', borderColor: 'oklch(0.40 0.14 150)' }}
              >
                <Stethoscope size={15} /> Request Doctor Review
              </button>
            )}
            <button
              onClick={() => { setShowAiSummary(!showAiSummary); if (!showAiSummary) fetchAiSummary(); }}
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem' }}
            >
              <Brain size={15} /> AI Summary
            </button>
            <button
              onClick={() => { setShowSimilar(!showSimilar); if (!showSimilar) fetchSimilar(); }}
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem' }}
            >
              <Sparkles size={15} /> Similar
            </button>
            <button
              onClick={() => setShowMoodChart(!showMoodChart)}
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem' }}
            >
              <BarChart2 size={15} /> Mood Chart
            </button>
            <Link
              to={`/community/new?journalId=${id}&title=${encodeURIComponent(journal?.title || '')}`}
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem' }}
            >
              <Share2 size={15} /> Share to Community
            </Link>
            <button onClick={() => setShowAddEntry(!showAddEntry)} className="btn btn-primary" style={{ fontSize: '0.875rem' }}>
              <Plus size={15} /> Add entry
            </button>
          </div>
        </div>
      </motion.div>

      {/* Doctor Review Display Box */}
      {latestReview && latestReview.status === 'reviewed' && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '28px' }}>
          <div style={{
            background: 'linear-gradient(135deg, oklch(0.97 0.02 150), oklch(0.95 0.04 150))',
            border: '1.5px solid oklch(0.86 0.10 150 / 0.5)',
            borderRadius: '20px',
            padding: '24px 28px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={22} style={{ color: 'oklch(0.40 0.14 150)' }} />
                <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.15rem', fontWeight: 700, color: '#09090b' }}>
                  Verified Doctor Review
                </h3>
              </div>
              <span style={{ fontSize: '0.8rem', color: '#71717a', fontWeight: 500 }}>
                Reviewed by Dr. {latestReview.doctor?.name || 'Verified Specialist'}
              </span>
            </div>

            <div style={{ fontSize: '0.925rem', color: '#27272a', lineHeight: 1.65, marginBottom: '16px' }}>
              {latestReview.educationalNotes}
            </div>

            {latestReview.suggestedNextSteps?.length > 0 && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'oklch(0.40 0.14 150)', textTransform: 'uppercase', marginBottom: '4px' }}>Suggested Next Steps</div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {latestReview.suggestedNextSteps.map((step, idx) => (
                    <span key={idx} style={{ background: 'white', border: '1px solid oklch(0.86 0.10 150 / 0.4)', borderRadius: '8px', padding: '4px 10px', fontSize: '0.8125rem', color: '#3f3f46' }}>
                      ✓ {step}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {latestReview.recommendedSpecialistType && (
              <div style={{ fontSize: '0.85rem', color: '#3f3f46', marginTop: '8px' }}>
                <strong>Recommended Specialist:</strong> {latestReview.recommendedSpecialistType}
              </div>
            )}

            {latestReview.safetyWarnings?.length > 0 && (
              <div style={{ marginTop: '12px', background: 'oklch(0.97 0.03 45)', border: '1px solid oklch(0.88 0.08 45 / 0.4)', borderRadius: '10px', padding: '10px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'oklch(0.55 0.24 45)', fontWeight: 700, fontSize: '0.8rem', marginBottom: '2px' }}>
                  <AlertTriangle size={14} /> Important Safety Notes
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.8125rem', color: '#52525b' }}>
                  {latestReview.safetyWarnings.map((w, idx) => <li key={idx}>{w}</li>)}
                </ul>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* AI Summary Panel */}
      <AnimatePresence>
        {showAiSummary && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '20px' }}>
            <div style={{ background: 'linear-gradient(135deg, oklch(0.97 0.02 280), oklch(0.97 0.01 15))', border: '1.5px solid oklch(0.86 0.10 280 / 0.4)', borderRadius: '16px', padding: '22px 26px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <Brain size={20} style={{ color: 'oklch(0.55 0.24 280)' }} />
                <h3 style={{ fontWeight: 700, color: '#09090b', fontSize: '1rem' }}>AI Journey Summary</h3>
              </div>
              {aiSummaryLoading && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#71717a', fontSize: '0.9rem' }}>
                  <Loader2 size={16} className="animate-spin" /> Analyzing your journey...
                </div>
              )}
              {!aiSummaryLoading && !aiSummary && (
                <p style={{ color: '#71717a', fontSize: '0.9rem' }}>No AI summary available yet. Add more journal entries to generate insights.</p>
              )}
              {!aiSummaryLoading && aiSummary && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {aiSummary.summary && <p style={{ color: '#3f3f46', lineHeight: 1.7, fontSize: '0.9375rem' }}>{aiSummary.summary}</p>}
                  {aiSummary.keyInsights?.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'oklch(0.55 0.24 280)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Key Insights</div>
                      <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {aiSummary.keyInsights.map((insight, i) => (
                          <li key={i} style={{ color: '#52525b', fontSize: '0.875rem', lineHeight: 1.6 }}>{insight}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p style={{ fontSize: '0.75rem', color: '#a1a1aa', margin: 0 }}>⚕️ AI-generated insights — not medical advice.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mood Chart Panel */}
      <AnimatePresence>
        {showMoodChart && (() => {
          const moodEntries = (journal?.entries || []).filter(e => e.mood);
          const moodCounts = moodEntries.reduce((acc, e) => { acc[e.mood] = (acc[e.mood] || 0) + 1; return acc; }, {});
          const maxCount = Math.max(...Object.values(moodCounts), 1);
          return (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '20px' }}>
              <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '22px 26px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                  <BarChart2 size={18} style={{ color: 'oklch(0.55 0.24 280)' }} />
                  <h3 style={{ fontWeight: 700, color: '#09090b', fontSize: '1rem' }}>Mood Overview</h3>
                </div>
                {moodEntries.length === 0 ? (
                  <p style={{ color: '#a1a1aa', fontSize: '0.875rem' }}>No mood data recorded yet. Add entries with mood to see your chart.</p>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', height: '100px' }}>
                    {Object.entries(MOOD_CONFIG).map(([key, cfg]) => {
                      const count = moodCounts[key] || 0;
                      const pct = (count / maxCount) * 100;
                      return (
                        <div key={key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: cfg.color }}>{count}</div>
                          <div style={{ width: '100%', height: `${Math.max(pct, 4)}%`, background: cfg.color + '30', border: `1.5px solid ${cfg.color}`, borderRadius: '6px 6px 0 0', minHeight: '4px', transition: 'height 0.4s' }} />
                          <div style={{ fontSize: '0.7rem', color: '#71717a', textAlign: 'center' }}>{cfg.label}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Add Entry Panel */}
      <AnimatePresence>
        {showAddEntry && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '24px' }}>
            <div style={{ background: 'white', border: '1.5px solid oklch(0.86 0.10 280)', borderRadius: '16px', padding: '24px' }}>
              <h3 style={{ fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>Add Timeline Entry</h3>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {ENTRY_TYPES.map(({ value, label, icon: Icon, color }) => (
                  <button key={value} type="button" onClick={() => setSelectedType(value)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', border: `1.5px solid ${selectedType === value ? color : '#e4e4e7'}`, background: selectedType === value ? color + '18' : 'white', color: selectedType === value ? color : '#71717a', cursor: 'pointer', fontWeight: 500, fontSize: '0.8125rem', transition: 'all 0.15s' }}>
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input value={entryForm.title} onChange={e => setEntryForm(p => ({ ...p, title: e.target.value }))} placeholder="Entry title" className="input-base" />
                <textarea value={entryForm.description} onChange={e => setEntryForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe what happened..." className="input-base" rows={3} style={{ resize: 'vertical' }} />
                <input type="date" value={entryForm.date} onChange={e => setEntryForm(p => ({ ...p, date: e.target.value }))} className="input-base" />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <motion.button onClick={handleAddEntry} disabled={addEntryMutation.isPending} whileTap={{ scale: 0.97 }} className="btn btn-primary">
                  {addEntryMutation.isPending ? <><Loader2 size={15} /> Adding...</> : 'Add to timeline'}
                </motion.button>
                <button onClick={() => setShowAddEntry(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Similar Journeys Panel */}
      <AnimatePresence>
        {showSimilar && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '24px' }}>
            <div style={{ background: 'linear-gradient(135deg, oklch(0.97 0.02 280), oklch(0.97 0.03 15))', border: '1px solid oklch(0.86 0.10 280 / 0.3)', borderRadius: '16px', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <Sparkles size={18} style={{ color: 'oklch(0.55 0.24 280)' }} />
                <h3 style={{ fontWeight: 700, color: '#09090b', fontSize: '1rem' }}>Similar Community Journeys</h3>
              </div>
              {similarLoading && <div style={{ display: 'flex', gap: '12px' }}>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '80px', flex: 1, borderRadius: '10px' }} />)}</div>}
              {!similarLoading && similar.length === 0 && (
                <p style={{ color: '#71717a', fontSize: '0.9375rem' }}>No similar journeys found yet. This improves as more people join the community.</p>
              )}
              {!similarLoading && similar.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                  {similar.map((s, i) => (
                    <div key={i} style={{ background: 'white', borderRadius: '10px', padding: '14px', border: '1px solid #e4e4e7' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'oklch(0.55 0.24 280)' }}>{s.similarityScore}%</span>
                        <span style={{ fontSize: '0.75rem', color: '#a1a1aa', textTransform: 'capitalize' }}>{s.status}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {s.symptoms?.slice(0, 2).map(sym => <span key={sym} className="tag" style={{ fontSize: '0.75rem' }}>{sym}</span>)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: '12px' }}>⚕️ Community patterns only — not medical advice.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timeline */}
      <div style={{ position: 'relative' }}>
        {entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#a1a1aa' }}>
            <Activity size={40} style={{ margin: '0 auto 16px', color: '#d4d4d8' }} />
            <p style={{ fontWeight: 500 }}>No timeline entries yet.</p>
            <p style={{ fontSize: '0.875rem' }}>Click "Add entry" to start documenting your journey.</p>
          </div>
        ) : (
          <>
            <div style={{ position: 'absolute', left: '19px', top: '24px', bottom: '24px', width: '2px', background: '#e4e4e7', zIndex: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {entries.map((entry, i) => {
                const et = ENTRY_TYPES.find(t => t.value === entry.type) || ENTRY_TYPES[6];
                const expanded = expandedEntries[entry._id];
                return (
                  <motion.div key={entry._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} style={{ display: 'flex', gap: '16px', paddingBottom: '20px', position: 'relative' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'white', border: `2px solid ${et.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 1, boxShadow: '0 0 0 4px white' }}>
                      <et.icon size={18} style={{ color: et.color }} />
                    </div>
                    <div style={{ flex: 1, background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '16px 20px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: et.color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{et.label}</span>
                            <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{format(new Date(entry.date || entry.createdAt), 'MMM d, yyyy')}</span>
                          </div>
                          <h4 style={{ fontWeight: 700, color: '#09090b', marginBottom: expanded ? '8px' : 0 }}>{entry.title}</h4>
                          {expanded && <p style={{ color: '#71717a', lineHeight: 1.65, fontSize: '0.9375rem' }}>{entry.description}</p>}
                        </div>
                        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                          <button onClick={() => setExpandedEntries(p => ({ ...p, [entry._id]: !p[entry._id] }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#a1a1aa', padding: '4px' }}>
                            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                          <button onClick={() => removeEntryMutation.mutate(entry._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d4d4d8', padding: '4px' }}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Request Doctor Review Modal */}
      <AnimatePresence>
        {showReviewRequestModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(9, 9, 11, 0.5)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              zIndex: 100,
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{
                background: 'white',
                borderRadius: '24px',
                padding: '32px',
                maxWidth: '500px',
                width: '100%',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Stethoscope size={22} style={{ color: 'oklch(0.40 0.14 150)' }} />
                  <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b' }}>
                    Request Doctor Review
                  </h2>
                </div>
                <button
                  onClick={() => setShowReviewRequestModal(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717a' }}
                >
                  <X size={20} />
                </button>
              </div>

              <p style={{ color: '#52525b', fontSize: '0.875rem', marginBottom: '16px' }}>
                Submit this journal to verified doctors on Symptom Circle to receive educational insights, suggested next steps, and specialist recommendations.
              </p>

              <form onSubmit={handleRequestReview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#09090b', marginBottom: '6px' }}>
                    Notes for the reviewing doctor (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={patientNote}
                    onChange={(e) => setPatientNote(e.target.value)}
                    placeholder="e.g. I am concerned about the duration of my fatigue after exercise..."
                    className="input-base"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowReviewRequestModal(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={requestReviewMutation.isPending}
                    className="btn btn-primary"
                    style={{ background: 'oklch(0.40 0.14 150)', borderColor: 'oklch(0.40 0.14 150)' }}
                  >
                    <Send size={15} /> Submit Request
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JournalDetailPage;

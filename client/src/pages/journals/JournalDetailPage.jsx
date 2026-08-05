import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { journalsApi, aiApi } from '../../api';
import {
  ArrowLeft, Plus, Trash2, Calendar, Activity, Stethoscope,
  FlaskConical, HeartPulse, Pill, TrendingUp, FileText, Loader2,
  Sparkles, ChevronDown, ChevronUp, Globe, Lock,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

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
  const queryClient = useQueryClient();
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [selectedType, setSelectedType] = useState('symptom');
  const [entryForm, setEntryForm] = useState({ title: '', description: '', date: new Date().toISOString().split('T')[0] });
  const [showSimilar, setShowSimilar] = useState(false);
  const [expandedEntries, setExpandedEntries] = useState({});

  const { data, isLoading } = useQuery({
    queryKey: ['journal', id],
    queryFn: () => journalsApi.getById(id),
  });

  const { data: similarData, isLoading: similarLoading, refetch: fetchSimilar } = useQuery({
    queryKey: ['similar-journeys', id],
    queryFn: () => journalsApi.getSimilar(id),
    enabled: false,
  });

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

  const updateMutation = useMutation({
    mutationFn: (updates) => journalsApi.update(id, updates),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['journal', id] }); toast.success('Journal updated'); },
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
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => { setShowSimilar(!showSimilar); if (!showSimilar) fetchSimilar(); }}
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem' }}
            >
              <Sparkles size={15} /> Similar journeys
            </button>
            <button onClick={() => setShowAddEntry(!showAddEntry)} className="btn btn-primary" style={{ fontSize: '0.875rem' }}>
              <Plus size={15} /> Add entry
            </button>
          </div>
        </div>
      </motion.div>

      {/* Add Entry Panel */}
      <AnimatePresence>
        {showAddEntry && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '24px' }}>
            <div style={{ background: 'white', border: '1.5px solid oklch(0.86 0.10 280)', borderRadius: '16px', padding: '24px' }}>
              <h3 style={{ fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>Add Timeline Entry</h3>
              {/* Type selector */}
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
            {/* Vertical line */}
            <div style={{ position: 'absolute', left: '19px', top: '24px', bottom: '24px', width: '2px', background: '#e4e4e7', zIndex: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {entries.map((entry, i) => {
                const et = ENTRY_TYPES.find(t => t.value === entry.type) || ENTRY_TYPES[6];
                const expanded = expandedEntries[entry._id];
                return (
                  <motion.div key={entry._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} style={{ display: 'flex', gap: '16px', paddingBottom: '20px', position: 'relative' }}>
                    {/* Dot */}
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'white', border: `2px solid ${et.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 1, boxShadow: '0 0 0 4px white' }}>
                      <et.icon size={18} style={{ color: et.color }} />
                    </div>
                    {/* Card */}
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
    </div>
  );
};

export default JournalDetailPage;

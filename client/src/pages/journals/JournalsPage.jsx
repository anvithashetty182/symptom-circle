import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { journalsApi } from '../../api';
import { Plus, BookOpen, ArrowRight, Calendar, Activity } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_META = {
  active:    { label: 'Active',    bg: 'oklch(0.97 0.02 280)', color: 'oklch(0.47 0.26 280)' },
  managing:  { label: 'Managing', bg: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)' },
  recovered: { label: 'Recovered',bg: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)' },
  chronic:   { label: 'Chronic',  bg: 'oklch(0.97 0.03 15)',  color: 'oklch(0.50 0.24 15)'  },
  ongoing:   { label: 'Ongoing',  bg: '#f4f4f5',              color: '#71717a'               },
};

const JournalsPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['my-journals'],
    queryFn: () => journalsApi.getAll({ page: 1, limit: 20 }),
  });

  const journals = data?.data?.data?.journals || [];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 24px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '40px', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2.25rem', fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>My Journeys</h1>
          <p style={{ color: '#71717a', fontSize: '1rem' }}>Your personal health timeline. Private, chronological, and yours.</p>
        </div>
        <Link to="/journals/new" className="btn btn-primary">
          <Plus size={16} /> New journal
        </Link>
      </motion.div>

      {isLoading ? (
        <div style={{ display: 'grid', gap: '16px' }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '14px' }} />)}
        </div>
      ) : journals.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'white', border: '2px dashed #e4e4e7', borderRadius: '20px', padding: '80px 40px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'oklch(0.97 0.02 280)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <BookOpen size={32} style={{ color: 'oklch(0.55 0.24 280)' }} />
          </div>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b', marginBottom: '10px' }}>Start your health journey</h2>
          <p style={{ color: '#71717a', maxWidth: '400px', margin: '0 auto 28px', lineHeight: 1.7 }}>A journal helps you track symptoms, remember doctor visits, and share your experience with similar community members.</p>
          <Link to="/journals/new" className="btn btn-primary" style={{ padding: '12px 28px' }}>
            <Plus size={16} /> Create first journal
          </Link>
        </motion.div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {journals.map((j, i) => {
            const sm = STATUS_META[j.status] || STATUS_META.ongoing;
            return (
              <motion.div key={j._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -2 }}>
                <Link to={`/journals/${j._id}`} style={{ textDecoration: 'none', display: 'block' }}>
                  <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '24px 28px', display: 'flex', gap: '20px', alignItems: 'flex-start', transition: 'box-shadow 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.07)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <h3 style={{ fontWeight: 700, fontSize: '1.0625rem', color: '#09090b' }}>{j.title}</h3>
                        <span style={{ padding: '2px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, background: sm.bg, color: sm.color }}>{sm.label}</span>
                      </div>
                      {j.primarySymptoms?.length > 0 && (
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                          {j.primarySymptoms.slice(0, 4).map(s => (
                            <span key={s} className="tag">{s}</span>
                          ))}
                          {j.primarySymptoms.length > 4 && <span className="tag">+{j.primarySymptoms.length - 4}</span>}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '16px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Activity size={13} /> {j.entryCount || 0} entries</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={13} /> {format(new Date(j.createdAt), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                    <ArrowRight size={18} style={{ color: '#d4d4d8', marginTop: '2px' }} />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JournalsPage;

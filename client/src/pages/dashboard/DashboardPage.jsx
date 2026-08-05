import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { journalsApi, postsApi, statsApi } from '../../api';
import {
  BookOpen, Users, Plus, TrendingUp, ArrowRight,
  Heart, Calendar, Activity, Clock,
} from 'lucide-react';
import { format } from 'date-fns';

const stagger = (i) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: i * 0.08 } });

const STATUS_COLORS = {
  active: { bg: 'oklch(0.97 0.02 280)', text: 'oklch(0.47 0.26 280)', dot: 'oklch(0.55 0.24 280)' },
  managing: { bg: 'oklch(0.97 0.02 150)', text: 'oklch(0.40 0.24 150)', dot: 'oklch(0.47 0.12 150)' },
  recovered: { bg: 'oklch(0.97 0.02 150)', text: 'oklch(0.40 0.12 150)', dot: 'oklch(0.47 0.12 150)' },
  chronic: { bg: 'oklch(0.97 0.03 15)', text: 'oklch(0.50 0.24 15)', dot: 'oklch(0.58 0.22 15)' },
  ongoing: { bg: '#f4f4f5', text: '#71717a', dot: '#a1a1aa' },
};

const DashboardPage = () => {
  const { user } = useAuth();

  const { data: journalsData, isLoading: journalsLoading } = useQuery({
    queryKey: ['my-journals'],
    queryFn: () => journalsApi.getAll({ page: 1, limit: 4 }),
  });

  const { data: postsData } = useQuery({
    queryKey: ['community-posts-dashboard'],
    queryFn: () => postsApi.getAll({ page: 1, limit: 3, sortBy: 'createdAt', sortOrder: 'desc' }),
  });

  const { data: statsData } = useQuery({
    queryKey: ['public-stats'],
    queryFn: () => statsApi.getPublic(),
  });

  const journals = journalsData?.data?.data?.journals || [];
  const posts = postsData?.data?.data?.posts || [];
  const stats = statsData?.data?.data;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <motion.div {...stagger(0)} style={{ marginBottom: '40px' }}>
        <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: '#71717a', fontSize: '1rem' }}>Here's what's happening on your health journey today.</p>
      </motion.div>

      {/* Quick Stats */}
      {stats && (
        <motion.div {...stagger(1)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '40px' }}>
          {[
            { icon: Users, label: 'Community Members', value: stats.users?.toLocaleString() || '0', color: 'oklch(0.55 0.24 280)' },
            { icon: BookOpen, label: 'Active Journeys', value: stats.journeys?.toLocaleString() || '0', color: 'oklch(0.47 0.12 150)' },
            { icon: Heart, label: 'Recovery Stories', value: stats.recoveredJourneys?.toLocaleString() || '0', color: 'oklch(0.58 0.22 15)' },
          ].map((stat, i) => (
            <motion.div key={stat.label} whileHover={{ y: -2 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: stat.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={22} style={{ color: stat.color }} />
              </div>
              <div>
                <div style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b' }}>{stat.value}</div>
                <div style={{ fontSize: '0.8125rem', color: '#71717a', fontWeight: 500 }}>{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* My Journals */}
        <motion.div {...stagger(2)}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b' }}>My Journeys</h2>
            <Link to="/journals" style={{ fontSize: '0.875rem', color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {journalsLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '12px' }} />)}
            </div>
          ) : journals.length === 0 ? (
            <div style={{ background: 'white', border: '2px dashed #e4e4e7', borderRadius: '14px', padding: '40px', textAlign: 'center' }}>
              <BookOpen size={32} style={{ color: '#d4d4d8', margin: '0 auto 12px' }} />
              <p style={{ color: '#71717a', fontWeight: 500, marginBottom: '16px' }}>No journals yet</p>
              <Link to="/journals/new" className="btn btn-primary" style={{ fontSize: '0.875rem', padding: '8px 16px' }}>
                <Plus size={15} /> Start a journal
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {journals.map((j) => {
                const sc = STATUS_COLORS[j.status] || STATUS_COLORS.ongoing;
                return (
                  <Link key={j._id} to={`/journals/${j._id}`} style={{ textDecoration: 'none' }}>
                    <motion.div whileHover={{ x: 3 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, color: '#09090b', marginBottom: '4px', fontSize: '0.9375rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.title}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '999px', background: sc.bg, color: sc.text, fontWeight: 600, textTransform: 'capitalize' }}>{j.status}</span>
                          <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{j.entries?.length || 0} entries</span>
                        </div>
                      </div>
                      <ArrowRight size={14} style={{ color: '#a1a1aa', flexShrink: 0 }} />
                    </motion.div>
                  </Link>
                );
              })}
              <Link to="/journals/new" className="btn btn-secondary" style={{ fontSize: '0.875rem', marginTop: '4px', width: '100%' }}>
                <Plus size={15} /> New journal
              </Link>
            </div>
          )}
        </motion.div>

        {/* Community Posts */}
        <motion.div {...stagger(3)}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b' }}>Community</h2>
            <Link to="/community" style={{ fontSize: '0.875rem', color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {posts.length === 0 ? (
            <div style={{ background: 'white', border: '2px dashed #e4e4e7', borderRadius: '14px', padding: '40px', textAlign: 'center' }}>
              <Users size={32} style={{ color: '#d4d4d8', margin: '0 auto 12px' }} />
              <p style={{ color: '#71717a', fontWeight: 500, marginBottom: '16px' }}>No community posts yet</p>
              <Link to="/community/new" className="btn btn-primary" style={{ fontSize: '0.875rem', padding: '8px 16px' }}>
                <Plus size={15} /> Share your experience
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {posts.map((p) => (
                <Link key={p._id} to={`/community/${p._id}`} style={{ textDecoration: 'none' }}>
                  <motion.div whileHover={{ x: 3 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontWeight: 600, color: '#09090b', marginBottom: '6px', fontSize: '0.9375rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><TrendingUp size={12} /> {p.upvotes?.length || 0} votes</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> {format(new Date(p.createdAt), 'MMM d')}</span>
                    </div>
                  </motion.div>
                </Link>
              ))}
              <Link to="/community/new" className="btn btn-secondary" style={{ fontSize: '0.875rem', marginTop: '4px', width: '100%' }}>
                <Plus size={15} /> Share your experience
              </Link>
            </div>
          )}
        </motion.div>
      </div>

      {/* AI Search CTA */}
      <motion.div
        {...stagger(4)}
        style={{
          marginTop: '32px',
          background: 'linear-gradient(135deg, oklch(0.97 0.02 280), oklch(0.97 0.03 15))',
          border: '1px solid oklch(0.86 0.10 280 / 0.3)',
          borderRadius: '16px',
          padding: '28px 32px',
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>
            Find similar journeys with AI
          </h3>
          <p style={{ color: '#71717a', fontSize: '0.9375rem' }}>
            Describe your symptoms in plain language and find community members with similar experiences.
          </p>
        </div>
        <Link to="/ai-search" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
          <Activity size={16} /> Try AI Search
        </Link>
      </motion.div>
    </div>
  );
};

export default DashboardPage;

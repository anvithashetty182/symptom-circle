import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { journalsApi, postsApi, statsApi, notificationsApi } from '../../api';
import {
  BookOpen, Users, Plus, TrendingUp, ArrowRight,
  Heart, Calendar, Activity, Clock, Bookmark,
  Bell, Sparkles, Stethoscope, ShieldCheck, ChevronRight,
  FileText, Star, Award,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

const stagger = (i) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: i * 0.08 },
});

const STATUS_COLORS = {
  active:    { bg: 'oklch(0.97 0.02 280)', text: 'oklch(0.47 0.26 280)' },
  managing:  { bg: 'oklch(0.97 0.02 150)', text: 'oklch(0.40 0.12 150)' },
  recovered: { bg: 'oklch(0.95 0.05 150)', text: 'oklch(0.35 0.18 150)' },
  chronic:   { bg: 'oklch(0.97 0.03 15)',  text: 'oklch(0.50 0.24 15)'  },
  ongoing:   { bg: '#f4f4f5',              text: '#71717a'               },
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
};

/* ─── Patient Dashboard ─── */
const PatientDashboard = ({ user, journals, posts, stats, unreadCount, recoveryStories, savedPosts }) => (
  <>
    {/* Stats Row */}
    {stats && (
      <motion.div {...stagger(1)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {[
          { icon: Users,    label: 'Community Members',  value: stats.users?.toLocaleString() || '0',             color: 'oklch(0.55 0.24 280)' },
          { icon: BookOpen, label: 'Active Journeys',     value: stats.journeys?.toLocaleString() || '0',          color: 'oklch(0.47 0.12 150)' },
          { icon: Heart,    label: 'Recovery Stories',    value: stats.recoveredJourneys?.toLocaleString() || '0', color: 'oklch(0.58 0.22 15)'  },
          { icon: Bell,     label: 'Unread Notifications',value: String(unreadCount ?? 0),                         color: 'oklch(0.55 0.24 45)'  },
        ].map((s) => (
          <motion.div key={s.label} whileHover={{ y: -2 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <s.icon size={20} style={{ color: s.color }} />
            </div>
            <div>
              <div style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b', lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: '#71717a', fontWeight: 500, marginTop: '3px' }}>{s.label}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    )}

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
      {/* My Journals */}
      <motion.div {...stagger(2)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.125rem', fontWeight: 700, color: '#09090b' }}>My Journeys</h2>
          <Link to="/journals" style={{ fontSize: '0.8125rem', color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>View all <ArrowRight size={13} /></Link>
        </div>
        {journals.length === 0 ? (
          <div style={{ background: 'white', border: '2px dashed #e4e4e7', borderRadius: '14px', padding: '36px', textAlign: 'center' }}>
            <BookOpen size={28} style={{ color: '#d4d4d8', margin: '0 auto 10px' }} />
            <p style={{ color: '#71717a', fontWeight: 500, fontSize: '0.9rem', marginBottom: '14px' }}>No journals yet</p>
            <Link to="/journals/new" className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '8px 16px' }}><Plus size={14} /> Start a journal</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {journals.slice(0, 4).map((j) => {
              const sc = STATUS_COLORS[j.status] || STATUS_COLORS.ongoing;
              return (
                <Link key={j._id} to={`/journals/${j._id}`} style={{ textDecoration: 'none' }}>
                  <motion.div whileHover={{ x: 3 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: '#09090b', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '4px' }}>{j.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.7rem', padding: '2px 7px', borderRadius: '999px', background: sc.bg, color: sc.text, fontWeight: 600, textTransform: 'capitalize' }}>{j.status}</span>
                        <span style={{ fontSize: '0.7rem', color: '#a1a1aa' }}>{j.entries?.length || j.entryCount || 0} entries</span>
                      </div>
                    </div>
                    <ChevronRight size={13} style={{ color: '#d4d4d8', flexShrink: 0 }} />
                  </motion.div>
                </Link>
              );
            })}
            <Link to="/journals/new" className="btn btn-secondary" style={{ fontSize: '0.8125rem', marginTop: '4px' }}><Plus size={14} /> New journal</Link>
          </div>
        )}
      </motion.div>

      {/* Community Posts */}
      <motion.div {...stagger(3)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.125rem', fontWeight: 700, color: '#09090b' }}>Recent Community</h2>
          <Link to="/community" style={{ fontSize: '0.8125rem', color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>View all <ArrowRight size={13} /></Link>
        </div>
        {posts.length === 0 ? (
          <div style={{ background: 'white', border: '2px dashed #e4e4e7', borderRadius: '14px', padding: '36px', textAlign: 'center' }}>
            <Users size={28} style={{ color: '#d4d4d8', margin: '0 auto 10px' }} />
            <p style={{ color: '#71717a', fontWeight: 500, fontSize: '0.9rem', marginBottom: '14px' }}>No posts yet</p>
            <Link to="/community/new" className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '8px 16px' }}><Plus size={14} /> Share experience</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {posts.slice(0, 4).map((p) => (
              <Link key={p._id} to={`/community/${p._id}`} style={{ textDecoration: 'none' }}>
                <motion.div whileHover={{ x: 3 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '12px 16px' }}>
                  <div style={{ fontWeight: 600, color: '#09090b', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '5px' }}>{p.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.7rem', color: '#a1a1aa' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><TrendingUp size={11} /> {p.upvotes?.length || 0}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={11} /> {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}</span>
                    {p.author?.role === 'doctor' && <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'oklch(0.47 0.12 150)', fontWeight: 600 }}><Stethoscope size={11} /> Doctor</span>}
                  </div>
                </motion.div>
              </Link>
            ))}
            <Link to="/community/new" className="btn btn-secondary" style={{ fontSize: '0.8125rem', marginTop: '4px' }}><Plus size={14} /> Share your experience</Link>
          </div>
        )}
      </motion.div>
    </div>

    {/* Saved Posts Widget */}
    {savedPosts?.length > 0 && (
      <motion.div {...stagger(4)} style={{ marginBottom: '24px' }}>
        <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bookmark size={17} style={{ color: 'oklch(0.55 0.24 280)' }} />
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.0625rem', fontWeight: 700, color: '#09090b' }}>Saved Posts</h2>
            </div>
            <Link to="/saved" style={{ fontSize: '0.8125rem', color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>View all <ArrowRight size={13} /></Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
            {savedPosts.slice(0, 4).map((p) => (
              <Link key={p._id} to={`/community/${p._id}`} style={{ textDecoration: 'none' }}>
                <motion.div whileHover={{ y: -1 }} style={{ border: '1px solid #e4e4e7', borderRadius: '10px', padding: '12px 14px' }}>
                  <div style={{ fontWeight: 600, color: '#09090b', fontSize: '0.875rem', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{p.category}</div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </motion.div>
    )}

    {/* Recovery Stories */}
    {recoveryStories?.length > 0 && (
      <motion.div {...stagger(5)} style={{ marginBottom: '24px' }}>
        <div style={{ background: 'linear-gradient(135deg, oklch(0.97 0.03 150), oklch(0.97 0.01 280))', border: '1px solid oklch(0.88 0.08 150 / 0.4)', borderRadius: '16px', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Award size={18} style={{ color: 'oklch(0.47 0.12 150)' }} />
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.0625rem', fontWeight: 700, color: '#09090b' }}>Recovery Stories</h2>
          </div>
          <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
            {recoveryStories.slice(0, 5).map((s, i) => (
              <motion.div key={i} whileHover={{ y: -2 }} style={{ minWidth: '180px', background: 'white', borderRadius: '12px', padding: '14px', border: '1px solid #e4e4e7', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'oklch(0.97 0.03 150)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Heart size={13} style={{ color: 'oklch(0.47 0.12 150)' }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'oklch(0.35 0.18 150)' }}>Recovered ✓</span>
                </div>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#09090b', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</div>
                <div style={{ fontSize: '0.7rem', color: '#a1a1aa' }}>{s.duration || 'Journey complete'}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    )}

    {/* AI Search CTA */}
    <motion.div {...stagger(6)} style={{ background: 'linear-gradient(135deg, oklch(0.97 0.02 280), oklch(0.97 0.03 15))', border: '1px solid oklch(0.86 0.10 280 / 0.3)', borderRadius: '16px', padding: '24px 28px', display: 'flex', alignItems: 'center', gap: '20px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <div>
        <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.125rem', fontWeight: 700, color: '#09090b', marginBottom: '5px' }}>Find similar journeys with AI</h3>
        <p style={{ color: '#71717a', fontSize: '0.9rem' }}>Describe your symptoms and discover community members with similar experiences.</p>
      </div>
      <Link to="/ai-search" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}><Sparkles size={15} /> Try AI Search</Link>
    </motion.div>
  </>
);

/* ─── Doctor Dashboard ─── */
const DoctorDashboard = ({ user, posts, stats }) => (
  <>
    <motion.div {...stagger(1)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px', marginBottom: '32px' }}>
      {[
        { icon: Users,      label: 'Total Patients',    value: stats?.users?.toLocaleString() || '0',            color: 'oklch(0.47 0.12 150)' },
        { icon: BookOpen,   label: 'Active Journeys',   value: stats?.journeys?.toLocaleString() || '0',         color: 'oklch(0.55 0.24 280)' },
        { icon: Heart,      label: 'Recovery Stories',  value: stats?.recoveredJourneys?.toLocaleString() || '0',color: 'oklch(0.47 0.12 150)' },
        { icon: FileText,   label: 'Community Posts',   value: stats?.posts?.toLocaleString() || '0',            color: 'oklch(0.58 0.22 15)'  },
      ].map((s) => (
        <motion.div key={s.label} whileHover={{ y: -2 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <s.icon size={20} style={{ color: s.color }} />
          </div>
          <div>
            <div style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b', lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: '0.75rem', color: '#71717a', fontWeight: 500, marginTop: '3px' }}>{s.label}</div>
          </div>
        </motion.div>
      ))}
    </motion.div>

    {/* Doctor CTA Card */}
    <motion.div {...stagger(2)} style={{ background: 'linear-gradient(135deg, oklch(0.97 0.02 150), oklch(0.95 0.04 150))', border: '1.5px solid oklch(0.88 0.08 150)', borderRadius: '16px', padding: '24px 28px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '20px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'oklch(0.47 0.12 150)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stethoscope size={26} style={{ color: 'white' }} />
        </div>
        <div>
          <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.125rem', fontWeight: 700, color: '#09090b', marginBottom: '4px' }}>Share Medical Insights</h3>
          <p style={{ color: '#71717a', fontSize: '0.875rem' }}>Your verified posts are pinned and highlighted for the community.</p>
        </div>
      </div>
      <Link to="/community/new" className="btn btn-primary" style={{ whiteSpace: 'nowrap', background: 'oklch(0.47 0.12 150)' }}><Plus size={15} /> Write Educational Post</Link>
    </motion.div>

    {/* Recent Community */}
    <motion.div {...stagger(3)}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.125rem', fontWeight: 700, color: '#09090b' }}>Recent Patient Discussions</h2>
        <Link to="/community" style={{ fontSize: '0.8125rem', color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>View all <ArrowRight size={13} /></Link>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {posts.slice(0, 5).map((p) => (
          <Link key={p._id} to={`/community/${p._id}`} style={{ textDecoration: 'none' }}>
            <motion.div whileHover={{ x: 3 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: '#09090b', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '4px' }}>{p.title}</div>
                <div style={{ display: 'flex', gap: '10px', fontSize: '0.7rem', color: '#a1a1aa' }}>
                  <span>{p.category}</span>
                  <span>·</span>
                  <span>{p.upvotes?.length || 0} votes</span>
                  <span>·</span>
                  <span>{formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
              <ChevronRight size={14} style={{ color: '#d4d4d8' }} />
            </motion.div>
          </Link>
        ))}
      </div>
    </motion.div>
  </>
);

/* ─── Main Component ─── */
const DashboardPage = () => {
  const { user } = useAuth();
  const isDoctor = user?.role === 'doctor';
  const isAdmin  = user?.role === 'admin';

  const { data: journalsData, isLoading: journalsLoading } = useQuery({
    queryKey: ['my-journals'],
    queryFn: () => journalsApi.getAll({ page: 1, limit: 6 }),
    enabled: !isDoctor && !isAdmin,
  });

  const { data: postsData } = useQuery({
    queryKey: ['community-posts-dashboard'],
    queryFn: () => postsApi.getAll({ page: 1, limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
  });

  const { data: statsData } = useQuery({
    queryKey: ['public-stats'],
    queryFn: () => statsApi.getPublic(),
  });

  const { data: notifData } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: () => notificationsApi.getAll({ page: 1, limit: 1 }),
    enabled: !isDoctor && !isAdmin,
  });

  const { data: savedData } = useQuery({
    queryKey: ['saved-posts-dash'],
    queryFn: () => postsApi.getSaved({ page: 1, limit: 4 }),
    enabled: !isDoctor && !isAdmin,
  });

  const { data: recoveryData } = useQuery({
    queryKey: ['recovery-stories'],
    queryFn: () => statsApi.getRecoveryStories(),
    enabled: !isDoctor && !isAdmin,
  });

  const journals       = journalsData?.data?.data?.journals || [];
  const posts          = postsData?.data?.data?.posts || [];
  const stats          = statsData?.data?.data;
  const unreadCount    = notifData?.data?.data?.unreadCount ?? 0;
  const savedPosts     = savedData?.data?.data?.posts || [];
  const recoveryStories= recoveryData?.data?.data?.stories || [];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <motion.div {...stagger(0)} style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b' }}>
                Good {greeting()}, {user?.name?.split(' ')[0]} 👋
              </h1>
              {isDoctor && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)', border: '1px solid oklch(0.88 0.08 150)', borderRadius: '999px', padding: '3px 10px', fontSize: '0.75rem', fontWeight: 700 }}>
                  <ShieldCheck size={13} /> Verified Doctor
                </span>
              )}
            </div>
            <p style={{ color: '#71717a', fontSize: '1rem' }}>
              {isDoctor ? "Here's the latest from the patient community."
                : isAdmin  ? 'Platform overview and moderation queue.'
                : "Here's what's happening on your health journey today."}
            </p>
          </div>
          {isAdmin && (
            <Link to="/admin" className="btn btn-primary" style={{ fontSize: '0.875rem' }}><ShieldCheck size={15} /> Admin Panel</Link>
          )}
        </div>
      </motion.div>

      {/* Role-Aware Body */}
      {isDoctor ? (
        <DoctorDashboard user={user} posts={posts} stats={stats} />
      ) : isAdmin ? (
        <motion.div {...stagger(1)} style={{ background: 'linear-gradient(135deg, oklch(0.97 0.03 15), oklch(0.97 0.02 280))', border: '1.5px solid oklch(0.88 0.08 15)', borderRadius: '16px', padding: '32px', textAlign: 'center' }}>
          <ShieldCheck size={40} style={{ color: 'oklch(0.50 0.24 15)', margin: '0 auto 14px' }} />
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>Admin Control Panel</h2>
          <p style={{ color: '#71717a', marginBottom: '20px' }}>Manage users, verify doctors, and resolve reports.</p>
          <Link to="/admin" className="btn btn-primary">Go to Admin Dashboard</Link>
        </motion.div>
      ) : (
        <PatientDashboard
          user={user}
          journals={journals}
          posts={posts}
          stats={stats}
          unreadCount={unreadCount}
          recoveryStories={recoveryStories}
          savedPosts={savedPosts}
        />
      )}
    </div>
  );
};

export default DashboardPage;

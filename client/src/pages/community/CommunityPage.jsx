import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { postsApi, statsApi } from '../../api';
import {
  Search, Plus, TrendingUp, MessageCircle, Clock, ChevronUp,
  Bookmark, BookmarkCheck, Users, Sparkles, Pin, Star,
  BadgeCheck, Flame, ArrowUpRight, Shield,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

// ─── Constants ───────────────────────────────────────────────────────────────
const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'symptom_question', label: 'Questions' },
  { value: 'recovery_story', label: 'Recovery' },
  { value: 'doctor_experience', label: 'Doctor Insights' },
  { value: 'treatment_experience', label: 'Treatment' },
  { value: 'seeking_similar', label: 'Find Similar' },
  { value: 'general', label: 'General' },
];

const STATUS_FILTERS = [
  { value: '', label: 'All Status' },
  { value: 'recovered', label: '✅ Recovered' },
  { value: 'managing', label: '🔄 Managing' },
  { value: 'chronic', label: '🩺 Chronic' },
  { value: 'ongoing', label: '🔍 Ongoing' },
];

const SORT_OPTIONS = [
  { value: 'trending', label: '🔥 Trending', icon: Flame },
  { value: 'newest', label: '🕐 Newest', icon: Clock },
  { value: 'top', label: '⬆️ Top Voted', icon: ChevronUp },
];

const STATUS_COLORS = {
  recovered: { bg: 'oklch(0.96 0.04 150)', color: 'oklch(0.38 0.15 150)' },
  managing:  { bg: 'oklch(0.96 0.04 220)', color: 'oklch(0.40 0.15 220)' },
  chronic:   { bg: 'oklch(0.97 0.03 15)',  color: 'oklch(0.48 0.22 15)'  },
  ongoing:   { bg: '#f4f4f5',              color: '#71717a'               },
  active:    { bg: 'oklch(0.97 0.02 280)', color: 'oklch(0.47 0.26 280)' },
  unknown:   { bg: '#f4f4f5',              color: '#71717a'               },
};

// ─── PostCard ────────────────────────────────────────────────────────────────
const PostCard = ({ post, onVote, onSave, savedIds, featured = false, pinned = false }) => {
  const isSaved = savedIds.has(post._id);
  const authorName = post.isAnonymous ? 'Anonymous' : (post.author?.name || 'Community member');
  const isDoctor = post.author?.role === 'doctor';
  const sc = STATUS_COLORS[post.status] || STATUS_COLORS.unknown;
  const catLabel = post.category?.replace(/_/g, ' ') || 'general';
  const voteCount = post.upvoteCount ?? post.upvotes?.length ?? 0;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      style={{
        background: featured ? 'linear-gradient(135deg, oklch(0.98 0.01 280), white)' : 'white',
        border: `1.5px solid ${featured ? 'oklch(0.88 0.08 280)' : pinned ? 'oklch(0.86 0.10 280 / 0.5)' : '#e4e4e7'}`,
        borderRadius: '16px',
        padding: '20px 22px',
        transition: 'box-shadow 0.2s',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.07)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      {/* Featured/Pinned ribbon */}
      {(featured || pinned) && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: featured ? 'linear-gradient(90deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))' : 'oklch(0.55 0.24 280)' }} />
      )}

      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        {/* Vote column */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flexShrink: 0, paddingTop: '2px' }}>
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={() => onVote(post._id, 'upvote')}
            style={{
              background: post.userUpvoted ? 'oklch(0.97 0.02 280)' : 'none',
              border: 'none', borderRadius: '6px', cursor: 'pointer', padding: '5px',
              color: post.userUpvoted ? 'oklch(0.55 0.24 280)' : '#a1a1aa',
            }}
          >
            <ChevronUp size={20} />
          </motion.button>
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#3f3f46', minWidth: '24px', textAlign: 'center' }}>
            {voteCount}
          </span>
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Badges row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
            {pinned && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.6875rem', fontWeight: 700, padding: '2px 7px', borderRadius: '999px', background: 'oklch(0.97 0.02 280)', color: 'oklch(0.47 0.26 280)' }}>
                <Pin size={10} /> PINNED
              </span>
            )}
            {featured && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.6875rem', fontWeight: 700, padding: '2px 7px', borderRadius: '999px', background: 'oklch(0.97 0.03 55)', color: 'oklch(0.48 0.18 55)' }}>
                <Star size={10} /> FEATURED
              </span>
            )}
            <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: '#f4f4f5', color: '#71717a', textTransform: 'capitalize' }}>
              {catLabel}
            </span>
            {post.status && post.status !== 'unknown' && (
              <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: sc.bg, color: sc.color, textTransform: 'capitalize' }}>
                {post.status}
              </span>
            )}
          </div>

          {/* Title */}
          <Link to={`/community/${post._id}`} style={{ textDecoration: 'none' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#09090b', marginBottom: '8px', lineHeight: 1.45 }}>
              {post.title}
            </h3>
          </Link>

          {/* Symptom tags */}
          {post.symptoms?.length > 0 && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
              {post.symptoms.slice(0, 4).map(s => (
                <span key={s} className="tag">{s}</span>
              ))}
              {post.symptoms.length > 4 && <span className="tag">+{post.symptoms.length - 4}</span>}
            </div>
          )}

          {/* Meta row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
            {/* Author with doctor badge */}
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 500, color: '#71717a' }}>
              {isDoctor && !post.isAnonymous && (
                <BadgeCheck size={13} style={{ color: 'oklch(0.47 0.15 220)', flexShrink: 0 }} />
              )}
              {authorName}
            </span>

            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <MessageCircle size={13} /> {post.commentCount || 0}
            </span>

            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={13} /> {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </span>

            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={() => onSave(post._id)}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: isSaved ? 'oklch(0.55 0.24 280)' : '#d4d4d8', display: 'flex', padding: '2px' }}
            >
              {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const CommunitySidebar = ({ stats, onStatusFilter, activeStatus }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
    {/* Stats card */}
    {stats && (
      <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '20px' }}>
        <h3 style={{ fontWeight: 700, color: '#09090b', marginBottom: '14px', fontSize: '0.9375rem' }}>Community Stats</h3>
        {[
          { label: 'Members', value: stats.users?.toLocaleString() || '0', icon: Users, color: 'oklch(0.55 0.24 280)' },
          { label: 'Active Journeys', value: stats.journeys?.toLocaleString() || '0', icon: TrendingUp, color: 'oklch(0.47 0.12 150)' },
          { label: 'Recovery Stories', value: stats.recoveredJourneys?.toLocaleString() || '0', icon: Star, color: 'oklch(0.58 0.22 15)' },
        ].map(s => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid #f4f4f5' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <s.icon size={14} style={{ color: s.color }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#09090b' }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>
    )}

    {/* Filter by status */}
    <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '20px' }}>
      <h3 style={{ fontWeight: 700, color: '#09090b', marginBottom: '12px', fontSize: '0.9375rem' }}>Filter by Status</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {STATUS_FILTERS.map(sf => (
          <button
            key={sf.value}
            onClick={() => onStatusFilter(sf.value)}
            style={{
              display: 'block', width: '100%', textAlign: 'left',
              padding: '8px 12px', borderRadius: '8px', border: 'none',
              background: activeStatus === sf.value ? 'oklch(0.97 0.02 280)' : 'transparent',
              color: activeStatus === sf.value ? 'oklch(0.47 0.26 280)' : '#71717a',
              cursor: 'pointer', fontWeight: activeStatus === sf.value ? 600 : 400,
              fontSize: '0.875rem', transition: 'all 0.15s',
            }}
          >
            {sf.label}
          </button>
        ))}
      </div>
    </div>

    {/* AI Search CTA */}
    <div style={{ background: 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))', borderRadius: '14px', padding: '20px' }}>
      <Sparkles size={20} style={{ color: 'white', marginBottom: '10px' }} />
      <h3 style={{ fontWeight: 700, color: 'white', marginBottom: '6px', fontSize: '0.9375rem' }}>AI Similarity Search</h3>
      <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8125rem', lineHeight: 1.6, marginBottom: '14px' }}>
        Describe your symptoms in plain language. Find people with similar journeys.
      </p>
      <Link
        to="/ai-search"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: '8px', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600, backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.3)' }}
      >
        Try AI Search <ArrowUpRight size={14} />
      </Link>
    </div>

    {/* Doctor note */}
    <div style={{ background: 'oklch(0.97 0.02 280)', border: '1px solid oklch(0.88 0.08 280)', borderRadius: '14px', padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <Shield size={15} style={{ color: 'oklch(0.47 0.26 280)' }} />
        <span style={{ fontWeight: 700, color: 'oklch(0.47 0.26 280)', fontSize: '0.875rem' }}>Community Guidelines</span>
      </div>
      <p style={{ fontSize: '0.8125rem', color: 'oklch(0.47 0.26 280)', lineHeight: 1.6 }}>
        Share experiences only. Never diagnose or prescribe. Always consult a healthcare professional.
      </p>
    </div>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const CommunityPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('trending');
  const [savedIds, setSavedIds] = useState(new Set());
  const [page, setPage] = useState(1);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['posts', { page, search, category, status, sortBy }],
    queryFn: () => postsApi.getAll({ page, limit: 15, search, category, status: status || undefined, sortBy }),
    keepPreviousData: true,
  });

  const { data: statsData } = useQuery({
    queryKey: ['public-stats'],
    queryFn: () => statsApi.getPublic(),
    staleTime: 5 * 60 * 1000,
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, voteType }) => postsApi.vote(id, voteType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
    onError: () => toast.error('Please log in to vote'),
  });

  const saveMutation = useMutation({
    mutationFn: (postId) => postsApi.toggleSave(postId),
    onSuccess: (res, postId) => {
      setSavedIds(prev => {
        const next = new Set(prev);
        if (res.data.data.saved) next.add(postId);
        else next.delete(postId);
        return next;
      });
      toast.success(res.data.data.saved ? 'Saved to bookmarks' : 'Removed from bookmarks');
    },
  });

  const posts = data?.data?.data?.posts || [];
  const pagination = data?.data?.pagination;
  const stats = statsData?.data?.data;

  // Separate pinned + featured from regular
  const pinnedPosts = posts.filter(p => p.isPinned);
  const featuredPosts = posts.filter(p => p.isFeatured && !p.isPinned);
  const regularPosts = posts.filter(p => !p.isPinned && !p.isFeatured);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchParams(search ? { search } : {});
  };

  const handleStatusFilter = (val) => {
    setStatus(val);
    setPage(1);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2.25rem', fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>Community</h1>
            <p style={{ color: '#71717a' }}>Real patient experiences. Anonymous-friendly. AI-connected.</p>
          </div>
          <Link to="/community/new" className="btn btn-primary"><Plus size={16} /> Share experience</Link>
        </div>
      </motion.div>

      {/* Search + Sort Bar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <form onSubmit={handleSearch} style={{ flex: 1, minWidth: '250px', display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#a1a1aa' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search symptoms, experiences..."
              className="input-base"
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <button type="submit" className="btn btn-secondary" style={{ padding: '10px 16px' }}>
            <Search size={15} />
          </button>
        </form>

        {/* Sort */}
        <div style={{ display: 'flex', gap: '4px', background: '#f4f4f5', borderRadius: '10px', padding: '3px' }}>
          {SORT_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => { setSortBy(value); setPage(1); }}
              style={{
                padding: '6px 12px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                background: sortBy === value ? 'white' : 'transparent',
                color: sortBy === value ? '#09090b' : '#71717a',
                fontWeight: sortBy === value ? 600 : 400,
                fontSize: '0.8125rem',
                boxShadow: sortBy === value ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Category filter */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '32px' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => { setCategory(cat.value); setPage(1); }}
            style={{
              padding: '7px 14px', borderRadius: '999px', cursor: 'pointer', whiteSpace: 'nowrap',
              border: `1.5px solid ${category === cat.value ? 'oklch(0.55 0.24 280)' : '#e4e4e7'}`,
              background: category === cat.value ? 'oklch(0.97 0.02 280)' : 'white',
              color: category === cat.value ? 'oklch(0.47 0.26 280)' : '#71717a',
              fontSize: '0.8125rem', fontWeight: 500, transition: 'all 0.15s',
            }}
          >
            {cat.label}
          </button>
        ))}
      </motion.div>

      {/* 2-col layout: feed + sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '28px', alignItems: 'start' }}>
        {/* Feed */}
        <div>
          {isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '130px', borderRadius: '16px' }} />)}
            </div>
          ) : posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', background: 'white', border: '2px dashed #e4e4e7', borderRadius: '20px' }}>
              <Users size={48} style={{ color: '#d4d4d8', margin: '0 auto 16px' }} />
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>No posts found</h2>
              <p style={{ color: '#71717a', marginBottom: '24px' }}>Be the first to share your experience here.</p>
              <Link to="/community/new" className="btn btn-primary"><Plus size={15} /> Share your experience</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <AnimatePresence mode="wait">
                {/* Pinned posts */}
                {pinnedPosts.map((post, i) => (
                  <motion.div key={`pin-${post._id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                    <PostCard post={post} onVote={(id, vt) => voteMutation.mutate({ id, voteType: vt })} onSave={id => saveMutation.mutate(id)} savedIds={savedIds} pinned />
                  </motion.div>
                ))}

                {/* Featured posts */}
                {featuredPosts.map((post, i) => (
                  <motion.div key={`feat-${post._id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (pinnedPosts.length + i) * 0.04 }}>
                    <PostCard post={post} onVote={(id, vt) => voteMutation.mutate({ id, voteType: vt })} onSave={id => saveMutation.mutate(id)} savedIds={savedIds} featured />
                  </motion.div>
                ))}

                {/* Regular posts */}
                {regularPosts.map((post, i) => (
                  <motion.div key={post._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (pinnedPosts.length + featuredPosts.length + i) * 0.04 }}>
                    <PostCard post={post} onVote={(id, vt) => voteMutation.mutate({ id, voteType: vt })} onSave={id => saveMutation.mutate(id)} savedIds={savedIds} />
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px' }}>
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={!pagination.hasPrevPage} className="btn btn-secondary" style={{ padding: '8px 16px', opacity: pagination.hasPrevPage ? 1 : 0.4 }}>← Previous</button>
                  <span style={{ display: 'flex', alignItems: 'center', padding: '0 16px', color: '#71717a', fontSize: '0.875rem' }}>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button onClick={() => setPage(p => p+1)} disabled={!pagination.hasNextPage} className="btn btn-secondary" style={{ padding: '8px 16px', opacity: pagination.hasNextPage ? 1 : 0.4 }}>Next →</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} style={{ position: 'sticky', top: '84px' }}>
          <CommunitySidebar stats={stats} onStatusFilter={handleStatusFilter} activeStatus={status} />
        </motion.div>
      </div>
    </div>
  );
};

export default CommunityPage;

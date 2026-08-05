import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { postsApi } from '../../api';
import {
  Search, Filter, Plus, TrendingUp, MessageCircle, Clock, Heart,
  ChevronUp, Bookmark, BookmarkCheck, Users, AlertCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'symptom_question', label: 'Symptom Questions' },
  { value: 'recovery_story', label: 'Recovery Stories' },
  { value: 'doctor_experience', label: 'Doctor Experiences' },
  { value: 'treatment_experience', label: 'Treatment Experiences' },
  { value: 'seeking_similar', label: 'Seeking Similar' },
];

const PostCard = ({ post, onVote, onSave, savedIds }) => {
  const isSaved = savedIds.has(post._id);
  const formatLabel = (cat) => cat?.replace(/_/g, ' ') || 'General';

  return (
    <motion.div whileHover={{ y: -2 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '20px 22px', transition: 'box-shadow 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.06)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        {/* Vote column */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flexShrink: 0, paddingTop: '2px' }}>
          <motion.button whileTap={{ scale: 0.8 }} onClick={() => onVote(post._id, 'upvote')} style={{ background: post.userUpvoted ? 'oklch(0.97 0.02 280)' : 'none', border: 'none', borderRadius: '6px', cursor: 'pointer', padding: '4px', color: post.userUpvoted ? 'oklch(0.55 0.24 280)' : '#a1a1aa' }}>
            <ChevronUp size={20} />
          </motion.button>
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#3f3f46', minWidth: '24px', textAlign: 'center' }}>{post.upvotes?.length || post.upvoteCount || 0}</span>
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: '#f4f4f5', color: '#71717a', textTransform: 'capitalize' }}>
              {formatLabel(post.category)}
            </span>
            {post.status && post.status !== 'unknown' && (
              <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)', textTransform: 'capitalize' }}>
                {post.status}
              </span>
            )}
          </div>

          <Link to={`/community/${post._id}`} style={{ textDecoration: 'none' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#09090b', marginBottom: '8px', lineHeight: 1.4 }}>{post.title}</h3>
          </Link>

          {post.symptoms?.length > 0 && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
              {post.symptoms.slice(0, 3).map(s => <span key={s} className="tag">{s}</span>)}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
            <span style={{ fontWeight: 500, color: '#71717a' }}>
              {post.isAnonymous ? 'Anonymous' : post.author?.name}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MessageCircle size={13} /> {post.commentCount || 0}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={13} /> {format(new Date(post.createdAt), 'MMM d')}
            </span>
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => onSave(post._id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: isSaved ? 'oklch(0.55 0.24 280)' : '#d4d4d8', display: 'flex', padding: '2px' }}>
              {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const CommunityPage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [savedIds, setSavedIds] = useState(new Set());
  const [page, setPage] = useState(1);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['posts', { page, search, category }],
    queryFn: () => postsApi.getAll({ page, limit: 15, search, category }),
    keepPreviousData: true,
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, voteType }) => postsApi.vote(id, voteType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
    onError: () => toast.error('Login to vote'),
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
    },
  });

  const posts = data?.data?.data?.posts || [];
  const pagination = data?.data?.pagination;

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchParams(search ? { search } : {});
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2.25rem', fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>Community</h1>
            <p style={{ color: '#71717a' }}>Anonymous health experiences from people just like you.</p>
          </div>
          <Link to="/community/new" className="btn btn-primary"><Plus size={16} /> Share experience</Link>
        </div>
      </motion.div>

      {/* Search + Filter */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <form onSubmit={handleSearch} style={{ flex: 1, minWidth: '250px', display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#a1a1aa' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search symptoms, experiences..." className="input-base" style={{ paddingLeft: '36px' }} />
          </div>
          <button type="submit" className="btn btn-secondary" style={{ padding: '10px 16px' }}>
            <Search size={15} />
          </button>
        </form>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button key={cat.value} onClick={() => { setCategory(cat.value); setPage(1); }} style={{ padding: '8px 14px', borderRadius: '999px', border: `1.5px solid ${category === cat.value ? 'oklch(0.55 0.24 280)' : '#e4e4e7'}`, background: category === cat.value ? 'oklch(0.97 0.02 280)' : 'white', color: category === cat.value ? 'oklch(0.47 0.26 280)' : '#71717a', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 500, transition: 'all 0.15s', whiteSpace: 'nowrap' }}>
              {cat.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Posts */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '14px' }} />)}
        </div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Users size={48} style={{ color: '#d4d4d8', margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>No posts found</h2>
          <p style={{ color: '#71717a', marginBottom: '24px' }}>Be the first to share your experience here.</p>
          <Link to="/community/new" className="btn btn-primary"><Plus size={15} /> Share your experience</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <AnimatePresence mode="wait">
            {posts.map((post, i) => (
              <motion.div key={post._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <PostCard post={post} onVote={(id, vt) => voteMutation.mutate({ id, voteType: vt })} onSave={id => saveMutation.mutate(id)} savedIds={savedIds} />
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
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
  );
};

export default CommunityPage;

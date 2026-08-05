import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { postsApi, commentsApi, reportsApi } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import {
  ArrowLeft, ChevronUp, MessageCircle, Clock, Bookmark, BookmarkCheck,
  Loader2, Send, AlertCircle, Flag, Trash2, ChevronDown,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const EMERGENCY_MSG = {
  background: 'oklch(0.97 0.03 15)',
  border: '1.5px solid oklch(0.88 0.08 15)',
  borderRadius: '12px',
  padding: '16px 20px',
  marginBottom: '20px',
};

const PostDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['post', id],
    queryFn: () => postsApi.getById(id),
  });

  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => commentsApi.getByPost(id, { page: 1, limit: 50 }),
  });

  const voteMutation = useMutation({
    mutationFn: (voteType) => postsApi.vote(id, voteType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['post', id] }),
  });

  const saveMutation = useMutation({
    mutationFn: () => postsApi.toggleSave(id),
    onSuccess: (res) => setIsSaved(res.data.data.saved),
  });

  const commentMutation = useMutation({
    mutationFn: (data) => commentsApi.create(id, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      setCommentText('');
      if (res.data.data.emergencyDetected) {
        toast('⚠️ Emergency phrase detected — please seek immediate medical help if needed.', { icon: '🚨' });
      } else {
        toast.success('Comment added');
      }
    },
    onError: () => toast.error('Failed to add comment'),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId) => commentsApi.delete(id, commentId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['comments', id] }); toast.success('Comment deleted'); },
  });

  const post = data?.data?.data?.post;
  const comments = commentsData?.data?.data?.comments || [];

  if (isLoading) return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 24px' }}>
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '12px', marginBottom: '12px' }} />)}
    </div>
  );

  if (!post) return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 24px', textAlign: 'center' }}>
      <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Post not found</h2>
      <Link to="/community" className="btn btn-secondary">Back to community</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 24px' }}>
      <Link to="/community" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '28px' }}>
        <ArrowLeft size={15} /> Community
      </Link>

      {/* Emergency banner */}
      {post.emergencyDetected && (
        <div style={EMERGENCY_MSG}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <AlertCircle size={20} style={{ color: 'oklch(0.58 0.22 15)' }} />
            <strong style={{ color: 'oklch(0.50 0.24 15)' }}>Emergency phrases detected</strong>
          </div>
          <p style={{ color: 'oklch(0.50 0.24 15)', fontSize: '0.9375rem', lineHeight: 1.65 }}>
            This post contains phrases that may indicate a medical emergency. If you or someone else is in immediate danger, please call emergency services immediately.
          </p>
        </div>
      )}

      {/* Post */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '28px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          {/* Vote */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => voteMutation.mutate('upvote')} style={{ background: post.userUpvoted ? 'oklch(0.97 0.02 280)' : '#f4f4f5', border: 'none', borderRadius: '8px', padding: '8px', cursor: 'pointer', color: post.userUpvoted ? 'oklch(0.55 0.24 280)' : '#71717a' }}>
              <ChevronUp size={22} />
            </motion.button>
            <span style={{ fontWeight: 700, color: '#3f3f46', fontSize: '1rem' }}>{post.upvoteCount || post.upvotes?.length || 0}</span>
          </div>

          {/* Content */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              {post.category && <span style={{ padding: '2px 10px', borderRadius: '999px', background: '#f4f4f5', color: '#71717a', fontSize: '0.75rem', fontWeight: 600 }}>{post.category.replace(/_/g,' ')}</span>}
              {post.status && post.status !== 'unknown' && <span style={{ padding: '2px 10px', borderRadius: '999px', background: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)', fontSize: '0.75rem', fontWeight: 600 }}>{post.status}</span>}
            </div>

            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.625rem', fontWeight: 700, color: '#09090b', marginBottom: '12px', lineHeight: 1.3 }}>{post.title}</h1>
            <p style={{ color: '#3f3f46', lineHeight: 1.75, fontSize: '1rem', marginBottom: '16px', whiteSpace: 'pre-wrap' }}>{post.content}</p>

            {post.symptoms?.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {post.symptoms.map(s => <span key={s} className="tag">{s}</span>)}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.8125rem', color: '#a1a1aa', borderTop: '1px solid #f4f4f5', paddingTop: '14px' }}>
              <span style={{ fontWeight: 500, color: '#71717a' }}>{post.isAnonymous ? 'Anonymous' : post.author?.name}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={13} /> {format(new Date(post.createdAt), 'MMM d, yyyy')}</span>
              <motion.button whileTap={{ scale: 0.8 }} onClick={() => saveMutation.mutate()} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: isSaved ? 'oklch(0.55 0.24 280)' : '#d4d4d8', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8125rem' }}>
                {isSaved ? <><BookmarkCheck size={15} /> Saved</> : <><Bookmark size={15} /> Save</>}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Comments */}
      <div>
        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>
          {post.commentCount || 0} {post.commentCount === 1 ? 'Reply' : 'Replies'}
        </h2>

        {/* Add comment */}
        <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '16px', marginBottom: '20px' }}>
          <textarea
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            placeholder="Share your experience or support..."
            className="input-base"
            rows={3}
            style={{ marginBottom: '10px', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', color: '#71717a' }}>
              <input type="checkbox" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} style={{ accentColor: 'oklch(0.55 0.24 280)' }} />
              Post anonymously
            </label>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => { if (commentText.trim()) commentMutation.mutate({ content: commentText, isAnonymous }); }} disabled={!commentText.trim() || commentMutation.isPending} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>
              {commentMutation.isPending ? <Loader2 size={15} /> : <><Send size={14} /> Reply</>}
            </motion.button>
          </div>
        </div>

        {/* Comments list */}
        {commentsLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '12px' }} />)}
          </div>
        ) : comments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa' }}>
            <MessageCircle size={36} style={{ margin: '0 auto 12px', color: '#d4d4d8' }} />
            <p style={{ fontWeight: 500 }}>No replies yet. Be the first to respond.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {comments.map((c, i) => (
              <motion.div key={c._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '16px' }}>
                {c.emergencyDetected && (
                  <div style={{ ...EMERGENCY_MSG, marginBottom: '10px', fontSize: '0.875rem' }}>
                    <AlertCircle size={14} style={{ display: 'inline', marginRight: '6px', color: 'oklch(0.58 0.22 15)' }} />
                    This reply may contain emergency phrases. Please seek help if needed.
                  </div>
                )}
                <p style={{ color: '#3f3f46', lineHeight: 1.65, marginBottom: '10px', fontSize: '0.9375rem' }}>{c.content}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
                  <span style={{ fontWeight: 500, color: '#71717a' }}>{c.isAnonymous ? 'Anonymous' : c.author?.name}</span>
                  <span>{format(new Date(c.createdAt), 'MMM d')}</span>
                  {(c.author?._id === user?._id || user?.role === 'admin') && (
                    <button onClick={() => deleteCommentMutation.mutate(c._id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#d4d4d8', display: 'flex', padding: '2px' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostDetailPage;

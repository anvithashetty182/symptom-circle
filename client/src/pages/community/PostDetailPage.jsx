import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { postsApi, commentsApi, reportsApi } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import {
  ArrowLeft, ChevronUp, MessageCircle, Clock, Bookmark, BookmarkCheck,
  Loader2, Send, AlertCircle, Trash2, Flag, Share2, Pin,
  BadgeCheck, Shield, Reply,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

// ─── Styles ───────────────────────────────────────────────────────────────────
const EMERGENCY_STYLE = {
  background: 'oklch(0.97 0.03 15)',
  border: '1.5px solid oklch(0.88 0.08 15)',
  borderRadius: '12px',
  padding: '16px 20px',
  marginBottom: '20px',
};

// ─── CommentCard ──────────────────────────────────────────────────────────────
const CommentCard = ({ comment, postId, currentUser, onDelete, onVote, onReply, isPinned }) => {
  const isDoctor = comment.author?.role === 'doctor';
  const isOwner = comment.author?._id === currentUser?._id;
  const isAdmin = currentUser?.role === 'admin';
  const authorName = comment.isAnonymous ? 'Anonymous' : (comment.author?.name || 'Community member');
  const voteCount = comment.upvoteCount ?? comment.upvotes?.length ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: isPinned ? 'linear-gradient(135deg, oklch(0.98 0.01 280), white)' : 'white',
        border: `1.5px solid ${isPinned ? 'oklch(0.88 0.08 280)' : isDoctor && !comment.isAnonymous ? 'oklch(0.88 0.08 220)' : '#e4e4e7'}`,
        borderRadius: '14px',
        padding: '16px 20px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Doctor/Pinned accent line */}
      {(isDoctor && !comment.isAnonymous || isPinned) && (
        <div style={{
          position: 'absolute', top: 0, left: 0, bottom: 0, width: '3px',
          background: isPinned ? 'oklch(0.55 0.24 280)' : 'oklch(0.47 0.15 220)',
        }} />
      )}

      {/* Pinned label */}
      {isPinned && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'oklch(0.47 0.26 280)' }}>
          <Pin size={11} /> Pinned educational response
        </div>
      )}

      {/* Doctor banner */}
      {isDoctor && !comment.isAnonymous && !isPinned && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', padding: '6px 10px', background: 'oklch(0.97 0.02 220)', borderRadius: '8px' }}>
          <Shield size={13} style={{ color: 'oklch(0.47 0.15 220)' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'oklch(0.40 0.15 220)' }}>Verified Healthcare Provider Response</span>
          <span style={{ fontSize: '0.6875rem', color: '#a1a1aa', marginLeft: 'auto' }}>For informational purposes only — not medical advice</span>
        </div>
      )}

      {/* Emergency */}
      {comment.emergencyDetected && (
        <div style={{ ...EMERGENCY_STYLE, marginBottom: '10px', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px' }}>
          <AlertCircle size={14} style={{ color: 'oklch(0.58 0.22 15)', flexShrink: 0 }} />
          <span style={{ color: 'oklch(0.50 0.24 15)' }}>This reply may contain emergency phrases. Please seek help immediately if needed.</span>
        </div>
      )}

      {/* Comment body */}
      <p style={{ color: '#3f3f46', lineHeight: 1.7, marginBottom: '12px', fontSize: '0.9375rem', whiteSpace: 'pre-wrap' }}>
        {comment.content}
      </p>

      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
        {/* Author */}
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 500, color: isDoctor && !comment.isAnonymous ? 'oklch(0.40 0.15 220)' : '#71717a' }}>
          {isDoctor && !comment.isAnonymous && <BadgeCheck size={13} style={{ color: 'oklch(0.47 0.15 220)' }} />}
          {authorName}
          {isDoctor && !comment.isAnonymous && <span style={{ fontSize: '0.6875rem', fontWeight: 600, padding: '1px 6px', borderRadius: '999px', background: 'oklch(0.97 0.02 220)', color: 'oklch(0.47 0.15 220)' }}>MD</span>}
        </span>

        <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>

        {/* Vote */}
        <button
          onClick={() => onVote(comment._id, 'upvote')}
          style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'none', border: 'none', cursor: 'pointer', color: comment.userUpvoted ? 'oklch(0.55 0.24 280)' : '#a1a1aa', fontSize: '0.8125rem', padding: '2px 4px', borderRadius: '4px' }}
        >
          <ChevronUp size={14} /> {voteCount > 0 && voteCount}
        </button>

        {/* Reply */}
        <button
          onClick={() => onReply(comment._id, authorName)}
          style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'none', border: 'none', cursor: 'pointer', color: '#a1a1aa', fontSize: '0.8125rem', padding: '2px 4px', borderRadius: '4px' }}
        >
          <Reply size={13} /> Reply
        </button>

        {/* Delete (own or admin) */}
        {(isOwner || isAdmin) && (
          <button
            onClick={() => onDelete(comment._id)}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#d4d4d8', padding: '2px', display: 'flex' }}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const PostDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null); // { id, name }
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('misinformation');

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
    onError: () => toast.error('Login to vote'),
  });

  const saveMutation = useMutation({
    mutationFn: () => postsApi.toggleSave(id),
    onSuccess: (res) => {
      setIsSaved(res.data.data.saved);
      toast.success(res.data.data.saved ? 'Saved' : 'Unsaved');
    },
  });

  const commentMutation = useMutation({
    mutationFn: (data) => commentsApi.create(id, data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      queryClient.invalidateQueries({ queryKey: ['post', id] });
      setCommentText('');
      setReplyingTo(null);
      if (res.data.data.emergencyDetected) {
        toast('⚠️ Emergency phrase detected — please seek immediate medical help.', { icon: '🚨', duration: 6000 });
      } else {
        toast.success('Reply posted');
      }
    },
    onError: () => toast.error('Failed to post reply'),
  });

  const commentVoteMutation = useMutation({
    mutationFn: ({ commentId, voteType }) => commentsApi.vote(id, commentId, voteType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments', id] }),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId) => commentsApi.delete(id, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      queryClient.invalidateQueries({ queryKey: ['post', id] });
      toast.success('Comment deleted');
    },
  });

  const reportMutation = useMutation({
    mutationFn: (data) => reportsApi.submit(data),
    onSuccess: () => { toast.success('Report submitted — thank you.'); setShowReport(false); },
    onError: () => toast.error('Failed to submit report'),
  });

  const post = data?.data?.data?.post;
  const allComments = commentsData?.data?.data?.comments || [];

  // Separate pinned (doctor educational) from regular
  const pinnedComments = allComments.filter(c => c.isPinned);
  const regularComments = allComments.filter(c => !c.isPinned);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    commentMutation.mutate({
      content: commentText,
      isAnonymous,
      parentComment: replyingTo?.id || undefined,
    });
  };

  if (isLoading) return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '12px', marginBottom: '12px' }} />)}
    </div>
  );

  if (!post) return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px', textAlign: 'center' }}>
      <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Post not found</h2>
      <Link to="/community" className="btn btn-secondary">Back to community</Link>
    </div>
  );

  const authorName = post.isAnonymous ? 'Anonymous' : (post.author?.name || 'Community member');
  const isDoctor = post.author?.role === 'doctor';
  const voteCount = post.upvoteCount ?? post.upvotes?.length ?? 0;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <Link to="/community" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem' }}>
          <ArrowLeft size={15} /> Community
        </Link>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={handleShare} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '7px 12px', border: '1px solid #e4e4e7', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '0.8125rem', color: '#71717a', fontWeight: 500 }}>
            <Share2 size={14} /> Share
          </button>
          <button onClick={() => setShowReport(!showReport)} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '7px 12px', border: '1px solid #e4e4e7', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '0.8125rem', color: '#71717a', fontWeight: 500 }}>
            <Flag size={14} /> Report
          </button>
        </div>
      </div>

      {/* Report panel */}
      <AnimatePresence>
        {showReport && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ background: 'white', border: '1.5px solid #e4e4e7', borderRadius: '12px', padding: '16px' }}>
              <p style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#09090b', marginBottom: '10px' }}>Report this post</p>
              <select value={reportReason} onChange={e => setReportReason(e.target.value)} className="input-base" style={{ marginBottom: '10px' }}>
                <option value="misinformation">Misinformation / Medical advice</option>
                <option value="harmful_content">Harmful content</option>
                <option value="spam">Spam</option>
                <option value="harassment">Harassment</option>
                <option value="other">Other</option>
              </select>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => reportMutation.mutate({ targetType: 'Post', targetId: post._id, reason: reportReason })} disabled={reportMutation.isPending} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>
                  {reportMutation.isPending ? <Loader2 size={14} /> : 'Submit Report'}
                </button>
                <button onClick={() => setShowReport(false)} className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '0.875rem' }}>Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emergency banner */}
      {post.emergencyDetected && (
        <div style={EMERGENCY_STYLE}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <AlertCircle size={20} style={{ color: 'oklch(0.58 0.22 15)' }} />
            <strong style={{ color: 'oklch(0.50 0.24 15)' }}>Emergency phrases detected</strong>
          </div>
          <p style={{ color: 'oklch(0.50 0.24 15)', fontSize: '0.9375rem', lineHeight: 1.65 }}>
            This post contains phrases that may indicate a medical emergency. If you or someone else is in immediate danger, please <strong>call emergency services immediately</strong> (911 in the US).
          </p>
        </div>
      )}

      {/* Post */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '28px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          {/* Vote */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => voteMutation.mutate('upvote')} style={{ background: post.userUpvoted ? 'oklch(0.97 0.02 280)' : '#f4f4f5', border: 'none', borderRadius: '8px', padding: '8px', cursor: 'pointer', color: post.userUpvoted ? 'oklch(0.55 0.24 280)' : '#71717a' }}>
              <ChevronUp size={22} />
            </motion.button>
            <span style={{ fontWeight: 700, color: '#3f3f46', fontSize: '1rem' }}>{voteCount}</span>
          </div>

          {/* Content */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Doctor highlight */}
            {isDoctor && !post.isAnonymous && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', padding: '8px 12px', background: 'oklch(0.97 0.02 220)', borderRadius: '8px' }}>
                <Shield size={14} style={{ color: 'oklch(0.47 0.15 220)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'oklch(0.40 0.15 220)' }}>Verified Healthcare Provider · {post.author?.name}</span>
                <BadgeCheck size={14} style={{ color: 'oklch(0.47 0.15 220)' }} />
              </div>
            )}

            {/* Category / status badges */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              {post.category && <span style={{ padding: '2px 10px', borderRadius: '999px', background: '#f4f4f5', color: '#71717a', fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize' }}>{post.category.replace(/_/g,' ')}</span>}
              {post.status && post.status !== 'unknown' && <span style={{ padding: '2px 10px', borderRadius: '999px', background: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize' }}>{post.status}</span>}
              {post.isFeatured && <span style={{ padding: '2px 10px', borderRadius: '999px', background: 'oklch(0.97 0.03 55)', color: 'oklch(0.48 0.18 55)', fontSize: '0.75rem', fontWeight: 600 }}>⭐ Featured</span>}
            </div>

            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.625rem', fontWeight: 700, color: '#09090b', marginBottom: '14px', lineHeight: 1.35 }}>{post.title}</h1>
            <p style={{ color: '#3f3f46', lineHeight: 1.8, fontSize: '1rem', marginBottom: '16px', whiteSpace: 'pre-wrap' }}>{post.content}</p>

            {/* Symptom tags */}
            {post.symptoms?.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {post.symptoms.map(s => <span key={s} className="tag">{s}</span>)}
              </div>
            )}

            {/* Tags */}
            {post.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {post.tags.map(t => <span key={t} style={{ fontSize: '0.8125rem', color: '#71717a' }}>#{t}</span>)}
              </div>
            )}

            {/* Footer */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.8125rem', color: '#a1a1aa', borderTop: '1px solid #f4f4f5', paddingTop: '14px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 500, color: '#71717a' }}>
                {isDoctor && !post.isAnonymous && <BadgeCheck size={13} style={{ color: 'oklch(0.47 0.15 220)' }} />}
                {authorName}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={13} /> {format(new Date(post.createdAt), 'MMM d, yyyy')}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MessageCircle size={13} /> {post.commentCount || 0} replies
              </span>
              <motion.button whileTap={{ scale: 0.8 }} onClick={() => saveMutation.mutate()} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: isSaved ? 'oklch(0.55 0.24 280)' : '#d4d4d8', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8125rem' }}>
                {isSaved ? <><BookmarkCheck size={15} /> Saved</> : <><Bookmark size={15} /> Save</>}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Reply Box */}
      <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '16px', marginBottom: '24px' }}>
        {replyingTo && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: 'oklch(0.97 0.02 280)', borderRadius: '6px', marginBottom: '10px', fontSize: '0.8125rem', color: 'oklch(0.47 0.26 280)' }}>
            <span><Reply size={13} style={{ display: 'inline', marginRight: '4px' }} />Replying to <strong>{replyingTo.name}</strong></span>
            <button onClick={() => setReplyingTo(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'oklch(0.55 0.24 280)', fontSize: '0.75rem', fontWeight: 600 }}>Cancel</button>
          </div>
        )}
        <textarea
          value={commentText}
          onChange={e => setCommentText(e.target.value)}
          placeholder="Share your experience or offer support..."
          className="input-base"
          rows={3}
          style={{ marginBottom: '10px', resize: 'vertical' }}
        />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', color: '#71717a' }}>
            <input type="checkbox" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} style={{ accentColor: 'oklch(0.55 0.24 280)' }} />
            Post anonymously
          </label>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmitComment}
            disabled={!commentText.trim() || commentMutation.isPending}
            className="btn btn-primary"
            style={{ padding: '8px 18px', fontSize: '0.875rem' }}
          >
            {commentMutation.isPending ? <Loader2 size={15} /> : <><Send size={14} /> {replyingTo ? 'Reply' : 'Add reply'}</>}
          </motion.button>
        </div>
      </div>

      {/* Comments */}
      <div>
        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>
          {(post.commentCount || 0)} {post.commentCount === 1 ? 'Reply' : 'Replies'}
        </h2>

        {commentsLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '90px', borderRadius: '14px' }} />)}
          </div>
        ) : allComments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#a1a1aa' }}>
            <MessageCircle size={36} style={{ margin: '0 auto 12px', color: '#d4d4d8' }} />
            <p style={{ fontWeight: 500 }}>No replies yet. Be the first to respond.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Pinned comments first */}
            {pinnedComments.map((c, i) => (
              <CommentCard
                key={`pin-${c._id}`}
                comment={c}
                postId={id}
                currentUser={user}
                onDelete={(cid) => deleteCommentMutation.mutate(cid)}
                onVote={(cid, vt) => commentVoteMutation.mutate({ commentId: cid, voteType: vt })}
                onReply={(cid, name) => setReplyingTo({ id: cid, name })}
                isPinned
              />
            ))}

            {/* Regular comments */}
            {regularComments.map((c, i) => (
              <CommentCard
                key={c._id}
                comment={c}
                postId={id}
                currentUser={user}
                onDelete={(cid) => deleteCommentMutation.mutate(cid)}
                onVote={(cid, vt) => commentVoteMutation.mutate({ commentId: cid, voteType: vt })}
                onReply={(cid, name) => setReplyingTo({ id: cid, name })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostDetailPage;

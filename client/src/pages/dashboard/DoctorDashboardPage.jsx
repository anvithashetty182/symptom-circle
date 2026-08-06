import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { doctorsApi, reviewsApi, postsApi } from '../../api';
import toast from 'react-hot-toast';
import {
  Stethoscope, ShieldCheck, Clock, CheckCircle2, FileText,
  AlertTriangle, TrendingUp, Sparkles, User, ChevronRight,
  Plus, MessageSquare, BookOpen, ExternalLink, X, Send, Award,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const stagger = (i) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay: i * 0.06 },
});

export default function DoctorDashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [selectedReview, setSelectedReview] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    educationalNotes: '',
    suggestedNextSteps: '',
    recommendedSpecialistType: '',
    safetyWarnings: '',
  });

  // Doctor stats
  const { data: statsRes } = useQuery({
    queryKey: ['doctor-dashboard-stats'],
    queryFn: () => doctorsApi.getDashboardStats(),
  });

  // Pending reviews
  const { data: pendingRes, isLoading: pendingLoading } = useQuery({
    queryKey: ['pending-reviews'],
    queryFn: () => reviewsApi.getPendingReviews({ page: 1, limit: 10 }),
  });

  // Completed reviews by doctor
  const { data: completedRes } = useQuery({
    queryKey: ['doctor-completed-reviews'],
    queryFn: () => reviewsApi.getDoctorReviews({ page: 1, limit: 10 }),
  });

  // Doctor profile info
  const { data: docProfileRes } = useQuery({
    queryKey: ['doctor-me-profile'],
    queryFn: () => doctorsApi.getMe(),
  });

  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: ({ reviewId, data }) => reviewsApi.submitReview(reviewId, data),
    onSuccess: () => {
      toast.success('Educational review submitted successfully!');
      setSelectedReview(null);
      setReviewForm({
        educationalNotes: '',
        suggestedNextSteps: '',
        recommendedSpecialistType: '',
        safetyWarnings: '',
      });
      queryClient.invalidateQueries(['pending-reviews']);
      queryClient.invalidateQueries(['doctor-completed-reviews']);
      queryClient.invalidateQueries(['doctor-dashboard-stats']);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    },
  });

  const stats = statsRes?.data?.data?.stats;
  const trendingSymptoms = statsRes?.data?.data?.trendingSymptoms || [];
  const pendingReviews = pendingRes?.data?.data?.reviews || [];
  const completedReviews = completedRes?.data?.data?.reviews || [];
  const doctor = docProfileRes?.data?.data?.doctor;

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!selectedReview) return;

    if (!reviewForm.educationalNotes.trim()) {
      toast.error('Please provide educational notes');
      return;
    }

    const payload = {
      educationalNotes: reviewForm.educationalNotes,
      suggestedNextSteps: reviewForm.suggestedNextSteps.split(',').map((s) => s.trim()).filter(Boolean),
      recommendedSpecialistType: reviewForm.recommendedSpecialistType,
      safetyWarnings: reviewForm.safetyWarnings.split(',').map((s) => s.trim()).filter(Boolean),
    };

    submitReviewMutation.mutate({ reviewId: selectedReview._id, data: payload });
  };

  return (
    <div style={{ maxWidth: '1140px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Doctor Header Banner */}
      <motion.div {...stagger(0)} style={{ marginBottom: '32px' }}>
        <div style={{
          background: 'linear-gradient(135deg, oklch(0.97 0.03 150), oklch(0.95 0.05 150), oklch(0.97 0.02 280))',
          border: '1.5px solid oklch(0.86 0.10 150 / 0.5)',
          borderRadius: '20px',
          padding: '30px 36px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{
                background: 'oklch(0.40 0.14 150)',
                color: 'white',
                padding: '4px 12px',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}>
                <ShieldCheck size={14} /> Doctor Control Center
              </span>
              {doctor?.verificationStatus === 'approved' ? (
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'oklch(0.40 0.14 150)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 size={13} /> Verified Specialist ({doctor.specialty})
                </span>
              ) : (
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'oklch(0.55 0.24 45)' }}>
                  Verification Pending
                </span>
              )}
            </div>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2.1rem', fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>
              Welcome back, Dr. {user?.name}
            </h1>
            <p style={{ color: '#52525b', fontSize: '0.95rem', maxWidth: '600px' }}>
              Review patient journals, share verified medical education, and assist community health trends without direct individual diagnosis.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/community/new" className="btn btn-primary" style={{ background: 'oklch(0.40 0.14 150)', borderColor: 'oklch(0.40 0.14 150)' }}>
              <Plus size={15} /> Write Educational Post
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Doctor Stats Grid */}
      <motion.div {...stagger(1)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {[
          { icon: Clock, label: 'Pending Patient Reviews', value: stats?.pendingReviews ?? pendingReviews.length, color: 'oklch(0.55 0.24 45)' },
          { icon: CheckCircle2, label: 'Completed Reviews', value: stats?.completedReviews ?? completedReviews.length, color: 'oklch(0.40 0.14 150)' },
          { icon: BookOpen, label: 'Journeys Under Review', value: stats?.totalJournals ?? 0, color: 'oklch(0.55 0.24 280)' },
          { icon: FileText, label: 'Recent Discussions', value: stats?.recentPosts ?? 0, color: 'oklch(0.58 0.22 15)' },
        ].map((s) => (
          <div key={s.label} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <s.icon size={22} style={{ color: s.color }} />
            </div>
            <div>
              <div style={{ fontFamily: 'Fraunces, serif', fontSize: '1.65rem', fontWeight: 700, color: '#09090b', lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: '#71717a', fontWeight: 500, marginTop: '4px' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '28px' }}>
        {/* Left Column: Pending Reviews Queue */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <motion.div {...stagger(2)} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Stethoscope size={20} style={{ color: 'oklch(0.40 0.14 150)' }} />
                <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b' }}>
                  Pending Journal Review Requests ({pendingReviews.length})
                </h2>
              </div>
            </div>

            {pendingReviews.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', border: '2px dashed #f4f4f5', borderRadius: '14px' }}>
                <CheckCircle2 size={32} style={{ color: 'oklch(0.40 0.14 150)', margin: '0 auto 10px' }} />
                <h3 style={{ fontWeight: 600, color: '#09090b', fontSize: '1rem' }}>All Caught Up!</h3>
                <p style={{ color: '#71717a', fontSize: '0.875rem', marginTop: '4px' }}>No patient journals are currently waiting for doctor review.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {pendingReviews.map((rev) => (
                  <motion.div
                    key={rev._id}
                    whileHover={{ y: -2 }}
                    style={{
                      border: '1px solid #e4e4e7',
                      borderRadius: '14px',
                      padding: '18px 20px',
                      background: '#fafafa',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span style={{ fontWeight: 700, color: '#09090b', fontSize: '0.95rem' }}>
                          {rev.journal?.title || 'Health Journal'}
                        </span>
                        <span style={{ background: 'oklch(0.97 0.03 45)', color: 'oklch(0.55 0.24 45)', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>
                          Pending
                        </span>
                      </div>

                      <p style={{ fontSize: '0.825rem', color: '#52525b', marginBottom: '8px' }}>
                        {rev.patientNote ? `"${rev.patientNote}"` : 'Patient requested doctor insights.'}
                      </p>

                      <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', color: '#a1a1aa' }}>
                        <span>Symptoms: {rev.journal?.primarySymptoms?.join(', ') || 'N/A'}</span>
                        <span>·</span>
                        <span>Requested {formatDistanceToNow(new Date(rev.createdAt), { addSuffix: true })}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedReview(rev)}
                      className="btn btn-primary"
                      style={{ fontSize: '0.8125rem', background: 'oklch(0.40 0.14 150)', borderColor: 'oklch(0.40 0.14 150)', whiteSpace: 'nowrap' }}
                    >
                      Review Journal
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Completed Reviews List */}
          <motion.div {...stagger(3)} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <CheckCircle2 size={20} style={{ color: 'oklch(0.40 0.14 150)' }} />
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.25rem', fontWeight: 700, color: '#09090b' }}>
                Your Completed Reviews ({completedReviews.length})
              </h2>
            </div>

            {completedReviews.length === 0 ? (
              <p style={{ color: '#71717a', fontSize: '0.875rem' }}>You have not completed any journal reviews yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {completedReviews.map((rev) => (
                  <div key={rev._id} style={{ border: '1px solid #e4e4e7', borderRadius: '12px', padding: '14px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600, color: '#09090b', fontSize: '0.9rem' }}>{rev.journal?.title}</span>
                      <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>
                        {rev.reviewedAt ? formatDistanceToNow(new Date(rev.reviewedAt), { addSuffix: true }) : ''}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.8125rem', color: '#52525b', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {rev.educationalNotes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column: Trending Symptoms & Medical Advice Guidelines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Trending Symptoms */}
          <motion.div {...stagger(4)} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '20px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <TrendingUp size={18} style={{ color: 'oklch(0.55 0.24 280)' }} />
              <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.1rem', fontWeight: 700, color: '#09090b' }}>Trending Symptoms</h3>
            </div>
            {trendingSymptoms.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#71717a' }}>No symptom trend data logged yet.</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {trendingSymptoms.map((t, idx) => (
                  <span key={idx} style={{
                    background: 'oklch(0.97 0.02 280)',
                    color: 'oklch(0.45 0.20 280)',
                    border: '1px solid oklch(0.88 0.08 280 / 0.4)',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}>
                    {t.symptom} ({t.count})
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Medical Ethics & Policy Reminder */}
          <motion.div {...stagger(5)} style={{
            background: 'linear-gradient(135deg, oklch(0.98 0.02 45), oklch(0.99 0.01 45))',
            border: '1px solid oklch(0.88 0.08 45 / 0.4)',
            borderRadius: '20px',
            padding: '24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <AlertTriangle size={18} style={{ color: 'oklch(0.55 0.24 45)' }} />
              <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.05rem', fontWeight: 700, color: '#09090b' }}>Doctor Guidelines</h3>
            </div>
            <ul style={{ fontSize: '0.8125rem', color: '#52525b', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>Provide <strong>educational information</strong> and medical context only.</li>
              <li>Do <strong>not</strong> prescribe medication or make official diagnoses online.</li>
              <li>Recommend patients visit local specialists or primary care physicians when appropriate.</li>
              <li>Flag unsafe or harmful community health advice.</li>
            </ul>
          </motion.div>
        </div>
      </div>

      {/* Review Submission Modal */}
      <AnimatePresence>
        {selectedReview && (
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
                maxWidth: '650px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Stethoscope size={22} style={{ color: 'oklch(0.40 0.14 150)' }} />
                  <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.35rem', fontWeight: 700, color: '#09090b' }}>
                    Submit Doctor Review
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedReview(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#71717a' }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ background: '#f4f4f5', borderRadius: '12px', padding: '14px 18px', marginBottom: '20px' }}>
                <div style={{ fontWeight: 700, color: '#09090b', fontSize: '0.95rem' }}>
                  {selectedReview.journal?.title}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#71717a', marginTop: '2px' }}>
                  Symptoms: {selectedReview.journal?.primarySymptoms?.join(', ') || 'N/A'}
                </div>
                {selectedReview.patientNote && (
                  <div style={{ fontSize: '0.825rem', color: '#3f3f46', marginTop: '8px', fontStyle: 'italic' }}>
                    Patient note: "{selectedReview.patientNote}"
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#09090b', marginBottom: '6px' }}>
                    Educational Notes & Medical Context *
                  </label>
                  <textarea
                    rows={4}
                    value={reviewForm.educationalNotes}
                    onChange={(e) => setReviewForm({ ...reviewForm, educationalNotes: e.target.value })}
                    placeholder="Provide educational observations on these symptoms, potential triggers, and relevant physiological context..."
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: '1px solid #d4d4d8',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#09090b', marginBottom: '6px' }}>
                    Suggested Next Steps (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={reviewForm.suggestedNextSteps}
                    onChange={(e) => setReviewForm({ ...reviewForm, suggestedNextSteps: e.target.value })}
                    placeholder="Keep a symptom log, Maintain hydration, Rest"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid #d4d4d8',
                      fontFamily: 'inherit',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#09090b', marginBottom: '6px' }}>
                      Recommended Specialist
                    </label>
                    <input
                      type="text"
                      value={reviewForm.recommendedSpecialistType}
                      onChange={(e) => setReviewForm({ ...reviewForm, recommendedSpecialistType: e.target.value })}
                      placeholder="e.g. Neurologist, Primary Care"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #d4d4d8',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#09090b', marginBottom: '6px' }}>
                      Safety Warnings (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={reviewForm.safetyWarnings}
                      onChange={(e) => setReviewForm({ ...reviewForm, safetyWarnings: e.target.value })}
                      placeholder="Seek ER if sudden chest pain occurs"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid #d4d4d8',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedReview(null)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.875rem' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitReviewMutation.isPending}
                    className="btn btn-primary"
                    style={{ fontSize: '0.875rem', background: 'oklch(0.40 0.14 150)', borderColor: 'oklch(0.40 0.14 150)' }}
                  >
                    <Send size={15} /> Submit Review
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

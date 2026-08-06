import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Eye, EyeOff, Loader2, ArrowLeft, Sparkles, Users, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const TESTIMONIALS = [
  {
    quote: "Finding others with the same symptoms made me feel less alone. This community changed my life.",
    author: "Sarah M.",
    role: "Member since 2024",
  },
  {
    quote: "The AI insights helped me understand patterns I never noticed. My doctor was impressed.",
    author: "David K.",
    role: "Patient",
  },
  {
    quote: "A safe space to share without judgment. Finally, a health community that truly listens.",
    author: "Priya R.",
    role: "Community member",
  },
];

const FEATURES = [
  { icon: Users, text: 'Anonymous peer matching' },
  { icon: Sparkles, text: 'AI-powered health insights' },
  { icon: ShieldCheck, text: 'Private & secure journaling' },
];

const Orb = ({ style }) => (
  <div
    style={{
      position: 'absolute',
      borderRadius: '50%',
      filter: 'blur(60px)',
      pointerEvents: 'none',
      ...style,
    }}
  />
);

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPass, setShowPass] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [authError, setAuthError] = useState('');

  const redirect = searchParams.get('redirect') || '/dashboard';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setAuthError('');
    try {
      await login(data);
      toast.success('Welcome back!');
      navigate(redirect, { replace: true });
    } catch (err) {
      const message = err?.response?.data?.message || 'Incorrect email or password. Please try again.';
      setAuthError(message);
      toast.error('Login failed: Incorrect email or password.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* ─── LEFT PANEL ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex"
        style={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
          background: 'linear-gradient(145deg, oklch(0.14 0.04 280) 0%, oklch(0.10 0.05 300) 50%, oklch(0.12 0.06 250) 100%)',
        }}
      >
        <Orb style={{ width: 400, height: 400, top: -120, right: -80, background: 'oklch(0.55 0.24 280 / 0.20)' }} />
        <Orb style={{ width: 300, height: 300, bottom: 60, left: -60, background: 'oklch(0.58 0.22 15 / 0.15)' }} />
        <Orb style={{ width: 200, height: 200, top: '45%', left: '40%', background: 'oklch(0.47 0.12 150 / 0.12)' }} />

        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, oklch(1 0 0 / 0.04) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '14px',
              background: 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px oklch(0.55 0.24 280 / 0.4)',
            }}>
              <Heart size={22} fill="white" color="white" />
            </div>
            <span style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontWeight: 700, fontSize: '1.125rem', color: 'white', letterSpacing: '-0.01em',
            }}>
              Symptom Circle
            </span>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <p style={{
              fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.08em',
              color: 'oklch(0.76 0.16 280)', textTransform: 'uppercase', marginBottom: '16px',
            }}>
              Your health, your story
            </p>
            <h2 style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
              fontWeight: 700, lineHeight: 1.2,
              color: 'white', marginBottom: '20px',
            }}>
              You're not alone<br />on this journey.
            </h2>
            <p style={{ color: 'oklch(0.70 0.04 280)', lineHeight: 1.75, fontSize: '0.9375rem', marginBottom: '36px' }}>
              Connect with thousands navigating similar health experiences. Share, learn, and heal together in a safe, compassionate community.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '48px' }}>
              {FEATURES.map(({ icon: Icon, text }, i) => (
                <motion.div
                  key={text}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.1, duration: 0.5 }}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
                >
                  <div style={{
                    width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0,
                    background: 'oklch(0.55 0.24 280 / 0.18)',
                    border: '1px solid oklch(0.55 0.24 280 / 0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={16} color="oklch(0.76 0.16 280)" />
                  </div>
                  <span style={{ color: 'oklch(0.82 0.04 280)', fontSize: '0.9375rem', fontWeight: 500 }}>{text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            style={{
              background: 'oklch(1 0 0 / 0.06)',
              border: '1px solid oklch(1 0 0 / 0.10)',
              borderRadius: '16px',
              padding: '24px 28px',
              backdropFilter: 'blur(12px)',
            }}
          >
            <motion.p
              key={activeTestimonial}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              style={{
                color: 'oklch(0.88 0.02 280)',
                fontSize: '0.9375rem',
                lineHeight: 1.7,
                fontStyle: 'italic',
                marginBottom: '16px',
              }}
            >
              "{TESTIMONIALS[activeTestimonial].quote}"
            </motion.p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: 'white', fontWeight: 600, fontSize: '0.875rem' }}>{TESTIMONIALS[activeTestimonial].author}</p>
                <p style={{ color: 'oklch(0.60 0.04 280)', fontSize: '0.8125rem' }}>{TESTIMONIALS[activeTestimonial].role}</p>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTestimonial(i)}
                    style={{
                      width: i === activeTestimonial ? '20px' : '6px',
                      height: '6px',
                      borderRadius: '999px',
                      background: i === activeTestimonial ? 'oklch(0.76 0.16 280)' : 'oklch(1 0 0 / 0.25)',
                      border: 'none', cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* ─── RIGHT PANEL ─────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        background: 'oklch(0.985 0.005 280)',
        position: 'relative',
        overflowY: 'auto',
      }}>
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 80% 50% at 50% 0%, oklch(0.55 0.24 280 / 0.05), transparent)',
        }} />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}
        >
          <Link
            to="/"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              color: '#71717a', textDecoration: 'none',
              fontSize: '0.875rem', marginBottom: '36px',
              fontWeight: 500, transition: 'color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'oklch(0.55 0.24 280)'}
            onMouseLeave={e => e.currentTarget.style.color = '#71717a'}
          >
            <ArrowLeft size={15} /> Back to home
          </Link>

          <div style={{ marginBottom: '32px' }}>
            <h1 style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontSize: 'clamp(1.625rem, 3vw, 2rem)',
              fontWeight: 700, color: '#09090b',
              marginBottom: '10px', lineHeight: 1.2, letterSpacing: '-0.02em',
            }}>
              Welcome back 👋
            </h1>
            <p style={{ color: '#71717a', fontSize: '0.9375rem', lineHeight: 1.6 }}>
              Sign in to continue your journey with the community.
            </p>
          </div>

          {/* Form card */}
          <div style={{
            background: 'white',
            borderRadius: '24px',
            border: '1px solid #e4e4e7',
            padding: '36px 32px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.03), 0 16px 48px rgba(0,0,0,0.07)',
          }}>
            {/* Incorrect Password Error Banner */}
            <AnimatePresence>
              {authError && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                  }}
                >
                  <AlertCircle size={18} style={{ color: '#dc2626', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600, color: '#991b1b', fontSize: '0.875rem' }}>
                      Incorrect Password or Email
                    </div>
                    <div style={{ color: '#b91c1c', fontSize: '0.8125rem', marginTop: '2px' }}>
                      {authError}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Email field */}
              <div>
                <label style={{
                  display: 'block', fontSize: '0.875rem',
                  fontWeight: 600, color: '#3f3f46', marginBottom: '8px',
                }}>
                  Email address
                </label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className="input-base"
                  autoComplete="email"
                  style={{
                    fontSize: '0.9375rem',
                    borderColor: authError ? '#ef4444' : undefined,
                  }}
                />
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                    style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    {errors.email.message}
                  </motion.p>
                )}
              </div>

              {/* Password field */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46' }}>
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    style={{
                      fontSize: '0.8125rem', color: 'oklch(0.55 0.24 280)',
                      textDecoration: 'none', fontWeight: 500,
                    }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    {...register('password')}
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="input-base"
                    style={{
                      paddingRight: '44px',
                      fontSize: '0.9375rem',
                      borderColor: authError ? '#ef4444' : undefined,
                    }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    style={{
                      position: 'absolute', right: '12px', top: '50%',
                      transform: 'translateY(-50%)', background: 'none',
                      border: 'none', cursor: 'pointer', color: '#a1a1aa',
                      display: 'flex', padding: '4px', borderRadius: '6px',
                      transition: 'color 0.15s',
                    }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                    style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '6px' }}
                  >
                    {errors.password.message}
                  </motion.p>
                )}
              </div>

              {/* Submit button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileTap={{ scale: 0.98 }}
                whileHover={{ translateY: -1 }}
                className="btn btn-primary"
                style={{
                  width: '100%', padding: '13px',
                  fontSize: '1rem', marginTop: '4px',
                  borderRadius: '12px',
                  background: isSubmitting
                    ? 'oklch(0.65 0.20 280)'
                    : 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.50 0.26 295))',
                  boxShadow: isSubmitting ? 'none' : '0 4px 16px oklch(0.55 0.24 280 / 0.30)',
                  transition: 'all 0.2s ease',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                }}
              >
                {isSubmitting ? (
                  <><Loader2 size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> Signing in…</>
                ) : (
                  'Sign in to Symptom Circle'
                )}
              </motion.button>
            </form>
          </div>

          <p style={{
            textAlign: 'center', marginTop: '24px',
            fontSize: '0.9rem', color: '#71717a',
          }}>
            New here?{' '}
            <Link
              to="/register"
              style={{ color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none' }}
            >
              Create a free account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;

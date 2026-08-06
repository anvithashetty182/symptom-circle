import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Heart, Eye, EyeOff, Loader2, ArrowLeft, Users, Sparkles, ShieldCheck, BookOpen } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import PasswordStrengthMeter from '../../components/ui/PasswordStrengthMeter';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['patient', 'doctor']).default('patient'),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const BENEFITS = [
  { icon: Users, text: 'Anonymous community matching', color: 'oklch(0.55 0.24 280)' },
  { icon: Sparkles, text: 'AI-powered journey insights', color: 'oklch(0.58 0.22 15)' },
  { icon: BookOpen, text: 'Private symptom journal', color: 'oklch(0.47 0.12 150)' },
  { icon: ShieldCheck, text: 'Recovery story sharing', color: 'oklch(0.78 0.18 75)' },
];

const ROLE_CONFIG = {
  patient: {
    label: 'Patient',
    description: 'I\'m navigating a health journey',
    emoji: '🌱',
  },
  doctor: {
    label: 'Healthcare Provider',
    description: 'I support patients in their care',
    emoji: '🩺',
  },
};

const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'patient' },
  });

  const role = watch('role');
  const password = watch('password') || '';

  const onSubmit = async (data) => {
    try {
      const { confirmPassword, ...userData } = data;
      await registerUser(userData);
      toast.success('Welcome to Symptom Circle!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* ─── LEFT PANEL ─────────────────────────────── */}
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
        <div style={{ position: 'absolute', width: 400, height: 400, top: -120, right: -80, borderRadius: '50%', background: 'oklch(0.55 0.24 280 / 0.20)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 300, height: 300, bottom: 60, left: -60, borderRadius: '50%', background: 'oklch(0.58 0.22 15 / 0.15)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, oklch(1 0 0 / 0.04) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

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
            <span style={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 700, fontSize: '1.125rem', color: 'white' }}>
              Symptom Circle
            </span>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.08em', color: 'oklch(0.76 0.16 280)', textTransform: 'uppercase', marginBottom: '16px' }}>
              Join the community
            </p>
            <h2 style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
              fontWeight: 700, lineHeight: 1.2, color: 'white', marginBottom: '16px',
            }}>
              Learn from real journeys,<br />not random searches.
            </h2>
            <p style={{ color: 'oklch(0.70 0.04 280)', lineHeight: 1.75, fontSize: '0.9375rem', marginBottom: '40px' }}>
              Join a compassionate community of people sharing their health journeys anonymously and supportively.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {BENEFITS.map(({ icon: Icon, text, color }, i) => (
                <motion.div
                  key={text}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.1, duration: 0.5 }}
                  style={{ display: 'flex', alignItems: 'center', gap: '14px' }}
                >
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                    background: `${color.replace(')', ' / 0.15)')}`.replace('oklch(', 'oklch('),
                    border: `1px solid ${color.replace(')', ' / 0.25)')}`.replace('oklch(', 'oklch('),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={16} style={{ color }} />
                  </div>
                  <span style={{ color: 'oklch(0.82 0.04 280)', fontSize: '0.9375rem', fontWeight: 500 }}>{text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          style={{
            position: 'relative', zIndex: 1,
            background: 'oklch(1 0 0 / 0.06)', border: '1px solid oklch(1 0 0 / 0.10)',
            borderRadius: '14px', padding: '20px 24px',
            display: 'flex', alignItems: 'center', gap: '14px',
          }}
        >
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'oklch(0.47 0.12 150 / 0.2)', border: '1px solid oklch(0.47 0.12 150 / 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ShieldCheck size={18} color="oklch(0.65 0.12 150)" />
          </div>
          <div>
            <p style={{ color: 'white', fontWeight: 600, fontSize: '0.875rem', marginBottom: '2px' }}>Private by design</p>
            <p style={{ color: 'oklch(0.60 0.04 280)', fontSize: '0.8125rem' }}>Your identity is never shared without consent</p>
          </div>
        </motion.div>
      </motion.div>

      {/* ─── RIGHT PANEL ─────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '48px 24px', background: 'oklch(0.985 0.005 280)',
        position: 'relative', overflowY: 'auto',
      }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 50% at 50% 0%, oklch(0.55 0.24 280 / 0.05), transparent)' }} />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          style={{ width: '100%', maxWidth: '460px', position: 'relative', zIndex: 1 }}
        >
          <Link
            to="/"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '28px', fontWeight: 500 }}
          >
            <ArrowLeft size={15} /> Back
          </Link>

          <div style={{ marginBottom: '28px' }}>
            <h1 style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 'clamp(1.625rem, 3vw, 2rem)', fontWeight: 700, color: '#09090b', marginBottom: '8px', letterSpacing: '-0.02em' }}>
              Create your account
            </h1>
            <p style={{ color: '#71717a', fontSize: '0.9375rem' }}>
              Free forever. No credit card required.
            </p>
          </div>

          <div style={{
            background: 'white', borderRadius: '24px',
            border: '1px solid #e4e4e7', padding: '32px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.03), 0 16px 48px rgba(0,0,0,0.07)',
          }}>
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Role selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '10px' }}>
                  I am joining as a
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {Object.entries(ROLE_CONFIG).map(([r, cfg]) => (
                    <label
                      key={r}
                      style={{
                        display: 'flex', flexDirection: 'column', gap: '4px',
                        padding: '14px 16px',
                        border: `1.5px solid ${role === r ? 'oklch(0.55 0.24 280)' : '#e4e4e7'}`,
                        borderRadius: '12px', cursor: 'pointer',
                        background: role === r ? 'oklch(0.97 0.02 280)' : 'white',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <input {...register('role')} type="radio" value={r} style={{ display: 'none' }} />
                      <span style={{ fontSize: '1.1rem' }}>{cfg.emoji}</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: role === r ? 'oklch(0.47 0.26 280)' : '#3f3f46' }}>
                        {cfg.label}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#a1a1aa', lineHeight: 1.4 }}>{cfg.description}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '8px' }}>Full Name</label>
                <input {...register('name')} type="text" placeholder="Jordan Smith" className="input-base" autoComplete="name" />
                {errors.name && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '6px' }}>{errors.name.message}</motion.p>}
              </div>

              {/* Email */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '8px' }}>Email</label>
                <input {...register('email')} type="email" placeholder="you@example.com" className="input-base" autoComplete="email" />
                {errors.email && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '6px' }}>{errors.email.message}</motion.p>}
              </div>

              {/* Password with Strength Meter */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '8px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="8+ characters" className="input-base" style={{ paddingRight: '44px' }} />
                  <button type="button" onClick={() => setShowPass((p) => !p)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#a1a1aa', display: 'flex', padding: '4px' }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '6px' }}>{errors.password.message}</motion.p>}

                {/* Live Password Strength Indicator */}
                <PasswordStrengthMeter password={password} />
              </div>

              {/* Confirm Password */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '8px' }}>Confirm Password</label>
                <input {...register('confirmPassword')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-base" />
                {errors.confirmPassword && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '6px' }}>{errors.confirmPassword.message}</motion.p>}
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileTap={{ scale: 0.98 }}
                className="btn btn-primary"
                style={{
                  width: '100%', padding: '13px', fontSize: '1rem', marginTop: '4px',
                  borderRadius: '12px',
                  background: isSubmitting ? 'oklch(0.65 0.20 280)' : 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.50 0.26 295))',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                }}
              >
                {isSubmitting ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Creating account…</> : 'Join Symptom Circle'}
              </motion.button>
            </form>
          </div>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.875rem', color: '#71717a' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;

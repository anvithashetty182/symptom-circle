import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Heart, Eye, EyeOff, Loader2, ArrowLeft, Check } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['patient', 'doctor']).default('patient'),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const BENEFITS = [
  'Anonymous community matching',
  'AI-powered journey insights',
  'Private symptom journal',
  'Recovery story sharing',
];

const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'patient' },
  });

  const role = watch('role');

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
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#fafafa' }}>
      {/* Left panel */}
      <div style={{
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px', background: 'linear-gradient(135deg, oklch(0.97 0.02 280) 0%, oklch(0.97 0.03 15) 100%)',
        borderRight: '1px solid #e4e4e7',
      }}
        className="hidden lg:flex"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '48px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Heart size={20} fill="white" color="white" />
          </div>
          <span style={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: '1.125rem', color: '#09090b' }}>Symptom Circle</span>
        </div>

        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b', marginBottom: '16px', lineHeight: 1.2 }}>
          Learn from real journeys,<br />not random searches.
        </h2>
        <p style={{ color: '#71717a', lineHeight: 1.7, marginBottom: '40px' }}>
          Join a community of people sharing their health journeys anonymously.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {BENEFITS.map((benefit) => (
            <div key={benefit} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'oklch(0.55 0.24 280)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Check size={12} color="white" strokeWidth={3} />
              </div>
              <span style={{ color: '#3f3f46', fontWeight: 500, fontSize: '0.9375rem' }}>{benefit}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ width: '100%', maxWidth: '420px' }}
        >
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '28px' }}>
            <ArrowLeft size={15} /> Back
          </Link>

          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.75rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>
            Create your account
          </h1>
          <p style={{ color: '#71717a', marginBottom: '28px', fontSize: '0.9375rem' }}>
            Free forever. No credit card required.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Role selector */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '8px' }}>I am joining as a</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {['patient', 'doctor'].map((r) => (
                  <label
                    key={r}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '10px 14px',
                      border: `1.5px solid ${role === r ? 'oklch(0.55 0.24 280)' : '#e4e4e7'}`,
                      borderRadius: '10px',
                      cursor: 'pointer',
                      background: role === r ? 'oklch(0.97 0.02 280)' : 'white',
                      transition: 'all 0.15s',
                    }}
                  >
                    <input {...register('role')} type="radio" value={r} style={{ display: 'none' }} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: role === r ? 'oklch(0.47 0.26 280)' : '#3f3f46', textTransform: 'capitalize' }}>{r}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '6px' }}>Full Name</label>
              <input {...register('name')} type="text" placeholder="Jordan Smith" className="input-base" autoComplete="name" />
              {errors.name && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.name.message}</p>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '6px' }}>Email</label>
              <input {...register('email')} type="email" placeholder="you@example.com" className="input-base" autoComplete="email" />
              {errors.email && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.email.message}</p>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '6px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="8+ characters" className="input-base" style={{ paddingRight: '40px' }} />
                <button type="button" onClick={() => setShowPass((p) => !p)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#a1a1aa' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.password.message}</p>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '6px' }}>Confirm Password</label>
              <input {...register('confirmPassword')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-base" />
              {errors.confirmPassword && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.confirmPassword.message}</p>}
            </div>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '4px' }}
            >
              {isSubmitting ? <><Loader2 size={18} /> Creating account...</> : 'Create account'}
            </motion.button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.875rem', color: '#71717a' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>

          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.75rem', color: '#a1a1aa', lineHeight: 1.6 }}>
            By creating an account, you agree that Symptom Circle is not a medical service and does not provide medical advice.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;

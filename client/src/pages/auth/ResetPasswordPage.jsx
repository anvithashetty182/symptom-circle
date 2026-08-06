import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import { authApi } from '../../api';
import PasswordStrengthMeter from '../../components/ui/PasswordStrengthMeter';
import toast from 'react-hot-toast';

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [done, setDone] = useState(false);
  const token = searchParams.get('token');

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });
  const passwordValue = watch('password') || '';

  const onSubmit = async ({ password }) => {
    try {
      await authApi.resetPassword({ token, password });
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Reset failed. Link may be expired.');
    }
  };

  if (!token) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fafafa', padding: '24px' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Invalid link</h2>
          <Link to="/forgot-password" style={{ color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none' }}>Request a new reset link</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fafafa', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #e4e4e7', padding: '40px' }}>
          {done ? (
            <div style={{ textAlign: 'center' }}>
              <CheckCircle size={48} style={{ color: 'oklch(0.47 0.12 150)', margin: '0 auto 20px' }} />
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Password reset!</h2>
              <p style={{ color: '#71717a' }}>Redirecting you to sign in...</p>
            </div>
          ) : (
            <>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.625rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>Set new password</h1>
              <p style={{ color: '#71717a', marginBottom: '28px', fontSize: '0.9375rem' }}>Choose a strong password for your account.</p>
              <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '6px' }}>New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="8+ characters" className="input-base" style={{ paddingRight: '40px' }} />
                    <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#a1a1aa' }}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.password.message}</p>}
                  <PasswordStrengthMeter password={passwordValue} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '6px' }}>Confirm Password</label>
                  <input {...register('confirmPassword')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-base" />
                  {errors.confirmPassword && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.confirmPassword.message}</p>}
                </div>
                <motion.button type="submit" disabled={isSubmitting} whileTap={{ scale: 0.98 }} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                  {isSubmitting ? <><Loader2 size={16} /> Resetting...</> : 'Reset password'}
                </motion.button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ResetPasswordPage;

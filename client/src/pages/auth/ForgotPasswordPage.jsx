import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Heart, ArrowLeft, Mail, Loader2, CheckCircle } from 'lucide-react';
import { authApi } from '../../api';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async ({ email }) => {
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send reset email');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fafafa', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ width: '100%', maxWidth: '420px' }}>
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '32px' }}>
          <ArrowLeft size={15} /> Back to sign in
        </Link>
        <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #e4e4e7', padding: '40px', textAlign: 'center' }}>
          {sent ? (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <CheckCircle size={48} style={{ color: 'oklch(0.47 0.12 150)', margin: '0 auto 20px' }} />
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>Check your email</h2>
              <p style={{ color: '#71717a', lineHeight: 1.7 }}>If an account exists, we've sent a reset link.</p>
              <Link to="/login" style={{ display: 'inline-block', marginTop: '24px', color: 'oklch(0.55 0.24 280)', fontWeight: 600, textDecoration: 'none' }}>Back to sign in</Link>
            </motion.div>
          ) : (
            <>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'oklch(0.97 0.02 280)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Mail size={24} style={{ color: 'oklch(0.55 0.24 280)' }} />
              </div>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.625rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>Reset your password</h1>
              <p style={{ color: '#71717a', marginBottom: '28px', fontSize: '0.9375rem' }}>Enter your email and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit(onSubmit)} style={{ textAlign: 'left' }}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#3f3f46', marginBottom: '6px' }}>Email address</label>
                  <input {...register('email', { required: true })} type="email" placeholder="you@example.com" className="input-base" />
                </div>
                <motion.button type="submit" disabled={isSubmitting} whileTap={{ scale: 0.98 }} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                  {isSubmitting ? <><Loader2 size={16} /> Sending...</> : 'Send reset link'}
                </motion.button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;

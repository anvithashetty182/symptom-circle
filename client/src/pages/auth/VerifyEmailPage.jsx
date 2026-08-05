import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { authApi } from '../../api';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['verify-email', token],
    queryFn: () => authApi.verifyEmail(token),
    enabled: !!token,
    retry: 0,
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fafafa', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ background: 'white', borderRadius: '20px', border: '1px solid #e4e4e7', padding: '56px 40px', maxWidth: '420px', width: '100%', textAlign: 'center' }}>
        {isLoading && (
          <>
            <Loader2 size={48} style={{ color: 'oklch(0.55 0.24 280)', margin: '0 auto 20px', animation: 'spin 1s linear infinite' }} />
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Verifying your email...</h2>
            <p style={{ color: '#71717a' }}>Just a moment.</p>
          </>
        )}
        {!isLoading && !isError && (
          <>
            <CheckCircle size={48} style={{ color: 'oklch(0.47 0.12 150)', margin: '0 auto 20px' }} />
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Email verified!</h2>
            <p style={{ color: '#71717a', marginBottom: '24px' }}>{data?.data?.message || 'Your account is now active.'}</p>
            <Link to="/login" className="btn btn-primary" style={{ padding: '12px 28px' }}>Sign in</Link>
          </>
        )}
        {isError && (
          <>
            <XCircle size={48} style={{ color: 'oklch(0.58 0.22 15)', margin: '0 auto 20px' }} />
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Verification failed</h2>
            <p style={{ color: '#71717a', marginBottom: '24px' }}>The link may be expired or invalid.</p>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '12px 28px' }}>Go to login</Link>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyEmailPage;

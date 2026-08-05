import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fafafa', padding: '24px', textAlign: 'center' }}>
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
      <div style={{ fontFamily: 'Fraunces, serif', fontSize: '8rem', fontWeight: 700, color: '#e4e4e7', lineHeight: 1, marginBottom: '24px', userSelect: 'none' }}>404</div>
      <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b', marginBottom: '12px' }}>Page not found</h1>
      <p style={{ color: '#71717a', fontSize: '1.0625rem', marginBottom: '36px', maxWidth: '400px' }}>
        The page you're looking for doesn't exist. You may have followed a broken link.
      </p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary" style={{ padding: '12px 24px' }}>
          <Home size={16} /> Go home
        </Link>
        <button onClick={() => window.history.back()} className="btn btn-secondary" style={{ padding: '12px 24px' }}>
          <ArrowLeft size={16} /> Go back
        </button>
      </div>
    </motion.div>
  </div>
);

export default NotFoundPage;

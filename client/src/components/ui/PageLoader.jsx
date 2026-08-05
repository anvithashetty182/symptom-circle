import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

const PageLoader = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      background: '#fafafa',
    }}
  >
    <motion.div
      animate={{
        scale: [1, 1.15, 1],
        opacity: [0.7, 1, 0.7],
      }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Heart
        size={36}
        fill="oklch(0.55 0.24 280)"
        style={{ color: 'oklch(0.55 0.24 280)' }}
      />
    </motion.div>
    <motion.p
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{
        fontSize: '0.875rem',
        color: '#71717a',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 500,
      }}
    >
      Loading...
    </motion.p>
  </div>
);

export default PageLoader;

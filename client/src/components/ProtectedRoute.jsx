import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Activity className="text-brand-500" size={32} style={{ color: 'oklch(0.55 0.24 280)' }} />
        </motion.div>
      </div>
    );
  }

  if (!isAuthenticated) {
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`, { replace: true });
    return null;
  }

  if (requiredRole && user?.role !== requiredRole) {
    navigate('/', { replace: true });
    return null;
  }

  return children;
};

export default ProtectedRoute;

import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, BookOpen, Users, Sparkles, Bell, User,
  Menu, X, LogOut, ChevronDown, Shield, Stethoscope,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '../api';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isDoctor = user?.role === 'doctor';
  const isAdmin = user?.role === 'admin';

  const navLinks = [
    { to: isDoctor ? '/doctor-dashboard' : '/dashboard', label: isDoctor ? 'Doctor Dashboard' : 'Dashboard', icon: isDoctor ? Stethoscope : Heart },
    { to: '/journals', label: 'My Journey', icon: BookOpen },
    { to: '/community', label: 'Community', icon: Users },
    { to: '/ai-search', label: 'AI Search', icon: Sparkles },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const { data: notifData } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: () => notificationsApi.getAll({ limit: 1, unreadOnly: true }),
    enabled: isAuthenticated,
    refetchInterval: 60000,
  });

  const unreadCount = notifData?.data?.data?.unreadCount || 0;

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/');
  };

  const navBg = scrolled
    ? 'rgba(255,255,255,0.92)'
    : 'rgba(255,255,255,0.72)';

  return (
    <>
      <motion.header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          height: '64px',
          background: navBg,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: scrolled ? '1px solid #e4e4e7' : '1px solid transparent',
          transition: 'all 0.25s ease',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <motion.div
              whileHover={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.4 }}
              style={{
                width: '34px', height: '34px',
                background: 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))',
                borderRadius: '10px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Heart size={18} fill="white" color="white" />
            </motion.div>
            <span style={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: '1.125rem', color: '#09090b' }}>
              Symptom Circle
            </span>
          </Link>

          {/* Desktop Nav */}
          {isAuthenticated && (
            <nav style={{ display: 'flex', gap: '4px', alignItems: 'center' }} className="hidden md:flex">
              {navLinks.map(({ to, label, icon: Icon }) => {
                const active = location.pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      color: active ? 'oklch(0.47 0.26 280)' : '#71717a',
                      background: active ? 'oklch(0.97 0.02 280)' : 'transparent',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = '#f4f4f5';
                        e.currentTarget.style.color = '#3f3f46';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#71717a';
                      }
                    }}
                  >
                    <Icon size={15} />
                    {label}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right: Notifications + Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <Link
                  to="/notifications"
                  style={{ position: 'relative', padding: '8px', borderRadius: '8px', color: '#71717a', textDecoration: 'none', display: 'flex' }}
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{
                        position: 'absolute', top: '4px', right: '4px',
                        width: '16px', height: '16px',
                        background: 'oklch(0.58 0.22 15)',
                        color: 'white',
                        borderRadius: '999px',
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: '2px solid white',
                      }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                  )}
                </Link>

                {/* Profile Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setProfileOpen((p) => !p)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '6px 10px',
                      border: '1.5px solid #e4e4e7',
                      borderRadius: '10px',
                      background: 'white',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      color: '#3f3f46',
                    }}
                  >
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%',
                      background: user?.avatar?.url ? 'none' : 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))',
                      overflow: 'hidden',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontSize: '0.75rem', fontWeight: 700,
                    }}>
                      {user?.avatar?.url ? (
                        <img src={user.avatar.url} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        user?.name?.charAt(0)?.toUpperCase()
                      )}
                    </div>
                    <span className="hidden md:block">{user?.name?.split(' ')[0]}</span>
                    <ChevronDown size={14} />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        style={{
                          position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                          minWidth: '190px',
                          background: 'white',
                          border: '1px solid #e4e4e7',
                          borderRadius: '12px',
                          boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
                          overflow: 'hidden',
                          zIndex: 100,
                        }}
                      >
                        <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', textDecoration: 'none', color: '#3f3f46', fontSize: '0.875rem' }}>
                          <User size={15} /> Profile
                        </Link>
                        {isDoctor && (
                          <Link to="/doctor-dashboard" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', textDecoration: 'none', color: 'oklch(0.40 0.14 150)', fontWeight: 600, fontSize: '0.875rem' }}>
                            <Stethoscope size={15} /> Doctor Dashboard
                          </Link>
                        )}
                        {isAdmin && (
                          <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', textDecoration: 'none', color: '#3f3f46', fontSize: '0.875rem' }}>
                            <Shield size={15} /> Admin
                          </Link>
                        )}
                        <div style={{ height: '1px', background: '#f4f4f5', margin: '4px 0' }} />
                        <button
                          onClick={handleLogout}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', color: 'oklch(0.50 0.24 15)', fontSize: '0.875rem', background: 'none', border: 'none', cursor: 'pointer', width: '100%' }}
                        >
                          <LogOut size={15} /> Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" style={{ fontSize: '0.875rem' }}>Sign in</Link>
                <Link to="/register" className="btn btn-primary" style={{ fontSize: '0.875rem' }}>Get started</Link>
              </>
            )}

            {/* Mobile Menu Toggle */}
            {isAuthenticated && (
              <button
                onClick={() => setMobileOpen((p) => !p)}
                style={{ padding: '8px', border: 'none', background: 'none', cursor: 'pointer', color: '#71717a' }}
                className="md:hidden"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>
      </motion.header>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: 'fixed', top: '64px', left: 0, right: 0,
              background: 'white',
              borderBottom: '1px solid #e4e4e7',
              zIndex: 49,
              padding: '12px',
            }}
          >
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  color: location.pathname.startsWith(to) ? 'oklch(0.47 0.26 280)' : '#3f3f46',
                  background: location.pathname.startsWith(to) ? 'oklch(0.97 0.02 280)' : 'transparent',
                  fontWeight: 500, fontSize: '0.9375rem',
                }}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

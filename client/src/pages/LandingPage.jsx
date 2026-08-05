import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Heart, Search, Users, TrendingUp, Shield, ArrowRight,
  BookOpen, Sparkles, ChevronRight, Activity, MapPin,
} from 'lucide-react';
import { statsApi } from '../api';

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
};

const stagger = {
  initial: {},
  whileInView: {},
  transition: { staggerChildren: 0.1 },
};

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Symptom Journal',
    description: 'Log daily symptoms with severity, duration, and triggers. Build your personal health timeline.',
    color: 'oklch(0.97 0.02 280)',
    iconColor: 'oklch(0.55 0.24 280)',
  },
  {
    icon: Sparkles,
    title: 'AI Similarity Search',
    description: 'Semantic search connects you with people who experienced what you are going through — not just keyword matches.',
    color: 'oklch(0.97 0.03 15)',
    iconColor: 'oklch(0.58 0.22 15)',
  },
  {
    icon: TrendingUp,
    title: 'Journey Timelines',
    description: 'See your journey from first symptom to today. Share it anonymously. Inspire others.',
    color: 'oklch(0.97 0.02 150)',
    iconColor: 'oklch(0.47 0.12 150)',
  },
  {
    icon: Users,
    title: 'Anonymous Community',
    description: 'Ask, share, and connect — fully anonymously. Your identity stays private, your story travels.',
    color: 'oklch(0.97 0.02 280)',
    iconColor: 'oklch(0.55 0.24 280)',
  },
  {
    icon: Activity,
    title: 'AI Journey Summary',
    description: 'Get aggregated community insights about your symptoms — without any diagnosis.',
    color: 'oklch(0.97 0.03 15)',
    iconColor: 'oklch(0.58 0.22 15)',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description: 'Full anonymity control. You decide what you share and when. We never sell your data.',
    color: 'oklch(0.97 0.02 150)',
    iconColor: 'oklch(0.47 0.12 150)',
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Start your journal', description: 'Log your symptoms, doctor visits, tests, and how you feel each day.' },
  { step: '02', title: 'Find similar journeys', description: 'Our AI finds community members who experienced similar things — all anonymous.' },
  { step: '03', title: 'Read real summaries', description: 'Get AI-generated summaries of what similar people experienced and what helped them.' },
  { step: '04', title: 'Share when ready', description: 'Publish your journey anonymously to help others. Your experience matters.' },
];

const LandingPage = () => {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const { data: statsData } = useQuery({
    queryKey: ['public-stats'],
    queryFn: () => statsApi.getPublic(),
    retry: 1,
  });

  const stats = statsData?.data?.data;

  return (
    <div style={{ overflowX: 'hidden' }}>
      {/* Hero */}
      <section
        ref={heroRef}
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background decoration */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 80% 60% at 50% -10%, oklch(0.93 0.05 280 / 0.3), transparent)',
          pointerEvents: 'none',
        }} />
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="float-animation"
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', top: '15%', right: '8%',
            width: '320px', height: '320px',
            background: 'radial-gradient(circle, oklch(0.93 0.05 280 / 0.4), transparent)',
            borderRadius: '50%',
            filter: 'blur(40px)',
            pointerEvents: 'none',
          }}
        />
        <motion.div
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', bottom: '20%', left: '5%',
            width: '240px', height: '240px',
            background: 'radial-gradient(circle, oklch(0.97 0.03 15 / 0.5), transparent)',
            borderRadius: '50%',
            filter: 'blur(32px)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 24px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '6px 16px',
              background: 'oklch(0.97 0.02 280)',
              border: '1px solid oklch(0.86 0.10 280)',
              borderRadius: '999px',
              marginBottom: '32px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'oklch(0.47 0.26 280)',
            }}
          >
            <MapPin size={13} />
            Google Maps for Patient Journeys
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{
              fontFamily: 'Fraunces, serif',
              fontSize: 'clamp(2.5rem, 7vw, 5rem)',
              fontWeight: 700,
              lineHeight: 1.08,
              color: '#09090b',
              marginBottom: '24px',
            }}
          >
            Learn from real{' '}
            <span style={{
              background: 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              health journeys
            </span>
            ,<br />
            not random searches.
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{
              fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
              color: '#71717a',
              maxWidth: '620px',
              margin: '0 auto 40px',
              lineHeight: 1.7,
            }}
          >
            Symptom Circle anonymously connects people experiencing similar symptoms
            and shows you what their journey actually looked like — before, during, and after.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link
              to="/register"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '14px 28px',
                background: 'oklch(0.55 0.24 280)',
                color: 'white',
                borderRadius: '12px',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'oklch(0.47 0.26 280)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px oklch(0.55 0.24 280 / 0.35)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'oklch(0.55 0.24 280)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Start my journey
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/community"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '14px 28px',
                background: 'white',
                color: '#3f3f46',
                borderRadius: '12px',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                border: '1.5px solid #e4e4e7',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#fafafa';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <Search size={18} />
              Explore community
            </Link>
          </motion.div>

          {/* Live Stats */}
          {stats && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              style={{
                display: 'flex', gap: '32px', justifyContent: 'center', flexWrap: 'wrap',
                marginTop: '64px',
                paddingTop: '40px',
                borderTop: '1px solid #e4e4e7',
              }}
            >
              {[
                { value: stats.users?.toLocaleString() || '0', label: 'Members' },
                { value: stats.journeys?.toLocaleString() || '0', label: 'Journeys shared' },
                { value: stats.recoveredJourneys?.toLocaleString() || '0', label: 'Recovery stories' },
              ].map(({ value, label }) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b' }}>{value}</div>
                  <div style={{ fontSize: '0.8125rem', color: '#71717a', fontWeight: 500, marginTop: '2px' }}>{label}</div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '100px 24px', background: '#fafafa' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <motion.div {...fadeUp} style={{ textAlign: 'center', marginBottom: '64px' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'oklch(0.55 0.24 280)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Everything you need
            </p>
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>
              Built for the real health journey
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#71717a', maxWidth: '560px', margin: '0 auto', lineHeight: 1.7 }}>
              Not a symptom checker. Not a diagnosis tool. A community platform that helps you understand what others experienced.
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '28px',
                  border: '1px solid #e4e4e7',
                  cursor: 'default',
                  transition: 'box-shadow 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{
                  width: '44px', height: '44px', borderRadius: '12px',
                  background: feat.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '16px',
                }}>
                  <feat.icon size={22} style={{ color: feat.iconColor }} />
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '1.0625rem', color: '#09090b', marginBottom: '8px' }}>{feat.title}</h3>
                <p style={{ color: '#71717a', lineHeight: 1.65, fontSize: '0.9375rem' }}>{feat.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <motion.div {...fadeUp} style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>
              How it works
            </h2>
            <p style={{ color: '#71717a', fontSize: '1.125rem', lineHeight: 1.7 }}>
              Four steps to finding people who understand your experience.
            </p>
          </motion.div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {HOW_IT_WORKS.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  display: 'flex',
                  gap: '32px',
                  alignItems: 'flex-start',
                  padding: '40px 0',
                  borderBottom: i < HOW_IT_WORKS.length - 1 ? '1px solid #f4f4f5' : 'none',
                  flexDirection: i % 2 === 0 ? 'row' : 'row-reverse',
                }}
              >
                <div style={{
                  minWidth: '64px', height: '64px',
                  background: 'oklch(0.97 0.02 280)',
                  borderRadius: '16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Fraunces, serif',
                  fontSize: '1.25rem', fontWeight: 700,
                  color: 'oklch(0.55 0.24 280)',
                }}>
                  {step.step}
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: '1.25rem', color: '#09090b', marginBottom: '8px' }}>{step.title}</h3>
                  <p style={{ color: '#71717a', lineHeight: 1.7, fontSize: '1rem' }}>{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '100px 24px' }}>
        <motion.div
          {...fadeUp}
          style={{
            maxWidth: '700px',
            margin: '0 auto',
            textAlign: 'center',
            background: 'linear-gradient(135deg, oklch(0.97 0.02 280), oklch(0.97 0.03 15))',
            borderRadius: '24px',
            padding: '64px 40px',
            border: '1px solid oklch(0.86 0.10 280 / 0.3)',
          }}
        >
          <Heart size={40} fill="oklch(0.55 0.24 280)" style={{ color: 'oklch(0.55 0.24 280)', marginBottom: '24px' }} />
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>
            Your journey matters.
          </h2>
          <p style={{ color: '#71717a', fontSize: '1.125rem', lineHeight: 1.7, marginBottom: '32px' }}>
            Start logging your experience today. Help others find people who understand what they are going through.
          </p>
          <Link
            to="/register"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '14px 32px',
              background: 'oklch(0.55 0.24 280)',
              color: 'white',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '1rem',
            }}
          >
            Join Symptom Circle
            <ChevronRight size={18} />
          </Link>
          <p style={{ marginTop: '16px', fontSize: '0.8125rem', color: '#a1a1aa' }}>
            Free. Anonymous. Community-driven.
          </p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid #e4e4e7', padding: '40px 24px', textAlign: 'center' }}>
        <p style={{ color: '#a1a1aa', fontSize: '0.875rem' }}>
          ⚕️ Symptom Circle is not a medical device and does not provide medical advice, diagnosis, or treatment.
          Always seek the guidance of a qualified healthcare professional.
        </p>
        <p style={{ color: '#d4d4d8', fontSize: '0.8125rem', marginTop: '8px' }}>
          © {new Date().getFullYear()} Symptom Circle. Built with care.
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;

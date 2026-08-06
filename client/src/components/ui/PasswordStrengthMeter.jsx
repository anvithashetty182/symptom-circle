import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

export const checkPasswordStrength = (password = '') => {
  let score = 0;
  if (!password) return { score: 0, label: '', color: '#e4e4e7', checks: {} };

  const checks = {
    length: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasUpperLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  if (checks.length) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasUpperLower) score += 1;
  if (checks.hasSpecial) score += 1;

  let label = 'Weak';
  let color = '#ef4444'; // Red

  if (score === 2) {
    label = 'Fair';
    color = '#f97316'; // Orange
  } else if (score === 3) {
    label = 'Good';
    color = '#eab308'; // Yellow
  } else if (score === 4) {
    label = 'Strong';
    color = '#22c55e'; // Green
  }

  return { score, label, color, checks };
};

export default function PasswordStrengthMeter({ password = '' }) {
  const { score, label, color, checks } = useMemo(() => checkPasswordStrength(password), [password]);

  if (!password) return null;

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: '8px' }}>
      {/* Bar meter */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#71717a' }}>Password Strength:</span>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color }}>{label}</span>
      </div>

      <div style={{ display: 'flex', gap: '4px', height: '5px', marginBottom: '8px' }}>
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            style={{
              flex: 1,
              height: '100%',
              borderRadius: '999px',
              background: step <= score ? color : '#e4e4e7',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>

      {/* Criteria checklist */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '0.7rem' }}>
        {[
          { key: 'length', text: 'At least 8 characters' },
          { key: 'hasUpperLower', text: 'Upper & lowercase' },
          { key: 'hasNumber', text: 'At least 1 number' },
          { key: 'hasSpecial', text: 'Special character' },
        ].map(({ key, text }) => {
          const pass = checks[key];
          return (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: pass ? '#16a34a' : '#a1a1aa' }}>
              {pass ? <Check size={12} /> : <X size={12} />}
              <span>{text}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

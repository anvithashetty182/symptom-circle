/**
 * Email Service — Brevo (SendinBlue) free tier
 * Falls back gracefully if not configured
 */

const axios = require('axios');
const logger = require('../utils/logger');

const BREVO_API = 'https://api.brevo.com/v3/smtp/email';

const sendEmail = async ({ to, subject, htmlContent, textContent }) => {
  if (!process.env.BREVO_API_KEY) {
    logger.warn('Email service not configured (BREVO_API_KEY missing). Email skipped.');
    return;
  }

  try {
    await axios.post(
      BREVO_API,
      {
        sender: {
          email: process.env.BREVO_SENDER_EMAIL || 'noreply@symptomcircle.app',
          name: process.env.BREVO_SENDER_NAME || 'Symptom Circle',
        },
        to: [{ email: to }],
        subject,
        htmlContent,
        textContent,
      },
      {
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    logger.error(`Email send failed: ${error.response?.data?.message || error.message}`);
    // Non-critical — don't throw
  }
};

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const sendVerificationEmail = async (email, name, token) => {
  const verifyUrl = `${CLIENT_URL}/verify-email?token=${token}`;

  await sendEmail({
    to: email,
    subject: 'Verify your Symptom Circle account',
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Welcome to Symptom Circle</h1>
        <p>Hi ${name},</p>
        <p>Please verify your email address to start sharing your health journey.</p>
        <a href="${verifyUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 16px 0;">
          Verify Email
        </a>
        <p>This link expires in 24 hours.</p>
        <p>If you didn't create an account, you can safely ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
        <p style="color: #888; font-size: 12px;">Symptom Circle — Learn from real health journeys, not random searches.</p>
      </div>
    `,
    textContent: `Hi ${name}, verify your email: ${verifyUrl}`,
  });
};

const sendPasswordResetEmail = async (email, name, token) => {
  const resetUrl = `${CLIENT_URL}/reset-password?token=${token}`;

  await sendEmail({
    to: email,
    subject: 'Reset your Symptom Circle password',
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Password Reset</h1>
        <p>Hi ${name},</p>
        <p>We received a request to reset your password.</p>
        <a href="${resetUrl}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 16px 0;">
          Reset Password
        </a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email. Your password will remain unchanged.</p>
      </div>
    `,
    textContent: `Reset your password: ${resetUrl}`,
  });
};

const sendNotificationEmail = async (email, name, title, message) => {
  await sendEmail({
    to: email,
    subject: `Symptom Circle: ${title}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #6366f1;">${title}</h2>
        <p>Hi ${name},</p>
        <p>${message}</p>
        <a href="${CLIENT_URL}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 16px 0;">
          View on Symptom Circle
        </a>
      </div>
    `,
    textContent: `${title}: ${message}`,
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendNotificationEmail };

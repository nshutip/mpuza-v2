const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

// --- Configuration ---
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

// --- Token Generator ---
const generateToken = (payload = {}, expiresIn = '1h') => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
};

// --- Password Hasher ---
const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

// --- Send Account Confirmation Email ---
const sendAccountConfirmationEmail = async (toEmail, token) => {
  const confirmationLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/confirm-account?token=${token}`;

  const transporter = nodemailer.createTransport({
    service: 'gmail', // or another service like SendGrid
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Mpuza Support" <${EMAIL_USER}>`,
    to: toEmail,
    subject: 'Confirm your Mpuza account',
    html: `
      <p>Hello,</p>
      <p>Please confirm your account by clicking the link below:</p>
      <a href="${confirmationLink}">Confirm Account</a>
      <p>This link expires in 24 hours.</p>
    `,
  });
};

const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

const sendResetPasswordEmail = async (toEmail, token) => {
  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: EMAIL_USER, pass: EMAIL_PASS }
  });

  await transporter.sendMail({
    from: `"Mpuza Support" <${EMAIL_USER}>`,
    to: toEmail,
    subject: 'Reset your Mpuza password',
    html: `
      <p>You requested to reset your password.</p>
      <a href="${resetLink}">Reset Password</a>
      <p>This link is valid for 1 hour.</p>
    `,
  });
};


module.exports = {
  generateToken,
  hashPassword,
  sendAccountConfirmationEmail,
  sendResetPasswordEmail
};

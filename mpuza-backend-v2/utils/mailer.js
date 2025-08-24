const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // or use SMTP for production
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `"MPUZA Health" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to}`);
  } catch (err) {
    console.error(`❌ Email failed:`, err);
  }
};

exports.sendEmailConfirmation = async (email, role, userId) => {
  console.log(`📧 Confirmation email to ${email} with link to /${role}/confirm/${userId}`);
  // Real implementation would generate a token and send via email
};


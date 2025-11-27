const nodemailer = require('nodemailer');

// Create transporter for sending emails
// For production, use environment variables for email credentials
const createTransporter = () => {
  // Using Gmail as default (can be configured via environment variables)
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Generate a 6-digit verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send verification email
const sendVerificationEmail = async (email, code) => {
  try {
    // If email credentials are not configured, log the code instead
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log('========================================');
      console.log('EMAIL VERIFICATION CODE (Email not configured):');
      console.log(`Email: ${email}`);
      console.log(`Verification Code: ${code}`);
      console.log('========================================');
      return { success: true, message: 'Code logged to console (email not configured)' };
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Email Verification - Drug Inventory Management System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4b0082;">Email Verification</h2>
          <p>Thank you for registering with the Drug Inventory and Supply Chain Management System.</p>
          <p>Please use the following verification code to verify your email address:</p>
          <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px;">
            <h1 style="color: #4b0082; margin: 0; font-size: 32px; letter-spacing: 5px;">${code}</h1>
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p>If you did not register for this account, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Verification email sent:', info.messageId);
    return { success: true, message: 'Verification email sent successfully' };
  } catch (error) {
    console.error('Error sending verification email:', error);
    // If email fails, log the code so user can still verify
    console.log('========================================');
    console.log('EMAIL VERIFICATION CODE (Email sending failed):');
    console.log(`Email: ${email}`);
    console.log(`Verification Code: ${code}`);
    console.log('========================================');
    return { success: false, error: error.message, code: code };
  }
};

module.exports = {
  generateVerificationCode,
  sendVerificationEmail
};


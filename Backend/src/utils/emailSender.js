const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter only if config is present; otherwise, we'll no-op send
let transporter = null;
try {
  if (process.env.MAIL_HOST && process.env.MAIL_PORT && process.env.MAIL_USER && process.env.MAIL_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      secure: String(process.env.MAIL_PORT) === '465',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  } else {
    console.warn('[mailer] MAIL_* env not fully set. Emails will be skipped.');
  }
} catch (e) {
  console.error('[mailer] failed to initialize transporter:', e);
}

async function sendOtpEmail(toEmail, otp) {
  const mailOptions = {
    from: `"LeSuccess Support" <no-reply@lesuccess.com>`, // hides your email, shows only company name
    to: toEmail,
    subject: '🔐 Your OTP Code - LeSuccess',
    html: `
      <div style="font-family: Arial, sans-serif; background-color: #f5f7fa; padding: 30px;">
        <div style="max-width: 500px; margin: auto; background: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
          
          <!-- Header -->
          <div style="background: linear-gradient(90deg, #d32f2f, #1976d2); padding: 20px; text-align: center;">
            <h2 style="color: #ffffff; margin: 0;">LeSuccess Verification</h2>
          </div>

          <!-- Body -->
          <div style="padding: 25px; text-align: center;">
            <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
              Please use the following One-Time Password (OTP) to continue:
            </p>
            
            <!-- OTP Card -->
            <div style="display: inline-block; padding: 20px 40px; background: #f0f4ff; border: 2px solid #1976d2; border-radius: 10px;">
              <span style="font-size: 28px; font-weight: bold; color: #d32f2f; letter-spacing: 4px;">
                ${otp}
              </span>
            </div>

            <p style="font-size: 14px; color: #555; margin-top: 25px;">
              ⚠️ This OTP is valid for <b>10 minutes</b>. Do not share it with anyone for your security.
            </p>
          </div>

          <!-- Footer -->
          <div style="background: #f5f7fa; padding: 15px; text-align: center; font-size: 12px; color: #777;">
            © ${new Date().getFullYear()} LeSuccess. All Rights Reserved.
          </div>
        </div>
      </div>
    `,
  };

  if (!transporter) {
    console.warn('[mailer] transporter not configured; skipping email send for OTP');
    return;
  }
  try {
    await transporter.sendMail(mailOptions);
  } catch (e) {
    console.error('[mailer] sendMail failed:', e);
    // Do not throw to avoid crashing flows depending on email
  }
}

module.exports = { sendOtpEmail };

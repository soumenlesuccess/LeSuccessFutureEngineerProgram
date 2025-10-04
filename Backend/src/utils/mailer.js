const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config();

async function sendEnrollmentEmail({ to, name, courseName, paymentId }) {
  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const htmlContent = `
  <div style="font-family: Arial, sans-serif; color: #333;">
    <h2 style="color: #2c3e50;">Enrollment Confirmation</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Thank you for enrolling in <strong>${courseName}</strong>!</p>
    <p>Your payment ID is: <code>${paymentId}</code></p>
    <p style="margin-top: 30px;">We are excited to have you on board. Feel free to start learning at your convenience.</p>
    <p>Best regards,<br><strong>LeSuccess Team</strong></p>
  </div>`;

  await transporter.sendMail({
    from: process.env.MAIL_USER,
    to,
    subject: `Enrollment Successful: ${courseName}`,
    html: htmlContent,
    text: `Hello ${name}, You have successfully enrolled in ${courseName}. Your payment id: ${paymentId}. Thank you!`,
  });
}

async function sendCertificateEmail({ to, name, courseName, filePath }) {
  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const htmlContent = `
  <div style="font-family: Arial, sans-serif; color: #333;">
    <h2 style="color: #2c3e50;">Congratulations!</h2>
    <p>Hello <strong>${name}</strong>,</p>
    <p>Congratulations on successfully completing <strong>${courseName}</strong>!</p>
    <p>Your certificate is attached to this email.</p>
    <p style="margin-top: 30px;">We hope you enjoyed the course and wish you all the best for your future endeavors.</p>
    <p>Best regards,<br><strong>LeSuccess Team</strong></p>
  </div>`;

  await transporter.sendMail({
    from: process.env.MAIL_USER,
    to,
    subject: `Your Certificate for ${courseName}`,
    html: htmlContent,
    text: `Hello ${name}, Congratulations on completing ${courseName}! Your certificate is attached.`,
    attachments: [
      { filename: path.basename(filePath), path: filePath },
    ],
  });
}

module.exports = { sendEnrollmentEmail, sendCertificateEmail };

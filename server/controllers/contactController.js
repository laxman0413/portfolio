const nodemailer = require('nodemailer');
const portfolioData = require('../data/data.json');

function isTruthy(value) {
  return ['1', 'true', 'yes', 'on'].includes(String(value || '').toLowerCase());
}

function sanitizeText(value) {
  return String(value || '').trim();
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = process.env.SMTP_SECURE ? isTruthy(process.env.SMTP_SECURE) : port === 465;

  if (!host || !user || !pass) {
    throw new Error('SMTP_HOST, SMTP_USER, and SMTP_PASS must be configured to send mail');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    requireTLS: process.env.SMTP_REQUIRE_TLS ? isTruthy(process.env.SMTP_REQUIRE_TLS) : false,
  });
}

async function sendContactMessage(request, response, next) {
  try {
    const name = sanitizeText(request.body?.name);
    const email = sanitizeText(request.body?.email);
    const subject = sanitizeText(request.body?.subject);
    const message = sanitizeText(request.body?.message);
    const budget = sanitizeText(request.body?.budget) || 'Not given';
    const timeline = sanitizeText(request.body?.timeline) || 'Not given';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      response.status(400).json({
        success: false,
        message: 'Name, email, and message are required.',
      });
      return;
    }

    if (!emailPattern.test(email)) {
      response.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
      return;
    }

    const transporter = buildTransporter();
    const mailTo = process.env.MAIL_TO || portfolioData.personal.email;

    const safe = {
      name: escapeHtml(name),
      email: escapeHtml(email),
      subject: escapeHtml(subject || 'New project inquiry'),
      budget: escapeHtml(budget),
      timeline: escapeHtml(timeline),
      message: escapeHtml(message).replace(/\n/g, '<br />'),
    };

    // Send from the authenticated SMTP account; the client's address goes in replyTo
    // so the mail passes SPF/DMARC and "Reply" still reaches the client.
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: mailTo,
      replyTo: email,
      subject: `[Lead] ${subject || 'New project inquiry'} from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nBudget: ${budget}\nTimeline: ${timeline}\n\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
          <h2 style="margin-bottom: 8px;">New project inquiry</h2>
          <p><strong>Name:</strong> ${safe.name}</p>
          <p><strong>Email:</strong> ${safe.email}</p>
          <p><strong>Budget:</strong> ${safe.budget}</p>
          <p><strong>Timeline:</strong> ${safe.timeline}</p>
          <p><strong>Message:</strong></p>
          <p>${safe.message}</p>
        </div>
      `,
    });

    response.status(200).json({
      success: true,
      message: "Thanks! I'll get back to you within one business day.",
    });
  } catch (error) {
    if (error && typeof error === 'object' && error.code) {
      console.error('Mail send failed:', {
        code: error.code,
        response: error.response,
        command: error.command,
      });
    }
    next(error);
  }
}

module.exports = {
  sendContactMessage,
};
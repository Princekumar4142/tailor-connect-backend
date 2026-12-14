const nodemailer = require('nodemailer');

function normalizeBrandFrom(val) {
  const raw = (val || 'TailorConnect <no-reply@trackmapinnovations.in>').replace(/^"|"$/g, '');
  return raw.replace(/RoomNest/gi, 'TailorConnect');
}

const BRAND_FROM = normalizeBrandFrom(process.env.EMAIL_FROM || process.env.SMTP_FROM);
const APP_URL = process.env.CLIENT_URL || 'https://tailorsconnects.vercel.app';

let smtpTransporter = null;

function getSmtpTransporter() {
  if (smtpTransporter) return smtpTransporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  smtpTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return smtpTransporter;
}

function wrapHtml(title, subtitle, bodyHtml) {
  return `
  <div style="font-family:Poppins,Arial,sans-serif;background:#F8FAFC;padding:28px 16px;color:#141726;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #FECACA;">
      <div style="background:linear-gradient(135deg,#991B1B 0%,#DC2626 100%);padding:22px 26px;color:#FFFFFF;">
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#FDE68A;font-weight:700;">TailorConnect</div>
        <h1 style="margin:6px 0 4px;font-size:20px;font-weight:700;color:#FFFFFF;">${title}</h1>
        <p style="margin:0;font-size:13px;color:#FEE2E2;">${subtitle}</p>
      </div>
      <div style="padding:24px 26px;font-size:14px;line-height:1.6;color:#2E3546;">
        ${bodyHtml}
        <div style="margin-top:22px;padding-top:16px;border-top:1px solid #F1F5F9;font-size:12px;color:#64748B;">
          <a href="${APP_URL}/dashboard" style="display:inline-block;background:#DC2626;color:#FFFFFF;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:600;margin-bottom:10px;">
            Open TailorConnect
          </a>
          <p style="margin:6px 0 0;">TailorConnect &middot; Custom Stitching, 3D Try-On &amp; Master Tailors</p>
        </div>
      </div>
    </div>
  </div>`;
}

async function sendEmail({ to, subject, html, text }) {
  if (!to) return { sent: false, reason: 'No recipient' };

  // 1. Primary: Resend HTTP API
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: BRAND_FROM,
          to: Array.isArray(to) ? to : [to],
          subject,
          html,
          text,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return { sent: true, provider: 'resend', id: data?.id };
      }
      const errTxt = await res.text();
      console.warn('Resend send warning, falling back to SMTP:', errTxt);
    } catch (err) {
      console.warn('Resend request failed, falling back to SMTP:', err.message);
    }
  }

  // 2. Automatic Fallback: Nodemailer SMTP (Gmail)
  const transporter = getSmtpTransporter();
  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: normalizeBrandFrom(process.env.SMTP_FROM || BRAND_FROM),
        to,
        subject,
        html,
        text,
      });
      return { sent: true, provider: 'smtp', id: info.messageId };
    } catch (err) {
      console.warn('SMTP send failed:', err.message);
      return { sent: false, error: err.message };
    }
  }

  return { sent: false, reason: 'No email transport configured' };
}

async function sendRegistrationOtpEmail({ email, name, otp }) {
  const safeName = name ? String(name).trim() : 'There';
  const html = wrapHtml(
    'Verify Your Email Address',
    'Complete your TailorConnect registration',
    `<p>Hi <strong>${safeName}</strong>,</p>
     <p>Use the 6-digit verification code below to verify your email address and activate your TailorConnect account:</p>
     <div style="margin:20px 0;padding:18px;border-radius:10px;background:#FEF2F2;border:1px solid #FECACA;text-align:center;">
       <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#991B1B;margin-bottom:6px;">Email Verification OTP</div>
       <div style="font-size:32px;font-weight:800;letter-spacing:0.28em;color:#991B1B;font-family:monospace;">${otp}</div>
     </div>
     <p style="font-size:13px;color:#475569;">This OTP expires cleanly in <strong>10 minutes</strong>. If you did not request this code, please ignore this email.</p>`
  );
  return sendEmail({
    to: email,
    subject: `${otp} is your TailorConnect verification code`,
    html,
    text: `Your TailorConnect email verification code is ${otp}. Valid for 10 minutes.`,
  });
}

async function sendWelcomeEmail({ name, email, role }) {
  const safeName = name || 'There';
  const html = wrapHtml(
    `Welcome to TailorConnect, ${safeName}`,
    role === 'tailor' ? 'Master Tailor Studio Onboarding' : 'Your Bespoke Wardrobe Starts Here',
    `<p>Hi <strong>${safeName}</strong>,</p>
     <p>Your TailorConnect <strong>${role === 'tailor' ? 'Master Tailor Workshop' : 'Customer'}</strong> account is ready.</p>
     <p>${
       role === 'tailor'
         ? 'You can now receive custom orders, doorstep fitting requests, and showcase your stitched creations cleanly.'
         : 'Preview 16+ bespoke outfits on your own photo in 3D, find verified master tailors near your GPS location, and pay securely online via Razorpay.'
     }</p>`
  );
  return sendEmail({
    to: email,
    subject: 'Welcome to TailorConnect — Account Ready',
    html,
    text: `Welcome to TailorConnect, ${safeName}! Your ${role} account is ready at ${APP_URL}`,
  });
}

async function sendOrderConfirmationEmail({ customerEmail, customerName, tailorEmail, tailorName, order }) {
  const shortId = String(order?._id || '').slice(-6).toUpperCase();
  const payLabel =
    order?.payment?.status === 'paid'
      ? `Paid Online via Razorpay (${order.payment.razorpayPaymentId || 'Verified'})`
      : order?.payment?.method === 'razorpay'
      ? 'Razorpay Payment Pending'
      : 'Cash / Pay After Fitting';

  const html = wrapHtml(
    `Order #${shortId} Confirmed`,
    `${order?.garmentType || 'Custom Tailored Garment'}`,
    `<p>Hi <strong>${customerName || 'Customer'}</strong>,</p>
     <p>Your tailoring commission with <strong>${tailorName || 'Master Tailor'}</strong> has been submitted.</p>
     <table style="width:100%;border-collapse:collapse;background:#FAF8F4;border:1px solid #EBE7F2;border-radius:8px;margin:14px 0;">
       <tr><td style="padding:8px 12px;color:#61636D;">Order ID</td><td style="padding:8px 12px;font-weight:700;">#${shortId}</td></tr>
       <tr><td style="padding:8px 12px;color:#61636D;">Garment</td><td style="padding:8px 12px;font-weight:600;">${order?.garmentType}</td></tr>
       <tr><td style="padding:8px 12px;color:#61636D;">Total Amount</td><td style="padding:8px 12px;font-weight:700;color:#3A1E58;">₹${Number(order?.price || 0).toLocaleString('en-IN')}</td></tr>
       <tr><td style="padding:8px 12px;color:#61636D;">Payment Status</td><td style="padding:8px 12px;font-weight:600;">${payLabel}</td></tr>
     </table>`
  );

  const tasks = [
    sendEmail({
      to: customerEmail,
      subject: `TailorConnect Order #${shortId} Confirmed — ${order?.garmentType}`,
      html,
      text: `Order #${shortId} for ${order?.garmentType} confirmed (₹${order?.price}). Status: ${payLabel}`,
    }),
  ];

  if (tailorEmail) {
    tasks.push(
      sendEmail({
        to: tailorEmail,
        subject: `New Tailoring Commission #${shortId} — ${order?.garmentType}`,
        html: wrapHtml(
          `New Commission Received (#${shortId})`,
          `${order?.garmentType} • ${payLabel}`,
          `<p>Hello <strong>${tailorName || 'Master Tailor'}</strong>,</p>
           <p>Customer <strong>${customerName}</strong> placed a new order worth <strong>₹${Number(order?.price || 0).toLocaleString('en-IN')}</strong>. Log in to your Workshop Portal to review measurements and accept.</p>`
        ),
      })
    );
  }

  return Promise.allSettled(tasks);
}

async function sendOrderStatusEmail({ customerEmail, customerName, order, status, note }) {
  const shortId = String(order?._id || '').slice(-6).toUpperCase();
  const html = wrapHtml(
    `Order #${shortId} Update: ${status}`,
    `${order?.garmentType || 'Custom Garment'}`,
    `<p>Hi <strong>${customerName || 'Customer'}</strong>,</p>
     <p>Your tailoring order <strong>#${shortId}</strong> (${order?.garmentType}) moved to <strong>${status}</strong>.</p>
     ${note ? `<p style="background:#FAF8F4;padding:10px 14px;border-left:3px solid #5B2E8A;border-radius:4px;">${note}</p>` : ''}`
  );
  return sendEmail({
    to: customerEmail,
    subject: `Order #${shortId} is now ${status} — TailorConnect`,
    html,
  });
}

async function sendAppointmentConfirmationEmail({ customerEmail, customerName, tailorName, appointment }) {
  const html = wrapHtml(
    'Doorstep Measurement Visit Scheduled',
    `${appointment?.date} • ${appointment?.timeSlot}`,
    `<p>Hi <strong>${customerName || 'Customer'}</strong>,</p>
     <p>Your home measurement visit with <strong>${tailorName || 'TailorConnect Master Specialist'}</strong> is confirmed.</p>
     <p><strong>Address:</strong> ${appointment?.address?.street}, ${appointment?.address?.city}</p>
     <p>Our technician will carry fabric swatch guides and measuring kit.</p>`
  );
  return sendEmail({
    to: customerEmail,
    subject: `Doorstep Visit Confirmed (${appointment?.date}) — TailorConnect`,
    html,
  });
}

module.exports = {
  sendEmail,
  sendRegistrationOtpEmail,
  sendWelcomeEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusEmail,
  sendAppointmentConfirmationEmail,
};

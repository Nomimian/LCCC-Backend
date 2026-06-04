import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendBookingConfirmation = async (booking) => {
  if (!process.env.EMAIL_USER) {
    console.log('📧 Email not configured — skipping email send');
    return;
  }

  const transporter = createTransporter();

  // Email to customer
  const customerMail = {
    from: process.env.EMAIL_FROM || 'Lahore Cool Care Clinic <no-reply@lahorecoolcare.com>',
    to: booking.phone,
    subject: '✅ Booking Confirmed — Lahore Cool Care Clinic',
    html: `
      <div style="font-family: 'DM Sans', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #050e1a; color: #e0f2fe; padding: 32px; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #38bdf8; font-size: 24px; margin: 0;">❄️ Lahore Cool Care Clinic</h1>
          <p style="color: #64748b; margin: 4px 0 0;">Your booking is confirmed!</p>
        </div>
        <div style="background: rgba(14,165,233,0.05); border: 1px solid rgba(14,165,233,0.15); border-radius: 12px; padding: 24px; margin-bottom: 24px;">
          <h2 style="color: #fff; font-size: 18px; margin: 0 0 16px;">Booking Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="color: #64748b; padding: 6px 0; width: 40%;">Service:</td><td style="color: #fff; font-weight: 600;">${booking.service}</td></tr>
            <tr><td style="color: #64748b; padding: 6px 0;">Name:</td><td style="color: #fff;">${booking.name}</td></tr>
            <tr><td style="color: #64748b; padding: 6px 0;">Date:</td><td style="color: #fff;">${new Date(booking.date).toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td></tr>
            <tr><td style="color: #64748b; padding: 6px 0;">Time:</td><td style="color: #fff;">${booking.time}</td></tr>
            <tr><td style="color: #64748b; padding: 6px 0;">Area:</td><td style="color: #fff;">${booking.area}, Lahore</td></tr>
          </table>
        </div>
        <p style="color: #94a3b8; font-size: 14px;">Our team will call you on <strong style="color: #38bdf8;">${booking.phone}</strong> within 30 minutes to confirm.</p>
        <p style="color: #94a3b8; font-size: 14px;">For urgent assistance: <strong style="color: #38bdf8;">+92 300 1234567</strong></p>
        <div style="text-align: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid rgba(14,165,233,0.1);">
          <p style="color: #334155; font-size: 12px;">© 2025 Lahore Cool Care Clinic · Lahore, Punjab, Pakistan</p>
        </div>
      </div>
    `,
  };

  // Email to admin
  const adminMail = {
    from: process.env.EMAIL_FROM,
    to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
    subject: `🔔 New Booking: ${booking.service} — ${booking.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; padding: 24px; background: #f8fafc;">
        <h2 style="color: #0ea5e9;">New Booking Received</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 6px 0; color: #64748b;">Customer:</td><td style="font-weight: 600;">${booking.name}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Phone:</td><td>${booking.phone}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Service:</td><td style="color: #0ea5e9; font-weight: 600;">${booking.service}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Area:</td><td>${booking.area}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Date:</td><td>${new Date(booking.date).toLocaleDateString()}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Time:</td><td>${booking.time}</td></tr>
          ${booking.message ? `<tr><td style="padding: 6px 0; color: #64748b; vertical-align:top;">Note:</td><td>${booking.message}</td></tr>` : ''}
        </table>
      </div>
    `,
  };

  try {
    await transporter.sendMail(customerMail);
    await transporter.sendMail(adminMail);
    console.log('✅ Booking emails sent');
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
  }
};

export const sendContactNotification = async (contact) => {
  if (!process.env.EMAIL_USER) return;

  const transporter = createTransporter();
  const adminMail = {
    from: process.env.EMAIL_FROM,
    to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
    subject: `📩 New Contact Message from ${contact.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; padding: 24px; background: #f8fafc;">
        <h2 style="color: #0ea5e9;">New Contact Message</h2>
        <p><strong>Name:</strong> ${contact.name}</p>
        <p><strong>Email:</strong> ${contact.email}</p>
        <p><strong>Phone:</strong> ${contact.phone || 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <div style="background: #f1f5f9; padding: 12px; border-radius: 8px;">${contact.message}</div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(adminMail);
  } catch (err) {
    console.error('❌ Contact email failed:', err.message);
  }
};

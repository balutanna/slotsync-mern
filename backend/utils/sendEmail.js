
import nodemailer from 'nodemailer';

export const sendBookingEmail = async ({ to, subject, html }) => {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.trim();

  if (!user || !pass) {
    console.error('Email skipped: EMAIL_USER or EMAIL_PASS missing');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"SlotSync" <${user}>`,
      to,
      subject,
      html,
    });
    console.log('Email sent successfully to:', to);
  } catch (err) {
    console.error('Email notification failed:', err.message);
  }
};

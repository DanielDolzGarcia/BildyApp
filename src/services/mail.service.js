import nodemailer from 'nodemailer';

let cached = null;

const get = () => {
  if (cached) return cached;
  // si no hay credenciales, modo "fake" que solo printa por consola
  if (!process.env.SMTP_HOST) {
    cached = {
      sendMail: async (m) => {
        console.log('[mail-fake]', m.to, m.subject);
        return { fake: true };
      },
    };
    return cached;
  }
  cached = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return cached;
};

export const sendMail = ({ to, subject, text, html }) =>
  get().sendMail({
    from: process.env.SMTP_FROM || 'no-reply@bildyapp.local',
    to,
    subject,
    text,
    html,
  });

export const sendVerifyCode = (to, code) =>
  sendMail({
    to,
    subject: 'Tu codigo de verificacion',
    text: `Tu codigo es ${code}`,
    html: `<p>Tu codigo es <b>${code}</b></p>`,
  });

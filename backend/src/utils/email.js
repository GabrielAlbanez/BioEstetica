const nodemailer = require('nodemailer');

async function createTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return nodemailer.createTransport({ jsonTransport: true });
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendResetPasswordEmail({ email, name, token }) {
  const transporter = await createTransporter();
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:19006'}/reset-password?token=${token}`;
  const html = `
    <p>Olá ${name},</p>
    <p>Recebemos uma solicitação para redefinir sua senha. Clique no link abaixo:</p>
    <p><a href="${resetUrl}">Redefinir senha</a></p>
    <p>Se você não solicitou, ignore esta mensagem.</p>
  `;

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Recuperação de senha - Bioestética',
    html,
  });

  if (process.env.NODE_ENV !== 'production') {
    console.log('Email de recuperação gerado:', info);
  }
}

module.exports = { sendResetPasswordEmail };

const sgMail = require('@sendgrid/mail')
require('dotenv').config()

sgMail.setApiKey(process.env.SENDGRID_API_KEY)

async function enviarCorreoRecuperacion(email, nombre, token) {
  // En desarrollo mostramos el token en consola
  // En producción se envía por correo real
  if (process.env.NODE_ENV === 'development') {
    console.log('─────────────────────────────────')
    console.log(`📧 CÓDIGO DE RECUPERACIÓN`)
    console.log(`Para: ${email}`)
    console.log(`Código: ${token}`)
    console.log('─────────────────────────────────')
    return
  }

  // En producción enviar correo real con SendGrid
  const msg = {
    to: email,
    from: process.env.EMAIL_FROM,
    subject: 'Recupera tu contraseña — ProntoWork',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #16a34a;">ProntoWork</h2>
        <p>Hola <strong>${nombre}</strong>,</p>
        <p>Recibimos una solicitud para restablecer tu contraseña.</p>
        <p>Tu código de recuperación es:</p>
        <div style="background: #f3f4f6; padding: 20px; text-align: center;
                    border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px;
                       color: #16a34a;">${token}</span>
        </div>
        <p>Este código expira en <strong>30 minutos</strong>.</p>
        <p>Si no solicitaste esto, ignora este correo.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #9ca3af; font-size: 12px;">
          ProntoWork — Conectamos trabajo con oportunidad
        </p>
      </div>
    `
  }

  await sgMail.send(msg)
}

module.exports = { enviarCorreoRecuperacion }
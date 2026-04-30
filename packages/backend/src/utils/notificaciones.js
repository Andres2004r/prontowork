const pool = require('../config/database')

// Crear una notificación y emitirla en tiempo real si el usuario está conectado
async function crearNotificacion(io, datos) {
  const { usuarioId, tipo, titulo, mensaje, url } = datos

  // Guardar en base de datos
  const resultado = await pool.query(
    `INSERT INTO notificaciones (usuario_id, tipo, titulo, mensaje, url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, tipo, titulo, mensaje, url, created_at`,
    [usuarioId, tipo, titulo, mensaje, url || null]
  )

  const notificacion = resultado.rows[0]

  // Emitir en tiempo real si el usuario está conectado
  if (io) {
    io.to(`user_${usuarioId}`).emit('nueva_notificacion', notificacion)
  }

  return notificacion
}

module.exports = { crearNotificacion }
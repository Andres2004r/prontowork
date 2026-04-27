const pool = require('../config/database')

// Registra acciones críticas del sistema para cumplir la Ley 1581
// Cada acción importante queda guardada con fecha, IP y usuario
async function registrarLog(datos) {
  const { usuarioId, accion, entidad, entidadId, ip, userAgent, metadata } = datos

  try {
    await pool.query(
      `INSERT INTO logs_auditoria
        (usuario_id, accion, entidad, entidad_id, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        usuarioId || null,
        accion,
        entidad || null,
        entidadId || null,
        ip || null,
        userAgent || null,
        metadata ? JSON.stringify(metadata) : null
      ]
    )
  } catch (error) {
    // No interrumpimos el flujo si falla el log
    console.error('Error registrando log de auditoría:', error.message)
  }
}

module.exports = { registrarLog }
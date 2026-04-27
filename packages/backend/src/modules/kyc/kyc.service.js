const pool = require('../../config/database')
const { registrarLog } = require('../../utils/auditoria')

// En desarrollo simulamos la verificación
// En producción se integraría con un servicio real de KYC
async function solicitarVerificacion(usuarioId, datos) {
  const { cedula_numero, cedula_foto_url, selfie_url } = datos

  if (!cedula_numero || !cedula_foto_url) {
    throw new Error('El número y foto de cédula son obligatorios')
  }

  // Guardar los datos de verificación
  await pool.query(
    `UPDATE perfiles_trabajador
     SET
       cedula_numero  = $1,
       cedula_foto_url = $2,
       selfie_url     = $3
     WHERE usuario_id = $4`,
    [cedula_numero, cedula_foto_url, selfie_url || null, usuarioId]
  )

  // Cambiar estado a pendiente de verificación
  await pool.query(
    `UPDATE usuarios
     SET verificado = 'pendiente'
     WHERE id = $1`,
    [usuarioId]
  )

  await registrarLog({
    usuarioId,
    accion: 'kyc_solicitado',
    entidad: 'usuarios',
    entidadId: usuarioId
  })

  return { mensaje: 'Solicitud de verificación enviada. Revisaremos tus documentos en 24 horas.' }
}

async function obtenerEstadoVerificacion(usuarioId) {
  const resultado = await pool.query(
    `SELECT u.verificado, pt.cedula_numero,
            pt.cedula_foto_url IS NOT NULL AS tiene_cedula_foto,
            pt.selfie_url IS NOT NULL AS tiene_selfie
     FROM usuarios u
     LEFT JOIN perfiles_trabajador pt ON pt.usuario_id = u.id
     WHERE u.id = $1`,
    [usuarioId]
  )

  if (resultado.rows.length === 0) {
    throw new Error('Usuario no encontrado')
  }

  return resultado.rows[0]
}

// Esta función sería usada por el panel de administración
async function actualizarVerificacion(usuarioId, decision, adminId) {
  if (!['verificado', 'rechazado'].includes(decision)) {
    throw new Error('Decisión inválida')
  }

  await pool.query(
    `UPDATE usuarios SET verificado = $1 WHERE id = $2`,
    [decision, usuarioId]
  )

  await registrarLog({
    usuarioId: adminId,
    accion: `kyc_${decision}`,
    entidad: 'usuarios',
    entidadId: usuarioId
  })

  return { mensaje: `Usuario ${decision} correctamente` }
}

module.exports = {
  solicitarVerificacion,
  obtenerEstadoVerificacion,
  actualizarVerificacion
}
const pool = require('../../config/database')

// ─────────────────────────────────────────
// CONFIRMAR FINALIZACIÓN
// Ambas partes deben confirmar para cerrar
// ─────────────────────────────────────────

async function confirmarFinalizacion(contratacionId, usuarioId, tipo) {
  // Obtener la contratación con datos de la postulación
  const resultado = await pool.query(
    `SELECT
      c.id, c.estado,
      c.trabajador_confirmo, c.empleador_confirmo,
      c.pago_monto_final, c.pago_estado,
      p.trabajador_id, o.empleador_id
     FROM contrataciones c
     JOIN postulaciones p ON p.id = c.postulacion_id
     JOIN ofertas_trabajo o ON o.id = p.oferta_id
     WHERE c.id = $1`,
    [contratacionId]
  )

  if (resultado.rows.length === 0) {
    throw new Error('Contratación no encontrada')
  }

  const contratacion = resultado.rows[0]

  // Verificar que el usuario pertenece a esta contratación
  if (contratacion.trabajador_id !== usuarioId &&
      contratacion.empleador_id !== usuarioId) {
    throw new Error('No tienes permiso para confirmar esta contratación')
  }

  if (contratacion.estado === 'completada') {
    throw new Error('Esta contratación ya fue completada')
  }

  // Marcar la confirmación según el tipo de usuario
  let campoConfirmacion = tipo === 'trabajador'
    ? 'trabajador_confirmo'
    : 'empleador_confirmo'

  await pool.query(
    `UPDATE contrataciones
     SET ${campoConfirmacion} = true
     WHERE id = $1`,
    [contratacionId]
  )

  // Verificar si ambas partes ya confirmaron
  const actualizada = await pool.query(
    `SELECT trabajador_confirmo, empleador_confirmo
     FROM contrataciones WHERE id = $1`,
    [contratacionId]
  )

  const { trabajador_confirmo, empleador_confirmo } = actualizada.rows[0]

  // Si ambos confirmaron, cambiar estado a completada
  if (trabajador_confirmo && empleador_confirmo) {
    await pool.query(
      `UPDATE contrataciones
       SET estado = 'completada', fecha_fin_real = NOW()
       WHERE id = $1`,
      [contratacionId]
    )

    // Actualizar estado de la oferta a completada
    await pool.query(
      `UPDATE ofertas_trabajo o
       SET estado = 'completada'
       FROM postulaciones p
       WHERE p.id = (
         SELECT postulacion_id FROM contrataciones WHERE id = $1
       )
       AND o.id = p.oferta_id`,
      [contratacionId]
    )

    return {
      completada: true,
      mensaje: '¡Trabajo completado! Ya puedes calificar al otro usuario.'
    }
  }

  return {
    completada: false,
    mensaje: tipo === 'trabajador'
      ? 'Confirmaste la finalización. Esperando confirmación del empleador.'
      : 'Confirmaste la finalización. Esperando confirmación del trabajador.'
  }
}

// ─────────────────────────────────────────
// REGISTRAR PAGO
// ─────────────────────────────────────────

async function registrarPago(contratacionId, empleadorId, datosPago) {
  const { monto, plataforma, referencia } = datosPago

  const contratacion = await pool.query(
    `SELECT c.id, c.estado, o.empleador_id
     FROM contrataciones c
     JOIN postulaciones p ON p.id = c.postulacion_id
     JOIN ofertas_trabajo o ON o.id = p.oferta_id
     WHERE c.id = $1`,
    [contratacionId]
  )

  if (contratacion.rows.length === 0) {
    throw new Error('Contratación no encontrada')
  }

  if (contratacion.rows[0].empleador_id !== empleadorId) {
    throw new Error('No tienes permiso para registrar este pago')
  }

  if (contratacion.rows[0].estado !== 'completada') {
    throw new Error('El trabajo debe estar completado antes de registrar el pago')
  }

  await pool.query(
    `UPDATE contrataciones
     SET
       pago_monto_final = $1,
       pago_plataforma = $2,
       pago_referencia = $3,
       pago_estado = 'completado'
     WHERE id = $4`,
    [monto, plataforma, referencia, contratacionId]
  )

  return { mensaje: 'Pago registrado correctamente' }
}

// ─────────────────────────────────────────
// OBTENER MIS CONTRATACIONES
// ─────────────────────────────────────────

async function misContrataciones(usuarioId, tipo) {
  let consulta

  if (tipo === 'trabajador') {
    consulta = `
      SELECT
        c.id, c.estado, c.created_at,
        c.trabajador_confirmo, c.empleador_confirmo,
        c.pago_monto_final, c.pago_estado, c.pago_plataforma,
        o.titulo AS oferta_titulo,
        o.pago_monto, o.pago_tipo,
        o.empleador_id,
        u.nombre AS empleador_nombre,
        -- Verificar si ya calificó
        EXISTS(
          SELECT 1 FROM calificaciones
          WHERE contratacion_id = c.id
          AND evaluador_id = $1
        ) AS ya_califico
      FROM contrataciones c
      JOIN postulaciones p ON p.id = c.postulacion_id
      JOIN ofertas_trabajo o ON o.id = p.oferta_id
      JOIN usuarios u ON u.id = o.empleador_id
      WHERE p.trabajador_id = $1
      ORDER BY c.created_at DESC
    `
  } else {
    consulta = `
      SELECT
        c.id, c.estado, c.created_at,
        c.trabajador_confirmo, c.empleador_confirmo,
        c.pago_monto_final, c.pago_estado, c.pago_plataforma,
        o.titulo AS oferta_titulo,
        o.pago_monto, o.pago_tipo,
        u.nombre AS trabajador_nombre,
        p.trabajador_id,
        EXISTS(
          SELECT 1 FROM calificaciones
          WHERE contratacion_id = c.id
          AND evaluador_id = $1
        ) AS ya_califico
      FROM contrataciones c
      JOIN postulaciones p ON p.id = c.postulacion_id
      JOIN ofertas_trabajo o ON o.id = p.oferta_id
      JOIN usuarios u ON u.id = p.trabajador_id
      WHERE o.empleador_id = $1
      ORDER BY c.created_at DESC
    `
  }

  const resultado = await pool.query(consulta, [usuarioId])
  return resultado.rows
}

module.exports = {
  confirmarFinalizacion,
  registrarPago,
  misContrataciones
}
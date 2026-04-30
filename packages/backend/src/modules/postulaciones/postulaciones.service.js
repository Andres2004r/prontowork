const pool = require('../../config/database')


let _io = null
const setIO = (io) => { _io = io }
const { crearNotificacion } = require('../../utils/notificaciones')
// ─────────────────────────────────────────
// CREAR POSTULACIÓN
// ─────────────────────────────────────────

async function crearPostulacion(trabajadorId, ofertaId, mensaje) {
  // Verificar que la oferta existe y está publicada
  const oferta = await pool.query(
    'SELECT id, empleador_id, estado FROM ofertas_trabajo WHERE id = $1',
    [ofertaId]
  )

  if (oferta.rows.length === 0) {
    throw new Error('Oferta no encontrada')
  }

  if (oferta.rows[0].estado !== 'publicada') {
    throw new Error('Esta oferta ya no está disponible')
  }

  // Verificar que el trabajador no se haya postulado antes
  const postulacionExistente = await pool.query(
    'SELECT id FROM postulaciones WHERE oferta_id = $1 AND trabajador_id = $2',
    [ofertaId, trabajadorId]
  )

  if (postulacionExistente.rows.length > 0) {
    throw new Error('Ya te postulaste a esta oferta')
  }

  // Verificar que el trabajador no sea el mismo empleador
  if (oferta.rows[0].empleador_id === trabajadorId) {
    throw new Error('No puedes postularte a tu propia oferta')
  }

  const resultado = await pool.query(
    `INSERT INTO postulaciones (oferta_id, trabajador_id, mensaje)
     VALUES ($1, $2, $3)
     RETURNING id, oferta_id, trabajador_id, estado, created_at`,
    [ofertaId, trabajadorId, mensaje || null]
  )

  return resultado.rows[0]
}

// ─────────────────────────────────────────
// MIS POSTULACIONES (trabajador)
// ─────────────────────────────────────────

async function misPostulaciones(trabajadorId) {
  const resultado = await pool.query(
    `SELECT
    p.id, p.estado, p.mensaje, p.created_at,
    o.titulo AS oferta_titulo,
    o.pago_monto, o.pago_tipo, o.ciudad,
    o.categoria,
    o.empleador_id,
    u.nombre AS empleador_nombre,
      -- Verificar si ya existe contratación para habilitar chat
      c.id AS contratacion_id
    FROM postulaciones p
    JOIN ofertas_trabajo o ON o.id = p.oferta_id
    JOIN usuarios u ON u.id = o.empleador_id
    LEFT JOIN contrataciones c ON c.postulacion_id = p.id
    WHERE p.trabajador_id = $1
    ORDER BY p.created_at DESC`,
    [trabajadorId]
  )

  return resultado.rows
}

// ─────────────────────────────────────────
// CANDIDATOS DE UNA OFERTA (empleador)
// ─────────────────────────────────────────

async function candidatosOferta(ofertaId, empleadorId) {
  // Verificar que la oferta pertenece al empleador
  const oferta = await pool.query(
    'SELECT id FROM ofertas_trabajo WHERE id = $1 AND empleador_id = $2',
    [ofertaId, empleadorId]
  )

  if (oferta.rows.length === 0) {
    throw new Error('Oferta no encontrada o no tienes permiso')
  }

  const resultado = await pool.query(
    `SELECT
      p.id, p.estado, p.mensaje, p.created_at,
      p.trabajador_id,
      u.nombre AS trabajador_nombre,
      u.telefono AS trabajador_telefono,
      pt.foto_url, pt.habilidades,
      pt.experiencia_anios, pt.calificacion_prom,
      pt.total_trabajos,
      c.id AS contratacion_id
    FROM postulaciones p
    JOIN usuarios u ON u.id = p.trabajador_id
    LEFT JOIN perfiles_trabajador pt ON pt.usuario_id = p.trabajador_id
    LEFT JOIN contrataciones c ON c.postulacion_id = p.id
    WHERE p.oferta_id = $1
    ORDER BY p.created_at ASC`,
    [ofertaId]
  )

  return resultado.rows
}

// ─────────────────────────────────────────
// ACEPTAR O RECHAZAR POSTULACIÓN (empleador)
// ─────────────────────────────────────────

async function responderPostulacion(postulacionId, empleadorId, decision) {
  if (!['aceptada', 'rechazada'].includes(decision)) {
    throw new Error('La decisión debe ser aceptada o rechazada')
  }

  // Verificar que la postulación pertenece a una oferta del empleador
  const postulacion = await pool.query(
    `SELECT p.id, p.estado, o.empleador_id
     FROM postulaciones p
     JOIN ofertas_trabajo o ON o.id = p.oferta_id
     WHERE p.id = $1`,
    [postulacionId]
  )

  if (postulacion.rows.length === 0) {
    throw new Error('Postulación no encontrada')
  }

  if (postulacion.rows[0].empleador_id !== empleadorId) {
    throw new Error('No tienes permiso para responder esta postulación')
  }

  if (postulacion.rows[0].estado !== 'enviada') {
    throw new Error('Esta postulación ya fue respondida')
  }

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Actualizar estado de la postulación
    await client.query(
      'UPDATE postulaciones SET estado = $1 WHERE id = $2',
      [decision, postulacionId]
    )

    // Si fue aceptada, crear la contratación automáticamente
    // y habilitar el chat entre las dos partes
    if (decision === 'aceptada') {
      await client.query(
        'INSERT INTO contrataciones (postulacion_id) VALUES ($1)',
        [postulacionId]
      )
    }

    await client.query('COMMIT')
            // Notificar al trabajador
            if (decision === 'aceptada') {
              // Obtener datos del trabajador y la oferta
              const datosPostulacion = await client.query(
                `SELECT
                  p.trabajador_id,
                  o.titulo AS oferta_titulo,
                  u.nombre AS empleador_nombre
                FROM postulaciones p
                JOIN ofertas_trabajo o ON o.id = p.oferta_id
                JOIN usuarios u ON u.id = o.empleador_id
                WHERE p.id = $1`,
                [postulacionId]
              )

              if (datosPostulacion.rows.length > 0) {
                const dp = datosPostulacion.rows[0]
                await crearNotificacion(_io, {
                  usuarioId: dp.trabajador_id,
                  tipo: 'aceptado',
                  titulo: '¡Tu postulación fue aceptada!',
                  mensaje: `${dp.empleador_nombre} aceptó tu postulación para "${dp.oferta_titulo}"`,
                  url: '/trabajador/mis-postulaciones'
                })
              }
            }

            await client.query('COMMIT')
    return { postulacionId, decision }

  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

module.exports = {
  crearPostulacion,
  misPostulaciones,
  candidatosOferta,
  responderPostulacion,
  setIO
}
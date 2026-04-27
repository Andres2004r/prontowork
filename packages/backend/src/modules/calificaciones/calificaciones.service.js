const pool = require('../../config/database')

async function calificar(contratacionId, evaluadorId, evaluadoId, puntuacion, comentario) {
  // Verificar que la contratación existe y está completada
  const contratacion = await pool.query(
    `SELECT c.id, c.estado, p.trabajador_id, o.empleador_id
     FROM contrataciones c
     JOIN postulaciones p ON p.id = c.postulacion_id
     JOIN ofertas_trabajo o ON o.id = p.oferta_id
     WHERE c.id = $1`,
    [contratacionId]
  )

  if (contratacion.rows.length === 0) {
    throw new Error('Contratación no encontrada')
  }

  const c = contratacion.rows[0]

  if (c.estado !== 'completada') {
    throw new Error('Solo puedes calificar trabajos completados')
  }

  // Verificar que el evaluador pertenece a esta contratación
  if (c.trabajador_id !== evaluadorId && c.empleador_id !== evaluadorId) {
    throw new Error('No tienes permiso para calificar esta contratación')
  }

  // Verificar que no haya calificado antes
  const existente = await pool.query(
    `SELECT id FROM calificaciones
     WHERE contratacion_id = $1 AND evaluador_id = $2`,
    [contratacionId, evaluadorId]
  )

  if (existente.rows.length > 0) {
    throw new Error('Ya calificaste esta contratación')
  }

  // Validar puntuación
  if (puntuacion < 1 || puntuacion > 5) {
    throw new Error('La puntuación debe ser entre 1 y 5')
  }

  const resultado = await pool.query(
    `INSERT INTO calificaciones
      (contratacion_id, evaluador_id, evaluado_id, puntuacion, comentario)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, puntuacion, comentario, created_at`,
    [contratacionId, evaluadorId, evaluadoId, puntuacion, comentario || null]
  )

  return resultado.rows[0]
}

async function calificacionesUsuario(usuarioId) {
  const resultado = await pool.query(
    `SELECT
      cal.puntuacion, cal.comentario, cal.created_at,
      u.nombre AS evaluador_nombre,
      u.tipo AS evaluador_tipo,
      o.titulo AS oferta_titulo
     FROM calificaciones cal
     JOIN usuarios u ON u.id = cal.evaluador_id
     JOIN contrataciones c ON c.id = cal.contratacion_id
     JOIN postulaciones p ON p.id = c.postulacion_id
     JOIN ofertas_trabajo o ON o.id = p.oferta_id
     WHERE cal.evaluado_id = $1
     ORDER BY cal.created_at DESC`,
    [usuarioId]
  )

  return resultado.rows
}

module.exports = { calificar, calificacionesUsuario }
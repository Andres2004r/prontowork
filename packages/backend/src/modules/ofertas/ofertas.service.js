const pool = require('../../config/database')

// ─────────────────────────────────────────
// CREAR OFERTA
// ─────────────────────────────────────────

async function crearOferta(empleadorId, datos) {
  const {
    titulo, descripcion, categoria,
    pago_monto, pago_tipo,
    latitud, longitud, direccion, ciudad,
    duracion_horas, personas_requeridas
  } = datos

  const resultado = await pool.query(
    `INSERT INTO ofertas_trabajo (
      empleador_id, titulo, descripcion, categoria,
      pago_monto, pago_tipo,
      latitud, longitud, direccion, ciudad,
      duracion_horas, personas_requeridas,
      estado
    ) VALUES (
      $1, $2, $3, $4,
      $5, $6,
      $7, $8, $9, $10,
      $11, $12,
      'publicada'
    )
    RETURNING id, titulo, categoria, estado, pago_monto,
              pago_tipo, ciudad, created_at`,
    [
      empleadorId, titulo, descripcion, categoria,
      pago_monto, pago_tipo,
      latitud, longitud, direccion, ciudad,
      duracion_horas, personas_requeridas || 1
    ]
  )

  return resultado.rows[0]
}

// ─────────────────────────────────────────
// BUSCAR OFERTAS POR UBICACIÓN
// ─────────────────────────────────────────

async function buscarOfertas({ latitud, longitud, radio = 5000, categoria }) {
  // Convertir radio de metros a grados aproximados (1 grado ≈ 111km)
  const radioGrados = radio / 111000

  const params = [
    latitud - radioGrados,
    latitud + radioGrados,
    longitud - radioGrados,
    longitud + radioGrados,
    latitud,
    longitud,
  ]

  let filtroCategoria = ''
  if (categoria && categoria !== 'todas') {
    filtroCategoria = `AND o.categoria = $7`
    params.push(categoria)
  }

  const consulta = `
    SELECT
      o.id,
      o.titulo,
      o.descripcion,
      o.categoria,
      o.pago_monto,
      o.pago_tipo,
      o.direccion,
      o.ciudad,
      o.duracion_horas,
      o.personas_requeridas,
      o.estado,
      o.latitud,
      o.longitud,
      u.nombre AS empleador_nombre,
      u.id AS empleador_id,
      pe.calificacion_prom AS empleador_calificacion,
      ROUND(
        CAST(
          6371 * acos(
            cos(radians($5)) * cos(radians(o.latitud)) *
            cos(radians(o.longitud) - radians($6)) +
            sin(radians($5)) * sin(radians(o.latitud))
          ) AS NUMERIC
        ), 1
      ) AS distancia_km,
      COUNT(p.id) AS total_postulaciones
    FROM ofertas_trabajo o
    JOIN usuarios u ON u.id = o.empleador_id
    LEFT JOIN perfiles_empleador pe ON pe.usuario_id = o.empleador_id
    LEFT JOIN postulaciones p ON p.oferta_id = o.id
    WHERE
      o.estado = 'publicada'
      AND o.latitud IS NOT NULL
      AND o.longitud IS NOT NULL
      AND o.latitud BETWEEN $1 AND $2
      AND o.longitud BETWEEN $3 AND $4
      ${filtroCategoria}
    GROUP BY o.id, u.nombre, u.id, pe.calificacion_prom
    ORDER BY distancia_km ASC
    LIMIT 50
  `

  const resultado = await pool.query(consulta, params)
  return resultado.rows
}

// ─────────────────────────────────────────
// OBTENER MIS OFERTAS (empleador)
// ─────────────────────────────────────────

async function misOfertas(empleadorId) {
  const resultado = await pool.query(
    `SELECT
      o.id, o.titulo, o.categoria, o.estado,
      o.pago_monto, o.pago_tipo, o.ciudad,
      o.personas_requeridas, o.created_at,
      -- Contar cuántos se han postulado
      COUNT(p.id) AS total_postulaciones
    FROM ofertas_trabajo o
    LEFT JOIN postulaciones p ON p.oferta_id = o.id
    WHERE o.empleador_id = $1
    GROUP BY o.id
    ORDER BY o.created_at DESC`,
    [empleadorId]
  )

  return resultado.rows
}

// ─────────────────────────────────────────
// OBTENER DETALLE DE UNA OFERTA
// ─────────────────────────────────────────

async function detalleOferta(ofertaId) {
  const resultado = await pool.query(
    `SELECT
      o.*,
      u.nombre AS empleador_nombre,
      pe.calificacion_prom AS empleador_calificacion,
      pe.foto_url AS empleador_foto,
      ST_Y(o.ubicacion::GEOMETRY) AS latitud,
      ST_X(o.ubicacion::GEOMETRY) AS longitud
    FROM ofertas_trabajo o
    JOIN usuarios u ON u.id = o.empleador_id
    LEFT JOIN perfiles_empleador pe ON pe.usuario_id = o.empleador_id
    WHERE o.id = $1`,
    [ofertaId]
  )

  if (resultado.rows.length === 0) {
    throw new Error('Oferta no encontrada')
  }

  return resultado.rows[0]
}

// ─────────────────────────────────────────
// CAMBIAR ESTADO DE UNA OFERTA
// ─────────────────────────────────────────

async function cambiarEstado(ofertaId, empleadorId, nuevoEstado) {
  const estadosValidos = ['borrador', 'publicada', 'cancelada']

  if (!estadosValidos.includes(nuevoEstado)) {
    throw new Error('Estado no válido')
  }

  const resultado = await pool.query(
    `UPDATE ofertas_trabajo
     SET estado = $1
     WHERE id = $2 AND empleador_id = $3
     RETURNING id, titulo, estado`,
    [nuevoEstado, ofertaId, empleadorId]
  )

  if (resultado.rows.length === 0) {
    throw new Error('Oferta no encontrada o no tienes permiso')
  }

  return resultado.rows[0]
}

// ─────────────────────────────────────────
// EDITAR OFERTA
// ─────────────────────────────────────────

async function editarOferta(ofertaId, empleadorId, datos) {
  const oferta = await pool.query(
    'SELECT id, estado FROM ofertas_trabajo WHERE id = $1 AND empleador_id = $2',
    [ofertaId, empleadorId]
  )

  if (oferta.rows.length === 0) {
    throw new Error('Oferta no encontrada o no tienes permiso')
  }

  if (oferta.rows[0].estado === 'completada') {
    throw new Error('No puedes editar una oferta completada')
  }

  const {
    titulo, descripcion, categoria,
    pago_monto, pago_tipo,
    latitud, longitud, direccion, ciudad,
    duracion_horas, personas_requeridas
  } = datos

  const tieneUbicacion = latitud != null && longitud != null

  let consulta
  let params

  if (tieneUbicacion) {
    consulta = `
      UPDATE ofertas_trabajo SET
        titulo              = COALESCE($1, titulo),
        descripcion         = COALESCE($2, descripcion),
        categoria           = COALESCE($3::categoria_trabajo, categoria),
        pago_monto          = COALESCE($4, pago_monto),
        pago_tipo           = COALESCE($5, pago_tipo),
        latitud             = $6::decimal,
        longitud            = $7::decimal,
        direccion           = COALESCE($8, direccion),
        ciudad              = COALESCE($9, ciudad),
        duracion_horas      = COALESCE($10::smallint, duracion_horas),
        personas_requeridas = COALESCE($11::smallint, personas_requeridas)
      WHERE id = $12 AND empleador_id = $13
      RETURNING id, titulo, estado, categoria, ciudad
    `
    params = [
      titulo, descripcion, categoria,
      pago_monto, pago_tipo,
      latitud, longitud,
      direccion, ciudad,
      duracion_horas, personas_requeridas,
      ofertaId, empleadorId
    ]
  } else {
    consulta = `
      UPDATE ofertas_trabajo SET
        titulo              = COALESCE($1, titulo),
        descripcion         = COALESCE($2, descripcion),
        categoria           = COALESCE($3::categoria_trabajo, categoria),
        pago_monto          = COALESCE($4, pago_monto),
        pago_tipo           = COALESCE($5, pago_tipo),
        direccion           = COALESCE($6, direccion),
        ciudad              = COALESCE($7, ciudad),
        duracion_horas      = COALESCE($8::smallint, duracion_horas),
        personas_requeridas = COALESCE($9::smallint, personas_requeridas)
      WHERE id = $10 AND empleador_id = $11
      RETURNING id, titulo, estado, categoria, ciudad
    `
    params = [
      titulo, descripcion, categoria,
      pago_monto, pago_tipo,
      direccion, ciudad,
      duracion_horas, personas_requeridas,
      ofertaId, empleadorId
    ]
  }

  const resultado = await pool.query(consulta, params)
  return resultado.rows[0]
}

// ─────────────────────────────────────────
// ELIMINAR OFERTA
// ─────────────────────────────────────────

async function eliminarOferta(ofertaId, empleadorId) {
  // Verificar que la oferta pertenece al empleador
  const oferta = await pool.query(
    'SELECT id, estado FROM ofertas_trabajo WHERE id = $1 AND empleador_id = $2',
    [ofertaId, empleadorId]
  )

  if (oferta.rows.length === 0) {
    throw new Error('Oferta no encontrada o no tienes permiso')
  }

  // No se puede eliminar si tiene contrataciones activas
  const contrataciones = await pool.query(
    `SELECT c.id FROM contrataciones c
     JOIN postulaciones p ON p.id = c.postulacion_id
     WHERE p.oferta_id = $1 AND c.estado = 'activa'`,
    [ofertaId]
  )

  if (contrataciones.rows.length > 0) {
    throw new Error('No puedes eliminar una oferta con contrataciones activas')
  }

  await pool.query(
    'DELETE FROM ofertas_trabajo WHERE id = $1 AND empleador_id = $2',
    [ofertaId, empleadorId]
  )

  return { mensaje: 'Oferta eliminada correctamente' }
}

// ─────────────────────────────────────────
// DUPLICAR OFERTA
// ─────────────────────────────────────────

async function duplicarOferta(ofertaId, empleadorId) {
  const oferta = await pool.query(
    `SELECT titulo, descripcion, categoria, pago_monto, pago_tipo,
            latitud, longitud, direccion, ciudad, duracion_horas, personas_requeridas
     FROM ofertas_trabajo
     WHERE id = $1 AND empleador_id = $2`,
    [ofertaId, empleadorId]
  )

  if (oferta.rows.length === 0) {
    throw new Error('Oferta no encontrada o no tienes permiso')
  }

  const resultado = await pool.query(
    `INSERT INTO ofertas_trabajo (
      empleador_id, titulo, descripcion, categoria,
      pago_monto, pago_tipo, latitud, longitud, direccion, ciudad,
      duracion_horas, personas_requeridas, estado
    )
    SELECT
      $1,
      CONCAT(titulo, ' (copia)'),
      descripcion, categoria,
      pago_monto, pago_tipo, latitud, longitud, direccion, ciudad,
      duracion_horas, personas_requeridas,
      'borrador'
    FROM ofertas_trabajo
    WHERE id = $2 AND empleador_id = $1
    RETURNING id, titulo, estado`,
    [empleadorId, ofertaId]
  )

  return resultado.rows[0]
}

module.exports = {
  crearOferta,
  buscarOfertas,
  misOfertas,
  detalleOferta,
  cambiarEstado,
  editarOferta,
  eliminarOferta,
  duplicarOferta
}
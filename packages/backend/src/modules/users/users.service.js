const pool = require('../../config/database')

async function obtenerPerfil(usuarioId, tipo) {
  let consulta

  if (tipo === 'trabajador') {
    consulta = `
      SELECT
        u.id, u.nombre, u.email, u.telefono, u.tipo, u.verificado,
        p.foto_url, p.habilidades, p.descripcion,
        p.experiencia_anios, p.disponible, p.ciudad,
        p.calificacion_prom, p.total_trabajos
      FROM usuarios u
      JOIN perfiles_trabajador p ON p.usuario_id = u.id
      WHERE u.id = $1
    `
  } else {
    consulta = `
      SELECT
        u.id, u.nombre, u.email, u.telefono, u.tipo, u.verificado,
        p.foto_url, p.empresa_nombre, p.nit, p.sector,
        p.descripcion, p.sitio_web, p.ciudad,
        p.calificacion_prom, p.total_contrataciones
      FROM usuarios u
      JOIN perfiles_empleador p ON p.usuario_id = u.id
      WHERE u.id = $1
    `
  }

  const resultado = await pool.query(consulta, [usuarioId])

  if (resultado.rows.length === 0) {
    throw new Error('Usuario no encontrado')
  }

  return resultado.rows[0]
}

async function actualizarPerfil(usuarioId, tipo, datos) {
  // Actualizar nombre en tabla usuarios si viene en los datos
  if (datos.nombre) {
    await pool.query(
      'UPDATE usuarios SET nombre = $1 WHERE id = $2',
      [datos.nombre, usuarioId]
    )
  }

  if (tipo === 'trabajador') {
   const { foto_url, habilidades, descripcion, experiencia_anios, disponible, ciudad } = datos

await pool.query(
  `UPDATE perfiles_trabajador
   SET
     foto_url          = COALESCE($1, foto_url),
     habilidades       = COALESCE($2, habilidades),
     descripcion       = COALESCE($3, descripcion),
     experiencia_anios = COALESCE($4, experiencia_anios),
     disponible        = COALESCE($5, disponible),
     ciudad            = COALESCE($6, ciudad)
   WHERE usuario_id = $7`,
  [foto_url, habilidades, descripcion, experiencia_anios, disponible, ciudad, usuarioId]
)
  } else {
   const { foto_url, empresa_nombre, nit, sector, descripcion, sitio_web, ciudad } = datos

      await pool.query(
        `UPDATE perfiles_empleador
        SET
          foto_url       = COALESCE($1, foto_url),
          empresa_nombre = COALESCE($2, empresa_nombre),
          nit            = COALESCE($3, nit),
          sector         = COALESCE($4, sector),
          descripcion    = COALESCE($5, descripcion),
          sitio_web      = COALESCE($6, sitio_web),
          ciudad         = COALESCE($7, ciudad)
        WHERE usuario_id = $8`,
        [foto_url, empresa_nombre, nit, sector, descripcion, sitio_web, ciudad, usuarioId]
      )
  }

  // Retornar el perfil actualizado
  return await obtenerPerfil(usuarioId, tipo)
}

module.exports = { obtenerPerfil, actualizarPerfil }
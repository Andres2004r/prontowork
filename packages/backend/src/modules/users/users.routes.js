const usersController = require('./users.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function usersRoutes(fastify) {
  // Todas las rutas de perfil requieren token válido
  // preHandler ejecuta verificarToken ANTES del controller

  // GET /api/usuarios/perfil — ver mi perfil
  fastify.get('/perfil', {
    preHandler: [verificarToken]
  }, usersController.obtenerPerfil)

  // PUT /api/usuarios/perfil — actualizar mi perfil
  fastify.put('/perfil', {
    preHandler: [verificarToken]
  }, usersController.actualizarPerfil)

  // GET /api/usuarios/:id/perfil-publico — ver perfil público de cualquier usuario
fastify.get('/:id/perfil-publico', {
  preHandler: [verificarToken]
}, async (request, reply) => {
  const { id } = request.params
  const pool = require('../../config/database')

  try {
    // Datos básicos del usuario
    const userRes = await pool.query(
      `SELECT u.id, u.nombre, u.tipo, u.verificado,
              u.created_at
       FROM usuarios u
       WHERE u.id = $1 AND u.activo = true`,
      [id]
    )

    if (userRes.rows.length === 0) {
      return reply.code(404).send({ error: 'Usuario no encontrado' })
    }

    const user = userRes.rows[0]

    // Perfil según tipo
    let perfil = {}
    if (user.tipo === 'trabajador') {
      const pRes = await pool.query(
        `SELECT foto_url, descripcion, ciudad, habilidades,
                experiencia_anios, calificacion_prom, total_trabajos,
                disponible
         FROM perfiles_trabajador WHERE usuario_id = $1`,
        [id]
      )
      perfil = pRes.rows[0] || {}
    } else if (user.tipo === 'empleador') {
      const pRes = await pool.query(
        `SELECT foto_url, descripcion, ciudad, empresa_nombre,
                sector, calificacion_prom, total_contrataciones
         FROM perfiles_empleador WHERE usuario_id = $1`,
        [id]
      )
      perfil = pRes.rows[0] || {}
    }

    // Reseñas recibidas
    const resenasRes = await pool.query(
      `SELECT
         c.puntuacion, c.comentario, c.created_at,
         u.nombre AS autor_nombre
       FROM calificaciones c
       JOIN usuarios u ON u.id = c.evaluador_id
        WHERE c.evaluado_id = $1
         AND c.comentario IS NOT NULL
         AND c.comentario != ''
       ORDER BY c.created_at DESC
       LIMIT 5`,
      [id]
    )

    return reply.send({
      id: user.id,
      nombre: user.nombre,
      tipo: user.tipo,
      verificado: user.verificado,
      miembro_desde: user.created_at,
      ...perfil,
      resenas: resenasRes.rows,
    })

  } catch (error) {
    console.error('Error perfil público:', error.message)
    return reply.code(500).send({ error: 'Error al obtener el perfil' })
  }
})
}

module.exports = usersRoutes
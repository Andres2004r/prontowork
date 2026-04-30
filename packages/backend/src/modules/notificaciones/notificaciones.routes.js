const pool = require('../../config/database')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function notificacionesRoutes(fastify) {

  // GET /api/notificaciones — mis notificaciones
  fastify.get('/', {
    preHandler: [verificarToken]
  }, async (request, reply) => {
    const { id: usuarioId } = request.user

    const resultado = await pool.query(
      `SELECT id, tipo, titulo, mensaje, leida, url, created_at
       FROM notificaciones
       WHERE usuario_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [usuarioId]
    )

    const noLeidas = resultado.rows.filter(n => !n.leida).length

    return reply.send({
      notificaciones: resultado.rows,
      no_leidas: noLeidas
    })
  })

  // PATCH /api/notificaciones/leer-todas — marcar todas como leídas
  fastify.patch('/leer-todas', {
    preHandler: [verificarToken]
  }, async (request, reply) => {
    const { id: usuarioId } = request.user

    await pool.query(
      'UPDATE notificaciones SET leida = true WHERE usuario_id = $1',
      [usuarioId]
    )

    return reply.send({ mensaje: 'Notificaciones marcadas como leídas' })
  })

  // PATCH /api/notificaciones/:id/leer — marcar una como leída
  fastify.patch('/:id/leer', {
    preHandler: [verificarToken]
  }, async (request, reply) => {
    const { id } = request.params
    const { id: usuarioId } = request.user

    await pool.query(
      'UPDATE notificaciones SET leida = true WHERE id = $1 AND usuario_id = $2',
      [id, usuarioId]
    )

    return reply.send({ mensaje: 'Notificación leída' })
  })
}

module.exports = notificacionesRoutes
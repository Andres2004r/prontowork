const postulacionesController = require('./postulaciones.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')
const pool = require('../../config/database')

async function postulacionesRoutes(fastify) {
  // POST /api/postulaciones — crear postulación (trabajador)
  fastify.post('/', {
    preHandler: [verificarToken]
  }, postulacionesController.crearPostulacion)

  // GET /api/postulaciones/mis-postulaciones — ver mis postulaciones (trabajador)
  fastify.get('/mis-postulaciones', {
    preHandler: [verificarToken]
  }, postulacionesController.misPostulaciones)

  // GET /api/postulaciones/oferta/:ofertaId — ver candidatos (empleador)
  fastify.get('/oferta/:ofertaId', {
    preHandler: [verificarToken]
  }, postulacionesController.candidatosOferta)

  // PATCH /api/postulaciones/:postulacionId/responder — aceptar/rechazar
  fastify.patch('/:postulacionId/responder', {
    preHandler: [verificarToken]
  }, postulacionesController.responderPostulacion)

  // DELETE /api/postulaciones/:id — eliminar postulación rechazada
    fastify.delete('/:id', {
      preHandler: [verificarToken]
    }, async (request, reply) => {
      try {
        const { id: trabajadorId } = request.user
        const { id } = request.params

        const resultado = await pool.query(
          `DELETE FROM postulaciones
          WHERE id = $1 AND trabajador_id = $2 AND estado = 'rechazada'
          RETURNING id`,
          [id, trabajadorId]
        )

        if (resultado.rows.length === 0) {
          return reply.code(404).send({
            error: 'Postulación no encontrada o no puedes eliminarla'
          })
        }

        return reply.send({ mensaje: 'Postulación eliminada correctamente' })
      } catch (error) {
        console.error('Error eliminando postulación:', error.message)
        return reply.code(500).send({ error: 'Error al eliminar la postulación' })
      }
    })

}

module.exports = postulacionesRoutes
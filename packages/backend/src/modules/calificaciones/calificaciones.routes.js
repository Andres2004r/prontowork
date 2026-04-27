const calificacionesController = require('./calificaciones.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function calificacionesRoutes(fastify) {
  // POST /api/calificaciones/:contratacionId
  fastify.post('/:contratacionId', {
    preHandler: [verificarToken]
  }, calificacionesController.calificar)

  // GET /api/calificaciones/usuario/:usuarioId
  fastify.get('/usuario/:usuarioId', calificacionesController.calificacionesUsuario)
}

module.exports = calificacionesRoutes
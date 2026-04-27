const contratacionesController = require('./contrataciones.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function contratacionesRoutes(fastify) {
  // GET /api/contrataciones — mis contrataciones
  fastify.get('/', {
    preHandler: [verificarToken]
  }, contratacionesController.misContrataciones)

  // PATCH /api/contrataciones/:contratacionId/confirmar
  fastify.patch('/:contratacionId/confirmar', {
    preHandler: [verificarToken]
  }, contratacionesController.confirmarFinalizacion)

  // POST /api/contrataciones/:contratacionId/pago
  fastify.post('/:contratacionId/pago', {
    preHandler: [verificarToken]
  }, contratacionesController.registrarPago)
}

module.exports = contratacionesRoutes
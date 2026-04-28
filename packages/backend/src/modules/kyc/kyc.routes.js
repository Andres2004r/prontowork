const kycController = require('./kyc.controller')
const { verificarToken, verificarAdmin } = require('../../middlewares/auth.middleware')

async function kycRoutes(fastify) {
  fastify.get('/estado', {
    preHandler: [verificarToken]
  }, kycController.obtenerEstado)

  fastify.post('/solicitar', {
    preHandler: [verificarToken]
  }, kycController.solicitarVerificacion)

  // Solo el admin puede aprobar o rechazar
  fastify.patch('/:usuarioId/decision', {
    preHandler: [verificarAdmin]
  }, kycController.actualizarVerificacion)
}

module.exports = kycRoutes
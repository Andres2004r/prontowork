const kycController = require('./kyc.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function kycRoutes(fastify) {
  // GET /api/kyc/estado — ver estado de verificación
  fastify.get('/estado', {
    preHandler: [verificarToken]
  }, kycController.obtenerEstado)

  // POST /api/kyc/solicitar — enviar documentos
  fastify.post('/solicitar', {
    preHandler: [verificarToken]
  }, kycController.solicitarVerificacion)

  // PATCH /api/kyc/:usuarioId/decision — admin aprueba o rechaza
  fastify.patch('/:usuarioId/decision', {
    preHandler: [verificarToken]
  }, kycController.actualizarVerificacion)
}

module.exports = kycRoutes
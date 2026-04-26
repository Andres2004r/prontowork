const postulacionesController = require('./postulaciones.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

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
}

module.exports = postulacionesRoutes
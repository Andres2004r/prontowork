const ofertasController = require('./ofertas.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function ofertasRoutes(fastify) {
  // GET /api/ofertas/buscar — búsqueda pública por ubicación
  // No requiere login para que cualquiera pueda ver ofertas
  fastify.get('/buscar', ofertasController.buscarOfertas)

  // GET /api/ofertas/:id — detalle de una oferta
  fastify.get('/:id', ofertasController.detalleOferta)

  // Las siguientes rutas SÍ requieren login
  // POST /api/ofertas — crear oferta (solo empleadores)
  fastify.post('/', {
    preHandler: [verificarToken]
  }, ofertasController.crearOferta)

  // GET /api/ofertas/mis-ofertas — ver mis ofertas (empleador)
  fastify.get('/mis-ofertas', {
    preHandler: [verificarToken]
  }, ofertasController.misOfertas)

  // PATCH /api/ofertas/:id/estado — cambiar estado
  fastify.patch('/:id/estado', {
    preHandler: [verificarToken]
  }, ofertasController.cambiarEstado)
}

module.exports = ofertasRoutes
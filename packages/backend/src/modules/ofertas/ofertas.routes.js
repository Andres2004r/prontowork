const ofertasController = require('./ofertas.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function ofertasRoutes(fastify) {
  // Rutas específicas PRIMERO — antes de las rutas con parámetros
  // GET /api/ofertas/buscar
  fastify.get('/buscar', ofertasController.buscarOfertas)

  // GET /api/ofertas/mis-ofertas
  fastify.get('/mis-ofertas', {
    preHandler: [verificarToken]
  }, ofertasController.misOfertas)

  // POST /api/ofertas
  fastify.post('/', {
    preHandler: [verificarToken]
  }, ofertasController.crearOferta)

  // Rutas con parámetros DESPUÉS
  // GET /api/ofertas/:id
  fastify.get('/:id', ofertasController.detalleOferta)

  // PATCH /api/ofertas/:id/estado
  fastify.patch('/:id/estado', {
    preHandler: [verificarToken]
  }, ofertasController.cambiarEstado)
}

module.exports = ofertasRoutes
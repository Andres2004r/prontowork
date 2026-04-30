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

  // PUT /api/ofertas/:id — editar oferta
fastify.put('/:id', {
  preHandler: [verificarToken]
}, ofertasController.editarOferta)

// DELETE /api/ofertas/:id — eliminar oferta
fastify.delete('/:id', {
  preHandler: [verificarToken]
}, ofertasController.eliminarOferta)

// POST /api/ofertas/:id/duplicar — duplicar oferta
fastify.post('/:id/duplicar', {
  preHandler: [verificarToken]
}, ofertasController.duplicarOferta)
}

module.exports = ofertasRoutes
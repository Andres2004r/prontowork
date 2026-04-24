const usersController = require('./users.controller')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function usersRoutes(fastify) {
  // Todas las rutas de perfil requieren token válido
  // preHandler ejecuta verificarToken ANTES del controller

  // GET /api/usuarios/perfil — ver mi perfil
  fastify.get('/perfil', {
    preHandler: [verificarToken]
  }, usersController.obtenerPerfil)

  // PUT /api/usuarios/perfil — actualizar mi perfil
  fastify.put('/perfil', {
    preHandler: [verificarToken]
  }, usersController.actualizarPerfil)
}

module.exports = usersRoutes
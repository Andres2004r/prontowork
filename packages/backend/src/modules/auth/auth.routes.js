const authController = require('./auth.controller')

async function authRoutes(fastify) {
  // POST /api/auth/registro
  fastify.post('/registro', authController.registro)

  // POST /api/auth/login
  fastify.post('/login', authController.login)

  // POST /api/auth/recuperar-password
  fastify.post('/recuperar-password', authController.solicitarRecuperacion)

  // POST /api/auth/resetear-password
  fastify.post('/resetear-password', authController.resetearPassword)
}

module.exports = authRoutes
const fastify = require('fastify')({ logger: true })
require('dotenv').config()

// Plugin CORS: permite que el frontend (en localhost:5173)
// pueda hacer peticiones al backend (en localhost:3000)
// Sin esto, el navegador bloquea las peticiones por seguridad
fastify.register(require('@fastify/cors'), {
  origin: process.env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
})

// Plugin JWT: permite crear y verificar tokens de autenticación.
// Cuando un usuario hace login, le damos un token JWT.
// En cada petición siguiente, el usuario envía ese token
// para demostrar que ya está autenticado.
fastify.register(require('@fastify/jwt'), {
  secret: process.env.JWT_SECRET
})

// Registramos las rutas de autenticación
// Todas las rutas de auth tendrán el prefijo /api/auth
// Ejemplo: /api/auth/registro, /api/auth/login
fastify.register(require('./modules/auth/auth.routes'), {
  prefix: '/api/auth'
})

// Registramos las rutas de usuarios
fastify.register(require('./modules/users/users.routes'), {
  prefix: '/api/usuarios'
})

// Registramos las rutas de ofertas
fastify.register(require('./modules/ofertas/ofertas.routes'), {
  prefix: '/api/ofertas'
})

// Ruta de prueba para verificar que el servidor responde
fastify.get('/', async () => {
  return { mensaje: 'API de ProntoWork funcionando' }
})

// Iniciamos el servidor en el puerto definido en .env (3000)
const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT, host: '0.0.0.0' })
    console.log(`Servidor corriendo en http://localhost:${process.env.PORT}`)
  } catch (error) {
    fastify.log.error(error)
    process.exit(1)
  }
}

start()
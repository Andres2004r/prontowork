const fastify = require('fastify')({ logger: true })
const { Server } = require('socket.io')
const { iniciarChat } = require('./socket/chat.socket')
require('dotenv').config()

// CORS
fastify.register(require('@fastify/cors'), {
  origin: process.env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
})

// JWT
fastify.register(require('@fastify/jwt'), {
  secret: process.env.JWT_SECRET
})

// Rutas
fastify.register(require('./modules/auth/auth.routes'), {
  prefix: '/api/auth'
})
fastify.register(require('./modules/users/users.routes'), {
  prefix: '/api/usuarios'
})
fastify.register(require('./modules/ofertas/ofertas.routes'), {
  prefix: '/api/ofertas'
})
fastify.register(require('./modules/postulaciones/postulaciones.routes'), {
  prefix: '/api/postulaciones'
})
fastify.register(require('./modules/contrataciones/contrataciones.routes'), {
  prefix: '/api/contrataciones'
})
fastify.register(require('./modules/calificaciones/calificaciones.routes'), {
  prefix: '/api/calificaciones'
})

// Ruta de prueba
fastify.get('/', async () => {
  return { mensaje: 'API de ProntoWork funcionando ' }
})

const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT, host: '0.0.0.0' })
    console.log(` Servidor corriendo en http://localhost:${process.env.PORT}`)

    // Iniciar Socket.io sobre el servidor HTTP de Fastify
    const io = new Server(fastify.server, {
      cors: {
        origin: process.env.FRONTEND_URL,
        methods: ['GET', 'POST'],
        credentials: true
      }
    })

    iniciarChat(io)
    console.log('💬 Chat en tiempo real iniciado')

  } catch (error) {
    fastify.log.error(error)
    process.exit(1)
  }
}

start()
const fastify = require('fastify')({ logger: true })
const { Server } = require('socket.io')
const { iniciarChat } = require('./socket/chat.socket')
require('dotenv').config()

// ─────────────────────────────────────────
// SEGURIDAD — Helmet
// Agrega headers HTTP de seguridad automáticamente
// Protege contra XSS, clickjacking, etc.
// ─────────────────────────────────────────
fastify.register(require('@fastify/helmet'), {
  crossOriginResourcePolicy: { policy: 'cross-origin' }
})

// ─────────────────────────────────────────
// RATE LIMITING
// Limita las peticiones por IP para evitar
// ataques de fuerza bruta y abuso de la API
// ─────────────────────────────────────────
fastify.register(require('@fastify/rate-limit'), {
  global: true,
  max: 100,          // máximo 100 peticiones
  timeWindow: '1 minute', // por minuto por IP
  errorResponseBuilder: () => ({
    error: 'Demasiadas peticiones. Espera un momento antes de continuar.',
    statusCode: 429
  })
})

// CORS
fastify.register(require('@fastify/cors'), {
  origin: [
  'http://localhost:5173',
  'https://prontowork-lime.vercel.app',
  process.env.FRONTEND_URL
].filter(Boolean),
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
fastify.register(require('./modules/kyc/kyc.routes'), {
  prefix: '/api/kyc'
})

// Ruta de prueba
fastify.get('/', async () => {
  return { mensaje: 'API de ProntoWork funcionando ✅' }
})
fastify.register(require('./modules/admin/admin.routes'), {
  prefix: '/api/admin'
})

// Registrar multipart para subida de archivos
fastify.register(require('@fastify/multipart'), {
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB máximo
  }
})

// Rutas de archivos
fastify.register(require('./modules/archivos/archivos.routes'), {
  prefix: '/api/archivos'
})

fastify.register(require('./modules/notificaciones/notificaciones.routes'), {
  prefix: '/api/notificaciones'
})

const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT, host: '0.0.0.0' })
    console.log(` Servidor corriendo en http://localhost:${process.env.PORT}`)

    const io = new Server(fastify.server, {
  cors: {
    origin: [
      'http://localhost:5173',
      'https://prontowork-lime.vercel.app',
      process.env.FRONTEND_URL
    ].filter(Boolean),
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000,
})

    iniciarChat(io)
    const { setIO } = require('./modules/postulaciones/postulaciones.service')
    setIO(io)
    console.log('💬 Chat en tiempo real iniciado')

  } catch (error) {
    fastify.log.error(error)
    process.exit(1)
  }
}

start()
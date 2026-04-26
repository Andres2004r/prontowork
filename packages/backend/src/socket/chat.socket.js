const pool = require('../config/database')
const jwt = require('jsonwebtoken')

// Mapa para rastrear qué socket corresponde a qué usuario
const usuariosConectados = new Map()

function iniciarChat(io) {
  // Middleware de autenticación para Socket.io
  // Verifica el token JWT antes de permitir la conexión
  io.use((socket, next) => {
    const token = socket.handshake.auth.token

    if (!token) {
      return next(new Error('Token requerido'))
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.usuario = decoded
      next()
    } catch (error) {
      next(new Error('Token inválido'))
    }
  })

  io.on('connection', (socket) => {
    const usuarioId = socket.usuario.id
    console.log(`✅ Usuario conectado al chat: ${usuarioId}`)

    // Registrar la conexión del usuario
    usuariosConectados.set(usuarioId, socket.id)

    // Unirse a la sala de una contratación específica
    // Cada contratación tiene su propia sala de chat
    socket.on('unirse_chat', async (contratacionId) => {
      try {
        // Verificar que el usuario pertenece a esta contratación
        const resultado = await pool.query(
          `SELECT c.id
           FROM contrataciones c
           JOIN postulaciones p ON p.id = c.postulacion_id
           JOIN ofertas_trabajo o ON o.id = p.oferta_id
           WHERE c.id = $1
           AND (p.trabajador_id = $2 OR o.empleador_id = $2)`,
          [contratacionId, usuarioId]
        )

        if (resultado.rows.length === 0) {
          socket.emit('error_chat', 'No tienes acceso a este chat')
          return
        }

        // Unirse a la sala
        socket.join(`chat_${contratacionId}`)
        console.log(`Usuario ${usuarioId} se unió al chat ${contratacionId}`)

        // Cargar historial de mensajes
        const mensajes = await pool.query(
          `SELECT
            m.id, m.contenido, m.tipo, m.created_at, m.leido,
            m.emisor_id,
            u.nombre AS emisor_nombre
           FROM mensajes m
           JOIN usuarios u ON u.id = m.emisor_id
           WHERE m.contratacion_id = $1
           ORDER BY m.created_at ASC
           LIMIT 50`,
          [contratacionId]
        )

        // Enviar historial solo al usuario que se conectó
        socket.emit('historial_mensajes', mensajes.rows)

        // Marcar mensajes como leídos
        await pool.query(
          `UPDATE mensajes
           SET leido = true, leido_at = NOW()
           WHERE contratacion_id = $1
           AND receptor_id = $2
           AND leido = false`,
          [contratacionId, usuarioId]
        )

      } catch (error) {
        console.error('Error unirse_chat:', error.message)
        socket.emit('error_chat', 'Error al conectar al chat')
      }
    })

    // Enviar mensaje
    socket.on('enviar_mensaje', async (datos) => {
      const { contratacionId, contenido, receptorId } = datos

      if (!contenido?.trim()) return

      try {
        // Guardar mensaje en la base de datos
        const resultado = await pool.query(
          `INSERT INTO mensajes
            (contratacion_id, emisor_id, receptor_id, contenido, tipo)
           VALUES ($1, $2, $3, $4, 'texto')
           RETURNING id, contenido, tipo, created_at, emisor_id`,
          [contratacionId, usuarioId, receptorId, contenido.trim()]
        )

        const nuevoMensaje = {
          ...resultado.rows[0],
          emisor_nombre: socket.usuario.nombre
        }

        // Enviar el mensaje a TODOS en la sala (emisor y receptor)
        io.to(`chat_${contratacionId}`).emit('nuevo_mensaje', nuevoMensaje)

        // Si el receptor no está en la sala, enviarle notificación
        const socketReceptor = usuariosConectados.get(receptorId)
        if (socketReceptor) {
          io.to(socketReceptor).emit('notificacion_mensaje', {
            contratacionId,
            mensaje: contenido.trim(),
            de: socket.usuario.nombre
          })
        }

      } catch (error) {
        console.error('Error enviando mensaje:', error.message)
        socket.emit('error_chat', 'Error al enviar el mensaje')
      }
    })

    // Desconexión
    socket.on('disconnect', () => {
      usuariosConectados.delete(usuarioId)
      console.log(`❌ Usuario desconectado del chat: ${usuarioId}`)
    })
  })
}

module.exports = { iniciarChat }
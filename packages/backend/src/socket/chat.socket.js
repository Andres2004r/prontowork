const pool = require('../config/database')
const jwt = require('jsonwebtoken')
const { crearNotificacion } = require('../utils/notificaciones')

const usuariosConectados = new Map()

function iniciarChat(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token
    if (!token) return next(new Error('Token requerido'))
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.usuario = decoded
      next()
    } catch {
      next(new Error('Token inválido'))
    }
  })

  io.on('connection', (socket) => {
    const usuarioId = socket.usuario.id
    console.log(`✅ Usuario conectado: ${usuarioId}`)

    usuariosConectados.set(usuarioId, socket.id)

    // Unirse a sala personal para notificaciones
    socket.join(`user_${usuarioId}`)

    // Unirse a sala de chat de una contratación
    socket.on('unirse_chat', async (contratacionId) => {
      try {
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

        socket.join(`chat_${contratacionId}`)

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

        socket.emit('historial_mensajes', mensajes.rows)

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

        io.to(`chat_${contratacionId}`).emit('nuevo_mensaje', nuevoMensaje)

       const estaEnChat = io.sockets.adapter.rooms
          .get(`chat_${contratacionId}`)?.size > 1

        if (!estaEnChat) {
          // Obtener tipo del receptor y datos de la contratación
          const infoQuery = await pool.query(
            `SELECT
              u.tipo AS tipo_receptor,
              p.oferta_id
            FROM usuarios u
            JOIN contrataciones c ON c.id = $1
            JOIN postulaciones p ON p.id = c.postulacion_id
            WHERE u.id = $2`,
            [contratacionId, receptorId]
          )

          if (infoQuery.rows.length > 0) {
            const { tipo_receptor, oferta_id } = infoQuery.rows[0]

            const urlDestino = tipo_receptor === 'trabajador'
              ? '/trabajador/mis-postulaciones'
              : `/empleador/candidatos/${oferta_id}`

            await crearNotificacion(io, {
              usuarioId: receptorId,
              tipo: 'mensaje',
              titulo: `Nuevo mensaje de ${socket.usuario.nombre}`,
              mensaje: contenido.trim().substring(0, 100),
              url: urlDestino
            })
          }
        }

      } catch (error) {
        console.error('Error enviando mensaje:', error.message, error.stack)
        socket.emit('error_chat', 'Error al enviar el mensaje')
      }
    })

    socket.on('disconnect', () => {
      usuariosConectados.delete(usuarioId)
      console.log(`❌ Usuario desconectado: ${usuarioId}`)
    })
  })
}

module.exports = { iniciarChat }
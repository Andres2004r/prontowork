const calificacionesService = require('./calificaciones.service')

async function calificar(request, reply) {
  try {
    const { id: evaluadorId } = request.user
    const { contratacionId } = request.params
    const { evaluadoId, puntuacion, comentario } = request.body

    if (!evaluadoId || !puntuacion) {
      return reply.code(400).send({
        error: 'El usuario evaluado y la puntuación son obligatorios'
      })
    }

    const calificacion = await calificacionesService.calificar(
      contratacionId, evaluadorId, evaluadoId, puntuacion, comentario
    )

    return reply.code(201).send({
      mensaje: '¡Calificación enviada exitosamente!',
      calificacion
    })

  } catch (error) {
    if (error.message.includes('Ya calificaste') ||
        error.message.includes('completados') ||
        error.message.includes('permiso')) {
      return reply.code(400).send({ error: error.message })
    }
    console.error('Error calificando:', error.message)
    return reply.code(500).send({ error: 'Error al enviar la calificación' })
  }
}

async function calificacionesUsuario(request, reply) {
  try {
    const { usuarioId } = request.params
    const calificaciones = await calificacionesService.calificacionesUsuario(usuarioId)
    return reply.send({ calificaciones })
  } catch (error) {
    return reply.code(500).send({ error: 'Error al obtener calificaciones' })
  }
}

module.exports = { calificar, calificacionesUsuario }
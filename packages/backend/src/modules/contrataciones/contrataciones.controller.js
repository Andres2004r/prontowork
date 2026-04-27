const contratacionesService = require('./contrataciones.service')

async function confirmarFinalizacion(request, reply) {
  try {
    const { id: usuarioId, tipo } = request.user
    const { contratacionId } = request.params

    // Agregar estos logs temporales
    console.log('usuarioId:', usuarioId)
    console.log('tipo:', tipo)
    console.log('contratacionId:', contratacionId)

    const resultado = await contratacionesService.confirmarFinalizacion(
      contratacionId, usuarioId, tipo
    )

    return reply.send(resultado)

  } catch (error) {
    // Mostrar error completo
    console.error('Error completo confirmar:', error.message)
    console.error('Stack:', error.stack)
    if (error.message.includes('permiso') ||
        error.message.includes('ya fue completada')) {
      return reply.code(400).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error al confirmar la finalización' })
  }
}

async function registrarPago(request, reply) {
  try {
    const { id: empleadorId } = request.user
    const { contratacionId } = request.params
    const datosPago = request.body

    if (!datosPago.monto || !datosPago.plataforma) {
      return reply.code(400).send({
        error: 'El monto y la plataforma de pago son obligatorios'
      })
    }

    const resultado = await contratacionesService.registrarPago(
      contratacionId, empleadorId, datosPago
    )

    return reply.send(resultado)

  } catch (error) {
    if (error.message.includes('permiso') ||
        error.message.includes('completado')) {
      return reply.code(400).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error al registrar el pago' })
  }
}

async function misContrataciones(request, reply) {
  try {
    const { id: usuarioId, tipo } = request.user
    const contrataciones = await contratacionesService.misContrataciones(
      usuarioId, tipo
    )
    return reply.send({ contrataciones })
  } catch (error) {
    return reply.code(500).send({ error: 'Error al obtener contrataciones' })
  }
}

module.exports = {
  confirmarFinalizacion,
  registrarPago,
  misContrataciones
}
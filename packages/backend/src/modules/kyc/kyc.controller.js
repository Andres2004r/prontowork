const kycService = require('./kyc.service')

async function solicitarVerificacion(request, reply) {
  try {
    const { id: usuarioId, tipo } = request.user

    if (tipo !== 'trabajador') {
      return reply.code(403).send({
        error: 'Solo los trabajadores necesitan verificación de identidad'
      })
    }

    const resultado = await kycService.solicitarVerificacion(usuarioId, request.body)
    return reply.send(resultado)

  } catch (error) {
    if (error.message.includes('obligatorios')) {
      return reply.code(400).send({ error: error.message })
    }
    console.error('Error KYC:', error.message)
    return reply.code(500).send({ error: 'Error al procesar la verificación' })
  }
}

async function obtenerEstado(request, reply) {
  try {
    const { id: usuarioId } = request.user
    const estado = await kycService.obtenerEstadoVerificacion(usuarioId)
    return reply.send(estado)
  } catch (error) {
    return reply.code(500).send({ error: 'Error al obtener el estado de verificación' })
  }
}

async function actualizarVerificacion(request, reply) {
  try {
    const { usuarioId } = request.params
    const { decision } = request.body
    const { id: adminId } = request.user

    const resultado = await kycService.actualizarVerificacion(
      usuarioId, decision, adminId
    )
    return reply.send(resultado)
  } catch (error) {
    return reply.code(500).send({ error: 'Error al actualizar verificación' })
  }
}

module.exports = {
  solicitarVerificacion,
  obtenerEstado,
  actualizarVerificacion
}
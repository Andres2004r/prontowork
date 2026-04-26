const postulacionesService = require('./postulaciones.service')

async function crearPostulacion(request, reply) {
  try {
    const { id: trabajadorId, tipo } = request.user

    if (tipo !== 'trabajador') {
      return reply.code(403).send({
        error: 'Solo los trabajadores pueden postularse a ofertas'
      })
    }

    const { ofertaId, mensaje } = request.body

    if (!ofertaId) {
      return reply.code(400).send({ error: 'El ID de la oferta es obligatorio' })
    }

    const postulacion = await postulacionesService.crearPostulacion(
      trabajadorId, ofertaId, mensaje
    )

    return reply.code(201).send({
      mensaje: '¡Te postulaste exitosamente!',
      postulacion
    })

  } catch (error) {
    if (error.message.includes('Ya te postulaste') ||
        error.message.includes('no está disponible') ||
        error.message.includes('propia oferta')) {
      return reply.code(400).send({ error: error.message })
    }
    console.error('Error creando postulacion:', error.message)
    return reply.code(500).send({ error: 'Error al crear la postulación' })
  }
}

async function misPostulaciones(request, reply) {
  try {
    const { id: trabajadorId } = request.user
    const postulaciones = await postulacionesService.misPostulaciones(trabajadorId)
    return reply.send({ postulaciones })
  } catch (error) {
    return reply.code(500).send({ error: 'Error al obtener tus postulaciones' })
  }
}

async function candidatosOferta(request, reply) {
  try {
    const { id: empleadorId } = request.user
    const { ofertaId } = request.params
    const candidatos = await postulacionesService.candidatosOferta(ofertaId, empleadorId)
    return reply.send({ candidatos })
  } catch (error) {
    if (error.message.includes('no encontrada')) {
      return reply.code(404).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error al obtener candidatos' })
  }
}

async function responderPostulacion(request, reply) {
  try {
    const { id: empleadorId, tipo } = request.user

    if (tipo !== 'empleador') {
      return reply.code(403).send({
        error: 'Solo los empleadores pueden responder postulaciones'
      })
    }

    const { postulacionId } = request.params
    const { decision } = request.body

    if (!decision) {
      return reply.code(400).send({ error: 'La decisión es obligatoria' })
    }

    const resultado = await postulacionesService.responderPostulacion(
      postulacionId, empleadorId, decision
    )

    const mensajes = {
      aceptada: '¡Postulación aceptada! Ya puedes chatear con el trabajador.',
      rechazada: 'Postulación rechazada.'
    }

    return reply.send({
      mensaje: mensajes[decision],
      resultado
    })

  } catch (error) {
    if (error.message.includes('permiso') ||
        error.message.includes('ya fue respondida')) {
      return reply.code(400).send({ error: error.message })
    }
    console.error('Error respondiendo postulacion:', error.message)
    return reply.code(500).send({ error: 'Error al responder la postulación' })
  }
}

module.exports = {
  crearPostulacion,
  misPostulaciones,
  candidatosOferta,
  responderPostulacion
}
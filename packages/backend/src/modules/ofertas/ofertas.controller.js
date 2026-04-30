const ofertasService = require('./ofertas.service')

async function crearOferta(request, reply) {
  try {
    const { id: empleadorId } = request.user
    const datos = request.body

    // Validaciones básicas
    if (!datos.titulo || !datos.descripcion || !datos.categoria) {
      return reply.code(400).send({
        error: 'Título, descripción y categoría son obligatorios'
      })
    }

    if (!datos.latitud || !datos.longitud) {
      return reply.code(400).send({
        error: 'La ubicación es obligatoria'
      })
    }

    if (!datos.pago_monto || datos.pago_monto <= 0) {
      return reply.code(400).send({
        error: 'El pago debe ser mayor a 0'
      })
    }

    const oferta = await ofertasService.crearOferta(empleadorId, datos)

    return reply.code(201).send({
      mensaje: 'Oferta publicada exitosamente',
      oferta
    })

  } catch (error) {
    console.error('Error creando oferta:', error.message)
    return reply.code(500).send({ error: 'Error al crear la oferta' })
  }
}

async function buscarOfertas(request, reply) {
  try {
    const {
      latitud, longitud,
      radio = 5000,
      categoria
    } = request.query

    if (!latitud || !longitud) {
      return reply.code(400).send({
        error: 'Se requiere latitud y longitud para buscar ofertas'
      })
    }

    const ofertas = await ofertasService.buscarOfertas({
      latitud: parseFloat(latitud),
      longitud: parseFloat(longitud),
      radio: parseInt(radio),
      categoria
    })

    return reply.send({ ofertas, total: ofertas.length })

  } catch (error) {
    console.error('Error buscando ofertas:', error.message)
    return reply.code(500).send({ error: 'Error al buscar ofertas' })
  }
}

async function misOfertas(request, reply) {
  try {
    const { id: empleadorId } = request.user
    const ofertas = await ofertasService.misOfertas(empleadorId)
    return reply.send({ ofertas })
  } catch (error) {
    return reply.code(500).send({ error: 'Error al obtener tus ofertas' })
  }
}

async function detalleOferta(request, reply) {
  try {
    const { id } = request.params
    const oferta = await ofertasService.detalleOferta(id)
    return reply.send(oferta)
  } catch (error) {
    if (error.message === 'Oferta no encontrada') {
      return reply.code(404).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error al obtener la oferta' })
  }
}

async function cambiarEstado(request, reply) {
  try {
    const { id } = request.params
    const { estado } = request.body
    const { id: empleadorId } = request.user

    const oferta = await ofertasService.cambiarEstado(id, empleadorId, estado)
    return reply.send({
      mensaje: `Oferta ${estado} correctamente`,
      oferta
    })
  } catch (error) {
    if (error.message.includes('no encontrada')) {
      return reply.code(404).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error al cambiar el estado' })
  }
}
async function editarOferta(request, reply) {
  try {
    const { id: empleadorId, tipo } = request.user

    if (tipo !== 'empleador') {
      return reply.code(403).send({
        error: 'Solo los empleadores pueden editar ofertas'
      })
    }

    const { id } = request.params
    const datos = request.body

    const oferta = await ofertasService.editarOferta(id, empleadorId, datos)

    return reply.send({
      mensaje: 'Oferta actualizada correctamente',
      oferta
    })

  } catch (error) {
    if (error.message.includes('permiso') ||
        error.message.includes('completada')) {
      return reply.code(400).send({ error: error.message })
    }
    console.error('Error editando oferta:', error.message)
    return reply.code(500).send({ error: 'Error al editar la oferta' })
  }
}

async function eliminarOferta(request, reply) {
  try {
    const { id: empleadorId, tipo } = request.user

    if (tipo !== 'empleador') {
      return reply.code(403).send({
        error: 'Solo los empleadores pueden eliminar ofertas'
      })
    }

    const { id } = request.params
    const resultado = await ofertasService.eliminarOferta(id, empleadorId)
    return reply.send(resultado)

  } catch (error) {
    if (error.message.includes('permiso') ||
        error.message.includes('activas')) {
      return reply.code(400).send({ error: error.message })
    }
    console.error('Error eliminando oferta:', error.message)
    return reply.code(500).send({ error: 'Error al eliminar la oferta' })
  }
}

async function duplicarOferta(request, reply) {
  try {
    const { id: empleadorId } = request.user
    const { id } = request.params
    const oferta = await ofertasService.duplicarOferta(id, empleadorId)
    return reply.send({
      mensaje: 'Oferta duplicada como borrador',
      oferta
    })
  } catch (error) {
    if (error.message.includes('permiso')) {
      return reply.code(400).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error al duplicar la oferta' })
  }
}

module.exports = {
  crearOferta,
  buscarOfertas,
  misOfertas,
  detalleOferta,
  cambiarEstado,
  editarOferta,
  eliminarOferta,
  duplicarOferta
}
const usersService = require('./users.service')

async function obtenerPerfil(request, reply) {
  try {
    // Verificar qué datos trae el token decodificado
    console.log('Usuario del token:', request.user)

    const { id, tipo } = request.user
    const perfil = await usersService.obtenerPerfil(id, tipo)
    return reply.send(perfil)

  } catch (error) {
    // Mostrar el error real en consola para depurar
    console.error('Error completo:', error.message)
    return reply.code(500).send({ error: 'Error al obtener el perfil' })
  }
}

async function actualizarPerfil(request, reply) {
  try {
    const { id, tipo } = request.user
    const datos = request.body

    const perfilActualizado = await usersService.actualizarPerfil(id, tipo, datos)
    return reply.send({
      mensaje: 'Perfil actualizado correctamente',
      perfil: perfilActualizado
    })
  } catch (error) {
    return reply.code(500).send({ error: 'Error al actualizar el perfil' })
  }
}

module.exports = { obtenerPerfil, actualizarPerfil }
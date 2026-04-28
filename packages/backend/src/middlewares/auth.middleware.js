// Verifica que el token JWT sea válido
async function verificarToken(request, reply) {
  try {
    await request.jwtVerify()
  } catch (error) {
    return reply.code(401).send({
      error: 'No autorizado — debes iniciar sesión'
    })
  }
}

// Verifica que el usuario sea administrador
async function verificarAdmin(request, reply) {
  try {
    await request.jwtVerify()

    if (request.user.tipo !== 'admin') {
      return reply.code(403).send({
        error: 'Acceso denegado — se requieren permisos de administrador'
      })
    }
  } catch (error) {
    return reply.code(401).send({
      error: 'No autorizado — debes iniciar sesión'
    })
  }
}

module.exports = { verificarToken, verificarAdmin }
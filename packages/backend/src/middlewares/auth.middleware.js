// Este middleware protege las rutas que requieren login.
// Antes de que la petición llegue al controller,
// verifica que el token JWT sea válido.

async function verificarToken(request, reply) {
  try {
    // Fastify JWT busca el token en el header Authorization
    // El formato esperado es: "Bearer eyJhbGci..."
    await request.jwtVerify()
  } catch (error) {
    return reply.code(401).send({
      error: 'No autorizado — debes iniciar sesión'
    })
  }
}

module.exports = { verificarToken }
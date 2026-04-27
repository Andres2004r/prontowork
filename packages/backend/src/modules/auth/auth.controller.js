const authService = require('./auth.service')
const { registrarLog } = require('../../utils/auditoria')
// ─────────────────────────────────────────
// REGISTRO
// ─────────────────────────────────────────

async function registro(request, reply) {
  try {
    const { nombre, email, telefono, password, tipo } = request.body

    // Validaciones básicas antes de llamar al servicio
    if (!nombre || !telefono || !password || !tipo) {
      return reply.code(400).send({
        error: 'Faltan campos obligatorios: nombre, teléfono, contraseña y tipo'
      })
    }

    if (!['trabajador', 'empleador'].includes(tipo)) {
      return reply.code(400).send({
        error: 'El tipo debe ser "trabajador" o "empleador"'
      })
    }

    if (password.length < 8) {
      return reply.code(400).send({
        error: 'La contraseña debe tener mínimo 8 caracteres'
      })
    }

    const nuevoUsuario = await authService.registrarUsuario({
      nombre, email, telefono, password, tipo
    })

    // Crear el token JWT para que el usuario quede
    // automáticamente autenticado después del registro
    const token = request.server.jwt.sign(
      { id: nuevoUsuario.id, tipo: nuevoUsuario.tipo },
      { expiresIn: process.env.JWT_EXPIRES_IN }
    )

    return reply.code(201).send({
      mensaje: '¡Registro exitoso!',
      token,
      usuario: nuevoUsuario
    })
      await registrarLog({
        usuarioId: nuevoUsuario.id,
        accion: 'registro',
        entidad: 'usuarios',
        entidadId: nuevoUsuario.id,
        ip: request.ip,
        userAgent: request.headers['user-agent']
      })

  } catch (error) {
    // Si el error es por duplicado, lo enviamos tal cual
    if (error.message.includes('ya está registrado')) {
      return reply.code(409).send({ error: error.message })
    }
    // Para errores inesperados, no revelamos detalles internos
    return reply.code(500).send({ error: 'Error interno del servidor' })
  }
}



// ─────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────

async function login(request, reply) {
  try {
    const { identificador, password } = request.body

    if (!identificador || !password) {
      return reply.code(400).send({
        error: 'Ingresa tu correo o teléfono y tu contraseña'
      })
    }

    const usuario = await authService.loginUsuario(identificador, password)

    const token = request.server.jwt.sign(
      { id: usuario.id, tipo: usuario.tipo },
      { expiresIn: process.env.JWT_EXPIRES_IN }
    )

    return reply.send({
      mensaje: 'Bienvenido a ProntoWork',
      token,
      usuario
    })

    await registrarLog({
      usuarioId: usuario.id,
      accion: 'login',
      entidad: 'usuarios',
      entidadId: usuario.id,
      ip: request.ip,
      userAgent: request.headers['user-agent']
    })

   } catch (error) {
    if (error.message === 'Credenciales incorrectas') {
      return reply.code(401).send({ error: error.message })
    }
    if (error.message.includes('desactivada')) {
      return reply.code(403).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error interno del servidor' })
  }
}

// ─────────────────────────────────────────
// RECUPERACIÓN DE CONTRASEÑA
// ─────────────────────────────────────────

async function solicitarRecuperacion(request, reply) {
  try {
    const { email } = request.body

    if (!email) {
      return reply.code(400).send({ error: 'El correo es obligatorio' })
    }

    await authService.solicitarRecuperacion(email)

    // Siempre respondemos lo mismo por seguridad
    return reply.send({
      mensaje: 'Si ese correo está registrado, recibirás un código en los próximos minutos'
    })

  } catch (error) {
    return reply.code(500).send({ error: 'Error interno del servidor' })
  }
}

async function resetearPassword(request, reply) {
  try {
    const { token, nuevaPassword } = request.body

    if (!token || !nuevaPassword) {
      return reply.code(400).send({ error: 'El código y la nueva contraseña son obligatorios' })
    }

    if (nuevaPassword.length < 8) {
      return reply.code(400).send({
        error: 'La contraseña debe tener mínimo 8 caracteres'
      })
    }

    await authService.resetearPassword(token, nuevaPassword)

    return reply.send({ mensaje: 'Contraseña actualizada correctamente' })

  } catch (error) {
    if (error.message.includes('inválido')) {
      return reply.code(400).send({ error: error.message })
    }
    return reply.code(500).send({ error: 'Error interno del servidor' })
  }
}

module.exports = { registro, login, solicitarRecuperacion, resetearPassword }
const pool = require('../../config/database')
const bcrypt = require('bcrypt')

// ─────────────────────────────────────────
// REGISTRO DE USUARIO
// ─────────────────────────────────────────

async function registrarUsuario(datos) {
  const { nombre, email, telefono, password, tipo } = datos

  // Verificar que el email o teléfono no estén ya registrados.
  // Usamos OR para verificar ambos en una sola consulta.
  const usuarioExistente = await pool.query(
    'SELECT id FROM usuarios WHERE email = $1 OR telefono = $2',
    [email, telefono]
  )

  // Si encontró algún resultado, ese email o teléfono ya existe
  if (usuarioExistente.rows.length > 0) {
    throw new Error('El correo o teléfono ya está registrado')
  }

  // bcrypt.hash convierte la contraseña en un hash seguro.
  // El número 12 es el "factor de costo" — entre más alto,
  // más difícil es para un atacante descifrarla (pero más lento).
  // 12 es el balance recomendado para producción.
  const passwordHash = await bcrypt.hash(password, 12)

  // Iniciamos una transacción. Una transacción agrupa varias
  // consultas SQL de forma que si UNA falla, todas se deshacen.
  // Así evitamos crear un usuario sin su perfil, o viceversa.
  const client = await pool.connect()

  try {
    await client.query('BEGIN') // Iniciar transacción

    // Insertar en la tabla usuarios
    const resultUsuario = await client.query(
      `INSERT INTO usuarios (nombre, email, telefono, password_hash, tipo)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nombre, email, telefono, tipo, created_at`,
      [nombre, email, telefono, passwordHash, tipo]
    )

    const nuevoUsuario = resultUsuario.rows[0]

    // Según el tipo de usuario, crear el perfil correspondiente
    if (tipo === 'trabajador') {
      await client.query(
        'INSERT INTO perfiles_trabajador (usuario_id) VALUES ($1)',
        [nuevoUsuario.id]
      )
    } else if (tipo === 'empleador') {
      await client.query(
        'INSERT INTO perfiles_empleador (usuario_id) VALUES ($1)',
        [nuevoUsuario.id]
      )
    }

    await client.query('COMMIT') // Confirmar todos los cambios

    return nuevoUsuario

  } catch (error) {
    await client.query('ROLLBACK') // Deshacer todo si algo falló
    throw error
  } finally {
    client.release() // Devolver la conexión al pool
  }
}

// ─────────────────────────────────────────
// LOGIN DE USUARIO
// ─────────────────────────────────────────

async function loginUsuario(identificador, password) {
  // El identificador puede ser email o teléfono
  const resultado = await pool.query(
    `SELECT id, nombre, email, telefono, tipo, password_hash, activo
     FROM usuarios
     WHERE email = $1 OR telefono = $1`,
    [identificador]
  )

  // Si no encontró ningún usuario con ese email/teléfono
  if (resultado.rows.length === 0) {
    throw new Error('Credenciales incorrectas')
  }

  const usuario = resultado.rows[0]

  // Verificar que la cuenta esté activa
  if (!usuario.activo) {
    throw new Error('Esta cuenta ha sido desactivada')
  }

  // bcrypt.compare verifica si la contraseña ingresada
  // coincide con el hash guardado en la base de datos.
  // Nunca desencripta — solo compara hashes.
  const passwordCorrecta = await bcrypt.compare(password, usuario.password_hash)

  if (!passwordCorrecta) {
    throw new Error('Credenciales incorrectas')
  }

  // Actualizar la fecha del último acceso
  await pool.query(
    'UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = $1',
    [usuario.id]
  )

  // Retornar el usuario sin el hash de la contraseña
  // Nunca enviamos el password_hash al frontend
  const { password_hash, ...usuarioSeguro } = usuario
  return usuarioSeguro
}

// ─────────────────────────────────────────
// RECUPERACIÓN DE CONTRASEÑA
// ─────────────────────────────────────────

async function solicitarRecuperacion(email) {
  const resultado = await pool.query(
    'SELECT id, nombre, email FROM usuarios WHERE email = $1',
    [email]
  )

  if (resultado.rows.length === 0) {
    // Por seguridad, no revelamos si el email existe o no.
    // Siempre respondemos lo mismo para evitar que alguien
    // pueda descubrir qué emails están registrados.
    return
  }

  const usuario = resultado.rows[0]

  // Generar un token aleatorio de 6 dígitos
  const token = Math.floor(100000 + Math.random() * 900000).toString()

  // El token expira en 30 minutos
  const expira = new Date(Date.now() + 30 * 60 * 1000)

  await pool.query(
    'UPDATE usuarios SET token_reset = $1, token_expira = $2 WHERE id = $3',
    [token, expira, usuario.id]
  )

  return { usuario, token }
}

async function resetearPassword(token, nuevaPassword) {
  const resultado = await pool.query(
    `SELECT id FROM usuarios
     WHERE token_reset = $1
     AND token_expira > NOW()`,
    [token]
  )

  if (resultado.rows.length === 0) {
    throw new Error('El código es inválido o ya expiró')
  }

  const passwordHash = await bcrypt.hash(nuevaPassword, 12)

  // Actualizar la contraseña y limpiar el token
  await pool.query(
    `UPDATE usuarios
     SET password_hash = $1, token_reset = NULL, token_expira = NULL
     WHERE id = $2`,
    [passwordHash, resultado.rows[0].id]
  )
}

module.exports = {
  registrarUsuario,
  loginUsuario,
  solicitarRecuperacion,
  resetearPassword
}
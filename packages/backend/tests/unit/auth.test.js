// Pruebas unitarias del módulo de autenticación
// Verifican que las funciones de negocio funcionan correctamente
// de forma aislada, sin depender de la base de datos real

const bcrypt = require('bcrypt')

// ─────────────────────────────────────────
// Pruebas de bcrypt (hashing de contraseñas)
// ─────────────────────────────────────────
describe('Seguridad de contraseñas', () => {

  test('debe hashear una contraseña correctamente', async () => {
    const password = 'mipassword123'
    const hash = await bcrypt.hash(password, 12)

    // El hash no debe ser igual a la contraseña original
    expect(hash).not.toBe(password)
    // El hash debe empezar con $2b$ (formato bcrypt)
    expect(hash).toMatch(/^\$2b\$/)
  })

  test('debe verificar una contraseña correcta', async () => {
    const password = 'mipassword123'
    const hash = await bcrypt.hash(password, 12)
    const esCorrecta = await bcrypt.compare(password, hash)
    expect(esCorrecta).toBe(true)
  })

  test('debe rechazar una contraseña incorrecta', async () => {
    const password = 'mipassword123'
    const hash = await bcrypt.hash(password, 12)
    const esCorrecta = await bcrypt.compare('otrapassword', hash)
    expect(esCorrecta).toBe(false)
  })

  test('dos hashes del mismo password deben ser diferentes', async () => {
    const password = 'mipassword123'
    const hash1 = await bcrypt.hash(password, 12)
    const hash2 = await bcrypt.hash(password, 12)
    // bcrypt agrega sal aleatoria — cada hash es único
    expect(hash1).not.toBe(hash2)
  })
})

// ─────────────────────────────────────────
// Pruebas de validaciones
// ─────────────────────────────────────────
describe('Validaciones de registro', () => {

  const validarRegistro = (datos) => {
    const errores = []

    if (!datos.nombre) errores.push('El nombre es obligatorio')
    if (!datos.telefono) errores.push('El teléfono es obligatorio')
    if (!datos.password) errores.push('La contraseña es obligatoria')
    if (datos.password && datos.password.length < 8) {
      errores.push('La contraseña debe tener mínimo 8 caracteres')
    }
    if (!['trabajador', 'empleador'].includes(datos.tipo)) {
      errores.push('El tipo debe ser trabajador o empleador')
    }

    return errores
  }

  test('debe validar registro completo sin errores', () => {
    const datos = {
      nombre: 'Carlos Gómez',
      telefono: '3001234567',
      password: 'mipassword123',
      tipo: 'trabajador'
    }
    const errores = validarRegistro(datos)
    expect(errores).toHaveLength(0)
  })

  test('debe detectar campos faltantes', () => {
    const datos = { nombre: '', telefono: '', password: '', tipo: '' }
    const errores = validarRegistro(datos)
    expect(errores.length).toBeGreaterThan(0)
  })

  test('debe rechazar contraseña corta', () => {
    const datos = {
      nombre: 'Carlos',
      telefono: '3001234567',
      password: '123',
      tipo: 'trabajador'
    }
    const errores = validarRegistro(datos)
    expect(errores).toContain('La contraseña debe tener mínimo 8 caracteres')
  })

  test('debe rechazar tipo de usuario inválido', () => {
    const datos = {
      nombre: 'Carlos',
      telefono: '3001234567',
      password: 'mipassword123',
      tipo: 'admin_falso'
    }
    const errores = validarRegistro(datos)
    expect(errores).toContain('El tipo debe ser trabajador o empleador')
  })
})
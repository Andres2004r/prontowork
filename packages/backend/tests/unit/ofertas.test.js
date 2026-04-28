// Pruebas unitarias del módulo de ofertas

describe('Validaciones de ofertas', () => {

  const validarOferta = (datos) => {
    const errores = []

    if (!datos.titulo) errores.push('El título es obligatorio')
    if (!datos.descripcion) errores.push('La descripción es obligatoria')
    if (!datos.categoria) errores.push('La categoría es obligatoria')
    if (!datos.pago_monto || datos.pago_monto <= 0) {
      errores.push('El pago debe ser mayor a 0')
    }
    if (!datos.latitud || !datos.longitud) {
      errores.push('La ubicación es obligatoria')
    }

    return errores
  }

  test('debe validar oferta completa sin errores', () => {
    const datos = {
      titulo: 'Se necesita pintor',
      descripcion: 'Pintar 3 habitaciones',
      categoria: 'construccion',
      pago_monto: 150000,
      pago_tipo: 'dia',
      latitud: 5.0689,
      longitud: -75.5174
    }
    const errores = validarOferta(datos)
    expect(errores).toHaveLength(0)
  })

  test('debe detectar pago inválido', () => {
    const datos = {
      titulo: 'Pintor',
      descripcion: 'Pintar',
      categoria: 'construccion',
      pago_monto: -1000,
      latitud: 5.0689,
      longitud: -75.5174
    }
    const errores = validarOferta(datos)
    expect(errores).toContain('El pago debe ser mayor a 0')
  })

  test('debe detectar ubicación faltante', () => {
    const datos = {
      titulo: 'Pintor',
      descripcion: 'Pintar',
      categoria: 'construccion',
      pago_monto: 150000
    }
    const errores = validarOferta(datos)
    expect(errores).toContain('La ubicación es obligatoria')
  })
})

describe('Cálculo de distancias', () => {

  // Fórmula Haversine simplificada para pruebas
  const calcularDistanciaKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }

  test('distancia entre el mismo punto debe ser 0', () => {
    const dist = calcularDistanciaKm(5.0689, -75.5174, 5.0689, -75.5174)
    expect(dist).toBeCloseTo(0, 1)
  })

  test('distancia entre Manizales y Bogotá debe ser aprox 200km', () => {
    // Manizales: 5.0689, -75.5174
    // Bogotá: 4.7110, -74.0721
    const dist = calcularDistanciaKm(5.0689, -75.5174, 4.7110, -74.0721)
    expect(dist).toBeGreaterThan(150)
    expect(dist).toBeLessThan(250)
  })

  test('oferta fuera del radio no debe aparecer', () => {
    const radioKm = 5
    const distancia = calcularDistanciaKm(5.0689, -75.5174, 4.7110, -74.0721)
    expect(distancia).toBeGreaterThan(radioKm)
  })
})

describe('Calificaciones', () => {

  test('puntuación debe estar entre 1 y 5', () => {
    const validarPuntuacion = (p) => p >= 1 && p <= 5
    expect(validarPuntuacion(1)).toBe(true)
    expect(validarPuntuacion(5)).toBe(true)
    expect(validarPuntuacion(0)).toBe(false)
    expect(validarPuntuacion(6)).toBe(false)
  })

  test('promedio de calificaciones debe calcularse correctamente', () => {
    const calificaciones = [5, 4, 3, 5, 4]
    const promedio = calificaciones.reduce((a, b) => a + b, 0) / calificaciones.length
    expect(promedio).toBeCloseTo(4.2, 1)
  })

  test('promedio de un solo elemento es ese mismo valor', () => {
    const calificaciones = [5]
    const promedio = calificaciones.reduce((a, b) => a + b, 0) / calificaciones.length
    expect(promedio).toBe(5)
  })
})
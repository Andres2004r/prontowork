import { useState, useEffect } from 'react'

export function useGeolocalizacion() {
  const [ubicacion, setUbicacion] = useState(null)
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    // Verificar si el navegador soporta geolocalización
    if (!navigator.geolocation) {
      // Usar ubicación por defecto sin llamar setState directamente
      setTimeout(() => {
        setError('Tu navegador no soporta geolocalización')
        setUbicacion({ latitud: 5.0689, longitud: -75.5174 })
        setCargando(false)
      }, 0)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUbicacion({
          latitud: position.coords.latitude,
          longitud: position.coords.longitude
        })
        setCargando(false)
      },
      // Renombramos _err con guión bajo para indicar que es intencional no usarlo
      () => {
        console.warn('Geolocalización no disponible, usando ubicación por defecto')
        setUbicacion({ latitud: 5.0689, longitud: -75.5174 })
        setCargando(false)
      }
    )
  }, [])

  return { ubicacion, error, cargando }
}
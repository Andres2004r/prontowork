import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function BannerConsentimiento() {
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Verificar después del primer render para evitar problemas de hidratación
    const timer = setTimeout(() => {
      try {
        const aceptado = localStorage.getItem('consentimiento_aceptado')
        if (!aceptado) setVisible(true)
      } catch {
        // Si localStorage falla, no mostrar el banner
      }
    }, 500) // Pequeño delay para que no interfiera con la carga inicial

    return () => clearTimeout(timer)
  }, [])

  const handleAceptar = () => {
    try {
      localStorage.setItem('consentimiento_aceptado', 'true')
      localStorage.setItem('consentimiento_fecha', new Date().toISOString())
    } catch {
      // Si falla, igual cerrar el banner
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white
                    p-4 shadow-lg"
         style={{ zIndex: 9999 }}>
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row
                      items-start sm:items-center gap-3">
        <p className="text-sm flex-1">
          🔒 Usamos tus datos para conectarte con oportunidades laborales.
          Al continuar aceptas nuestra{' '}
          <button
            onClick={() => navigate('/privacidad')}
            className="underline hover:text-primary-300 transition-colors"
          >
            política de privacidad (Ley 1581)
          </button>
        </p>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={() => navigate('/privacidad')}
            className="text-sm px-4 py-2 border border-white rounded-lg
                       hover:bg-white hover:text-gray-900 transition-colors"
          >
            Ver política
          </button>
          <button
            onClick={handleAceptar}
            className="text-sm px-4 py-2 bg-primary-600 hover:bg-primary-700
                       rounded-lg transition-colors font-medium"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  )
}
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotificaciones } from '../../hooks/useNotificaciones'

const formatearTiempo = (fecha) => {
  const ahora = new Date()
  const diff = ahora - new Date(fecha)
  const minutos = Math.floor(diff / 60000)
  const horas = Math.floor(minutos / 60)
  const dias = Math.floor(horas / 24)

  if (minutos < 1) return 'Ahora'
  if (minutos < 60) return `Hace ${minutos}m`
  if (horas < 24) return `Hace ${horas}h`
  return `Hace ${dias}d`
}

export default function PanelNotificaciones() {
  const navigate = useNavigate()
  const { notificaciones, noLeidas, marcarTodasLeidas, marcarLeida } = useNotificaciones()
  const [abierto, setAbierto] = useState(false)

  // Pedir permiso para notificaciones del navegador
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  const iconoTipo = {
    postulacion: '📨',
    aceptado:    '✅',
    mensaje:     '💬',
    calificacion:'⭐',
    sistema:     '🔔'
  }

  const handleClick = async (notificacion) => {
    await marcarLeida(notificacion.id)
    setAbierto(false)
    if (notificacion.url) {
      navigate(notificacion.url)
    }
  }

  return (
  <div className="relative z-[10000]">

      {/* Botón del campana */}
      <button
        onClick={() => setAbierto(!abierto)}
        className="relative p-2 text-gray-500 hover:text-gray-700 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
             fill="currentColor" className="w-5 h-5">
          <path fillRule="evenodd" d="M5.25 9a6.75 6.75 0 0113.5 0v.75c0 2.123.8 4.057 2.118 5.52a.75.75 0 01-.297 1.206c-1.544.57-3.16.99-4.831 1.243a3.75 3.75 0 11-7.48 0 24.585 24.585 0 01-4.831-1.244.75.75 0 01-.298-1.205A8.217 8.217 0 005.25 9.75V9zm4.502 8.9a2.25 2.25 0 104.496 0 25.057 25.057 0 01-4.496 0z" clipRule="evenodd" />
        </svg>

        {/* Badge contador */}
        {noLeidas > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white
                           text-xs rounded-full flex items-center justify-center
                           font-medium">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>

      {/* Panel desplegable */}
      {abierto && (
        <>
          {/* Overlay para cerrar */}
          <div
              className="fixed inset-0 z-[9999]"
              onClick={() => setAbierto(false)}
            />

          <div className="absolute right-0 top-10 w-80 bg-white rounded-2xl
                shadow-xl border border-gray-100 z-[10000] overflow-hidden">

            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3
                            border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">
                Notificaciones
                {noLeidas > 0 && (
                  <span className="ml-2 text-xs bg-red-100 text-red-600
                                   px-2 py-0.5 rounded-full">
                    {noLeidas} nuevas
                  </span>
                )}
              </h3>
              {noLeidas > 0 && (
                <button
                  onClick={marcarTodasLeidas}
                  className="text-xs text-primary-600 hover:underline"
                >
                  Marcar todas leídas
                </button>
              )}
            </div>

            {/* Lista */}
            <div className="max-h-96 overflow-y-auto">
              {notificaciones.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-3xl mb-2">🔔</p>
                  <p className="text-gray-400 text-sm">
                    No tienes notificaciones
                  </p>
                </div>
              ) : (
                notificaciones.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleClick(n)}
                    className={`w-full text-left px-4 py-3 border-b border-gray-50
                               hover:bg-gray-50 transition-colors ${
                      !n.leida ? 'bg-primary-50' : ''
                    }`}
                  >
                    <div className="flex gap-3 items-start">
                      <span className="text-xl flex-shrink-0">
                        {iconoTipo[n.tipo] || '🔔'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${
                          !n.leida
                            ? 'font-semibold text-gray-800'
                            : 'font-medium text-gray-600'
                        }`}>
                          {n.titulo}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                          {n.mensaje}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {formatearTiempo(n.created_at)}
                        </p>
                      </div>
                      {!n.leida && (
                        <div className="w-2 h-2 bg-primary-500 rounded-full
                                        flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>

          </div>
        </>
      )}
    </div>
  )
}
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { misPostulaciones } from '../../services/postulaciones.service'
import ChatWindow from '../../components/chat/ChatWindow'

export default function MisPostulaciones() {
 
  const navigate = useNavigate()

  const [postulaciones, setPostulaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [chatActivo, setChatActivo] = useState(null)

  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await misPostulaciones()
        setPostulaciones(datos.postulaciones)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const estadoConfig = {
    enviada:  { color: 'bg-yellow-100 text-yellow-700', label: '⏳ Enviada' },
    revisada: { color: 'bg-blue-100 text-blue-700',    label: '👁️ Revisada' },
    aceptada: { color: 'bg-green-100 text-green-700',  label: '✅ Aceptada' },
    rechazada:{ color: 'bg-red-100 text-red-600',      label: '❌ Rechazada' }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-500">←</button>
          <h1 className="text-lg font-semibold text-gray-800">Mis postulaciones</h1>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">

        {cargando ? (
          <p className="text-center text-gray-500 py-8">Cargando...</p>
        ) : postulaciones.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-gray-500 mb-4">Aún no te has postulado a ninguna oferta</p>
            <button
              onClick={() => navigate('/trabajador/dashboard')}
              className="btn-primary"
            >
              Buscar ofertas
            </button>
          </div>
        ) : (
          postulaciones.map((p) => {
            const config = estadoConfig[p.estado] || estadoConfig.enviada

            return (
              <div key={p.id}
                   className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">

                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-800 flex-1">
                    {p.oferta_titulo}
                  </h3>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ml-2 ${config.color}`}>
                    {config.label}
                  </span>
                </div>

                <div className="flex gap-2 mb-2 flex-wrap">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    💰 ${Number(p.pago_monto).toLocaleString()} / {p.pago_tipo}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    📍 {p.ciudad}
                  </span>
                </div>

                <p className="text-xs text-gray-400 mb-3">
                  Empleador: <span className="text-gray-600">{p.empleador_nombre}</span>
                </p>

                {/* Botón de chat — solo si fue aceptada */}
                {p.estado === 'aceptada' && p.contratacion_id && (
                  <button
                    onClick={() => setChatActivo({
                      contratacionId: p.contratacion_id,
                      receptorId: p.empleador_id,
                      receptorNombre: p.empleador_nombre
                    })}
                    className="w-full py-2 bg-primary-600 hover:bg-primary-700
                               text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    💬 Abrir chat con {p.empleador_nombre}
                  </button>
                )}

              </div>
            )
          })
        )}
      </div>

      {/* Chat modal */}
      {chatActivo && (
        <ChatWindow
          contratacionId={chatActivo.contratacionId}
          receptorId={chatActivo.receptorId}
          receptorNombre={chatActivo.receptorNombre}
          onCerrar={() => setChatActivo(null)}
        />
      )}

    </div>
  )
}
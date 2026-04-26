import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { candidatosOferta, responderPostulacion } from '../../services/postulaciones.service'
import ChatWindow from '../../components/chat/ChatWindow'

export default function Candidatos() {
  const { ofertaId } = useParams()
  const navigate = useNavigate()

  const [candidatos, setCandidatos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [chatActivo, setChatActivo] = useState(null)
  const [procesando, setProcesando] = useState(null)

  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await candidatosOferta(ofertaId)
        setCandidatos(datos.candidatos)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [ofertaId])

  const handleResponder = async (postulacionId, decision) => {
    setProcesando(postulacionId)
    try {
      await responderPostulacion(postulacionId, decision)
      // Actualizar el estado localmente sin recargar
      setCandidatos((prev) =>
        prev.map((c) =>
          c.id === postulacionId ? { ...c, estado: decision } : c
        )
      )
      // Si fue aceptado, recargar para obtener el contratacion_id
      if (decision === 'aceptada') {
        const datos = await candidatosOferta(ofertaId)
        setCandidatos(datos.candidatos)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setProcesando(null)
    }
  }

  const estadoConfig = {
    enviada:   { color: 'bg-yellow-100 text-yellow-700', label: '⏳ Pendiente' },
    revisada:  { color: 'bg-blue-100 text-blue-700',    label: '👁️ Revisada' },
    aceptada:  { color: 'bg-green-100 text-green-700',  label: '✅ Aceptado' },
    rechazada: { color: 'bg-red-100 text-red-600',      label: '❌ Rechazado' }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-500">←</button>
          <h1 className="text-lg font-semibold text-gray-800">
            Candidatos ({candidatos.length})
          </h1>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">

        {cargando ? (
          <p className="text-center text-gray-500 py-8">Cargando candidatos...</p>
        ) : candidatos.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <p className="text-4xl mb-3">👥</p>
            <p className="text-gray-500">Aún no hay candidatos para esta oferta</p>
          </div>
        ) : (
          candidatos.map((c) => {
            const config = estadoConfig[c.estado] || estadoConfig.enviada

            return (
              <div key={c.id}
                   className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">

                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100
                                    flex items-center justify-center text-lg">
                      👷
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {c.trabajador_nombre}
                      </h3>
                      <p className="text-xs text-gray-400">
                        ⭐ {c.calificacion_prom || '0.00'} · {c.total_trabajos || 0} trabajos
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${config.color}`}>
                    {config.label}
                  </span>
                </div>

                {/* Habilidades */}
                {c.habilidades && c.habilidades.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {c.habilidades.map((h, i) => (
                      <span key={i}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {h}
                      </span>
                    ))}
                  </div>
                )}

                {/* Mensaje de postulación */}
                {c.mensaje && (
                  <p className="text-sm text-gray-600 mb-3 bg-gray-50
                                rounded-lg p-3 italic">
                    "{c.mensaje}"
                  </p>
                )}

                {/* Botones de acción */}
                {c.estado === 'enviada' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleResponder(c.id, 'rechazada')}
                      disabled={procesando === c.id}
                      className="flex-1 py-2 border border-red-200 text-red-500
                                 hover:bg-red-50 rounded-lg text-sm transition-colors"
                    >
                      ✕ Rechazar
                    </button>
                    <button
                      onClick={() => handleResponder(c.id, 'aceptada')}
                      disabled={procesando === c.id}
                      className="flex-1 py-2 bg-primary-600 hover:bg-primary-700
                                 text-white rounded-lg text-sm transition-colors"
                    >
                      ✓ Aceptar
                    </button>
                  </div>
                )}

                {/* Botón chat — solo si fue aceptado */}
                {c.estado === 'aceptada' && c.contratacion_id && (
                  <button
                    onClick={() => setChatActivo({
                      contratacionId: c.contratacion_id,
                      receptorId: c.trabajador_id,
                      receptorNombre: c.trabajador_nombre
                    })}
                    className="w-full py-2 bg-primary-600 hover:bg-primary-700
                               text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    💬 Chatear con {c.trabajador_nombre}
                  </button>
                )}

              </div>
            )
          })
        )}
      </div>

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
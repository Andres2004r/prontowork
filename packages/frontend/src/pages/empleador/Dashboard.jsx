import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { misOfertas, cambiarEstado, eliminarOferta, duplicarOferta } from '../../services/ofertas.service'
import PanelNotificaciones from '../../components/common/PanelNotificaciones'
export default function DashboardEmpleador() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()

  const [ofertas, setOfertas] = useState([])
  const [cargando, setCargando] = useState(true)

  const cargarOfertas = async () => {
  try {
    const datos = await misOfertas()
    setOfertas(datos.ofertas)
  } catch (error) {
    console.error('Error cargando ofertas:', error)
  } finally {
    setCargando(false)
  }
}

useEffect(() => {
  const timer = setTimeout(() => {
    cargarOfertas()
  }, 0)
  return () => clearTimeout(timer)

}, [])

  const handleCambiarEstado = async (id, estado) => {
    try {
      await cambiarEstado(id, estado)
      cargarOfertas()
    } catch (error) {
      console.error('Error cambiando estado:', error)
    }
  }

  const estadoColor = {
    publicada:  'bg-green-100 text-green-700',
    borrador:   'bg-gray-100 text-gray-600',
    en_curso:   'bg-blue-100 text-blue-700',
    completada: 'bg-purple-100 text-purple-700',
    cancelada:  'bg-red-100 text-red-600',
  }
const handleEliminar = async (id) => {
  if (!window.confirm('¿Estás seguro de que quieres eliminar esta oferta?')) return
  try {
    await eliminarOferta(id)
    cargarOfertas()
  } catch (error) {
    alert(error.response?.data?.error || 'Error al eliminar')
  }
}

const handleDuplicar = async (id) => {
  try {
    await duplicarOferta(id)
    cargarOfertas()
    alert('Oferta duplicada como borrador')
  } catch (error) {
    alert(error.response?.data?.error || 'Error al duplicar')
  }
}
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-lg font-bold text-primary-600">ProntoWork</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{usuario?.nombre}</span>
             <PanelNotificaciones />
            <button
              onClick={() => navigate('/perfil')}
              className="text-sm text-primary-600 hover:underline"
            >
              Mi perfil
            </button>
            <button
              onClick={() => navigate('/mis-contrataciones')}
              className="text-sm text-primary-600 hover:underline"
             >
              Mis contrataciones
            </button>
            <button
              onClick={() => { cerrarSesion(); navigate('/login') }}
              className="text-sm text-red-500 hover:underline"
            >
              Salir
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">

        {/* Header con botón de publicar */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Mis ofertas</h2>
            <p className="text-sm text-gray-500">
              {cargando ? 'Cargando...' : `${ofertas.length} ofertas publicadas`}
            </p>
          </div>
          <button
            onClick={() => navigate('/empleador/publicar-oferta')}
            className="bg-primary-600 hover:bg-primary-700 text-white
                       px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Publicar oferta
          </button>
        </div>

        {/* Lista de ofertas */}
        {cargando ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Cargando tus ofertas...</p>
          </div>
        ) : ofertas.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-gray-500 mb-4">Aún no tienes ofertas publicadas</p>
            <button
              onClick={() => navigate('/empleador/publicar-oferta')}
              className="btn-primary"
            >
              Publicar primera oferta
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {ofertas.map((oferta) => (
              <div key={oferta.id}
                   className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">

                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-800">{oferta.titulo}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${estadoColor[oferta.estado]}`}>
                    {oferta.estado}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    💰 ${Number(oferta.pago_monto).toLocaleString()} / {oferta.pago_tipo}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    📍 {oferta.ciudad}
                  </span>
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                    👥 {oferta.total_postulaciones} postulaciones
                  </span>
                </div>

                
               {/* Acciones */}
                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={() => navigate(`/empleador/candidatos/${oferta.id}`)}
                    className="text-xs text-primary-600 hover:underline"
                  >
                    Ver candidatos ({oferta.total_postulaciones})
                  </button>

                  <button
                    onClick={() => navigate(`/empleador/editar-oferta/${oferta.id}`)}
                    className="text-xs text-blue-500 hover:underline"
                  >
                    ✏️ Editar
                  </button>

                  <button
                    onClick={() => handleDuplicar(oferta.id)}
                    className="text-xs text-gray-500 hover:underline"
                  >
                    📋 Duplicar
                  </button>

                  {oferta.estado === 'publicada' && (
                    <button
                      onClick={() => handleCambiarEstado(oferta.id, 'cancelada')}
                      className="text-xs text-orange-500 hover:underline"
                    >
                      ⏸ Pausar
                    </button>
                  )}

                  {oferta.estado === 'cancelada' && (
                    <button
                      onClick={() => handleCambiarEstado(oferta.id, 'publicada')}
                      className="text-xs text-primary-600 hover:underline"
                    >
                      ▶ Reactivar
                    </button>
                  )}

                  {['borrador', 'cancelada'].includes(oferta.estado) && (
                    <button
                      onClick={() => handleEliminar(oferta.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      🗑️ Eliminar
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
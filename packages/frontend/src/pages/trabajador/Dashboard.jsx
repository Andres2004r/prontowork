import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { useGeolocalizacion } from '../../hooks/useGeolocalizacion'
import { buscarOfertas } from '../../services/ofertas.service'
import MapaOfertas from '../../components/mapa/MapaOfertas'
import OfertaCard from '../../components/ofertas/OfertaCard'
import { postularse } from '../../services/postulaciones.service'
import PanelNotificaciones from '../../components/common/PanelNotificaciones'

  function PostularseBoton({ oferta, onExito }) {
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState(false)

  const handlePostular = async () => {
    setCargando(true)
    setError('')
    try {
      await postularse(oferta.id, mensaje)
      setExito(true)
      setTimeout(() => {
        onExito()
      }, 1500)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al postularse')
    } finally {
      setCargando(false)
    }
  }

  if (exito) {
    return (
      <div className="bg-green-50 border border-green-200 text-green-700
                      px-4 py-3 rounded-lg text-center">
         ¡Te postulaste exitosamente!
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <textarea
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        placeholder="Mensaje opcional para el empleador..."
        className="input-base resize-none"
        rows={2}
        autoComplete="off"
      />
      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}
      <button
        onClick={handlePostular}
        disabled={cargando}
        className="btn-primary"
      >
        {cargando ? 'Enviando...' : 'Postularme a esta oferta'}
      </button>
    </div>
  )
}



export default function DashboardTrabajador() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const { ubicacion, cargando: cargandoUbicacion } = useGeolocalizacion()

  const [ofertas, setOfertas] = useState([])
  const [, setCargandoOfertas] = useState(false)
  const [ofertaSeleccionada, setOfertaSeleccionada] = useState(null)
  const [filtroCategoria, setFiltroCategoria] = useState('todas')
  const [filtroRadio, setFiltroRadio] = useState(5000)
  const [vista, setVista] = useState('mapa') // 'mapa' o 'lista'

  // Buscar ofertas cuando tengamos la ubicación
 // Después — cargarOfertas primero, luego useEffect
const cargarOfertas = async () => {
  if (!ubicacion) return
  // Quitamos setCargandoOfertas(true) al inicio para no borrar
  // las ofertas anteriores mientras carga las nuevas
  try {
    const datos = await buscarOfertas({
      latitud: ubicacion.latitud,
      longitud: ubicacion.longitud,
      radio: filtroRadio,
      categoria: filtroCategoria
    })
    setOfertas(datos.ofertas)
  } catch (error) {
    console.error('Error cargando ofertas:', error)
  } finally {
    setCargandoOfertas(false)
  }
}

// Después
useEffect(() => {
  const timer = setTimeout(() => {
    cargarOfertas()
  }, 0)
  return () => clearTimeout(timer)
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [ubicacion, filtroCategoria, filtroRadio])

  const handleCerrarSesion = () => {
    cerrarSesion()
    navigate('/login')
  }

  const categorias = [
    { valor: 'todas', label: 'Todas' },
    { valor: 'limpieza', label: '🧹 Limpieza' },
    { valor: 'construccion', label: '🏗️ Construcción' },
    { valor: 'domicilios', label: '🛵 Domicilios' },
    { valor: 'cuidado', label: '🤝 Cuidado' },
    { valor: 'eventos', label: '🎉 Eventos' },
    { valor: 'carga', label: '📦 Carga' },
    { valor: 'tecnologia', label: '💻 Tecnología' },
    { valor: 'educacion', label: '📚 Educación' },
  ]

  

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-lg font-bold text-primary-600">ProntoWork</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Hola, {usuario?.nombre}</span>
            <PanelNotificaciones />  {/* ← agregar aquí */}
            <button
              onClick={() => navigate('/trabajador/mis-postulaciones')}
              className="text-sm text-primary-600 hover:underline"
             >
              Mis postulaciones
            </button>
            <button
              onClick={() => navigate('/mis-contrataciones')}
              className="text-sm text-primary-600 hover:underline"
             >
              Mis trabajos
            </button>
            <button
              onClick={() => navigate('/perfil')}
              className="text-sm text-primary-600 hover:underline"
             >
              Mi perfil
            </button>
            <button
              onClick={handleCerrarSesion}
              className="text-sm text-red-500 hover:underline"
            >
              Salir
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">

        {/* Filtros */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {categorias.map((cat) => (
              <button
                key={cat.valor}
                onClick={() => setFiltroCategoria(cat.valor)}
                className={`text-sm px-3 py-1.5 rounded-full transition-colors ${
                  filtroCategoria === cat.valor
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Filtro de radio */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Radio:</span>
            {[5000, 10000, 20000, 50000].map((r) => (
              <button
                key={r}
                onClick={() => setFiltroRadio(r)}
                className={`text-sm px-3 py-1 rounded-full transition-colors ${
                  filtroRadio === r
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {r / 1000}km
              </button>
            ))}
          </div>
        </div>

        {/* Toggle vista mapa/lista */}
       <div className="flex gap-2">
          <button
            onClick={() => setVista('mapa')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              vista === 'mapa'
                ? 'bg-primary-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600'
            }`}
          >
            🗺️ Mapa
          </button>
          
          <button
            onClick={() => setVista('lista')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              vista === 'lista'
                ? 'bg-primary-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600'
            }`}
          >
            📋 Lista ({Array.isArray(ofertas) ? ofertas.length : 0})
          </button>
         </div>

         {/* Estado de carga */}
         {cargandoUbicacion && (
           <div className="text-center py-8">
            <p className="text-gray-500">Obteniendo tu ubicación...</p>
           </div>
        )}

        {/* Vista mapa */}
        {vista === 'mapa' && ubicacion && (
          <div>
            <MapaOfertas
              ubicacion={ubicacion}
              ofertas={ofertas}
              onOfertaClick={setOfertaSeleccionada}
            />
            {ofertas.length === 0 && (
              <p className="text-center text-gray-400 mt-4">
                No hay ofertas en este radio. Intenta aumentar la distancia.
              </p>
            )}
          </div>
        )}

        {/* Vista lista */}
        {vista === 'lista' && (
          <div className="space-y-3">
            {ofertas.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400">
                  No hay ofertas en este radio. Intenta aumentar la distancia.
                </p>
              </div>
            ) : (
              ofertas.map((oferta) => (
                <OfertaCard
                  key={oferta.id}
                  oferta={oferta}
                  onVerDetalle={setOfertaSeleccionada}
                  onPostular={(oferta) => setOfertaSeleccionada(oferta)}

                />
              ))
            )}
          </div>
        )}

        {/* Panel de detalle de oferta seleccionada */}
        {ofertaSeleccionada && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center p-4"
            style={{ zIndex: 9999 }}>
              
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4"
              style={{ zIndex: 10000 }}>
              <div className="flex justify-between items-start">
                <h2 className="text-lg font-semibold text-gray-800 flex-1">
                  {ofertaSeleccionada.titulo}
                </h2>
               <button
                onClick={(e) => {
                  e.stopPropagation()
                  setOfertaSeleccionada(null)
                }}
                className="text-gray-400 hover:text-gray-600 ml-4 text-xl"
              >
                ✕
              </button>
              </div>

              <p className="text-gray-600">{ofertaSeleccionada.descripcion}</p>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-primary-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Pago</p>
                  <p className="font-semibold text-primary-700">
                    ${Number(ofertaSeleccionada.pago_monto).toLocaleString()}
                    <span className="font-normal text-sm"> / {ofertaSeleccionada.pago_tipo}</span>
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Duración</p>
                  <p className="font-semibold text-gray-700">
                    {ofertaSeleccionada.duracion_horas || '—'} horas
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Distancia</p>
                  <p className="font-semibold text-gray-700">
                    {ofertaSeleccionada.distancia_km} km
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Empleador</p>
                  <p className="font-semibold text-gray-700">
                    {ofertaSeleccionada.empleador_nombre}
                  </p>
                </div>
              </div>

             <PostularseBoton
                oferta={ofertaSeleccionada}
                onExito={() => setOfertaSeleccionada(null)}
              />
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
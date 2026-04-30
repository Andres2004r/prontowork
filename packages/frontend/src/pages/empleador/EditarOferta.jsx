import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { detalleOferta, editarOferta } from '../../services/ofertas.service'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function SelectorUbicacion({ onUbicacionSeleccionada }) {
  useMapEvents({
    click(e) {
      onUbicacionSeleccionada({
        latitud: e.latlng.lat,
        longitud: e.latlng.lng
      })
    }
  })
  return null
}

export default function EditarOferta() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [form, setForm] = useState(null)
  const [ubicacion, setUbicacion] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await detalleOferta(id)
        setForm({
          titulo: datos.titulo,
          descripcion: datos.descripcion,
          categoria: datos.categoria,
          pago_monto: datos.pago_monto,
          pago_tipo: datos.pago_tipo,
          direccion: datos.direccion || '',
          ciudad: datos.ciudad || '',
          duracion_horas: datos.duracion_horas || '',
          personas_requeridas: datos.personas_requeridas || 1
        })
        if (datos.latitud && datos.longitud) {
          setUbicacion({
            latitud: datos.latitud,
            longitud: datos.longitud
          })
        }
      } catch (err) {
         console.error(err); // Registrar el error real
        setError('Error al cargar la oferta')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [id])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleGuardar = async (e) => {
    e.preventDefault()
    setError('')
    setGuardando(true)

    try {
      await editarOferta(id, {
        ...form,
        pago_monto: parseFloat(form.pago_monto),
        duracion_horas: parseInt(form.duracion_horas) || null,
        personas_requeridas: parseInt(form.personas_requeridas),
        latitud: ubicacion?.latitud,
        longitud: ubicacion?.longitud
      })
      navigate('/empleador/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar los cambios')
    } finally {
      setGuardando(false)
    }
  }

  const categorias = [
    { valor: 'limpieza', label: '🧹 Limpieza' },
    { valor: 'construccion', label: '🏗️ Construcción' },
    { valor: 'domicilios', label: '🛵 Domicilios' },
    { valor: 'cuidado', label: '🤝 Cuidado' },
    { valor: 'eventos', label: '🎉 Eventos' },
    { valor: 'carga', label: '📦 Carga' },
    { valor: 'tecnologia', label: '💻 Tecnología' },
    { valor: 'educacion', label: '📚 Educación' },
    { valor: 'otro', label: '💼 Otro' },
  ]

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando oferta...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-500">←</button>
          <h1 className="text-lg font-semibold text-gray-800">Editar oferta</h1>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-4">
        <form onSubmit={handleGuardar} className="space-y-4">

          {/* Título */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título
            </label>
            <input
              name="titulo"
              value={form.titulo}
              onChange={handleChange}
              className="input-base"
              required
              autoComplete="off"
            />
          </div>

          {/* Categoría */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoría
            </label>
            <div className="grid grid-cols-3 gap-2">
              {categorias.map((cat) => (
                <button
                  key={cat.valor}
                  type="button"
                  onClick={() => setForm({ ...form, categoria: cat.valor })}
                  className={`p-2 rounded-lg border text-sm transition-colors ${
                    form.categoria === cat.valor
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Descripción */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              className="input-base resize-none"
              rows={3}
              required
              autoComplete="off"
            />
          </div>

          {/* Pago */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pago
            </label>
            <div className="flex gap-3">
              <input
                type="number"
                name="pago_monto"
                value={form.pago_monto}
                onChange={handleChange}
                className="input-base flex-1"
                placeholder="Monto en pesos"
                min={0}
                required
              />
              <select
                name="pago_tipo"
                value={form.pago_tipo}
                onChange={handleChange}
                className="input-base w-32"
              >
                <option value="hora">Por hora</option>
                <option value="dia">Por día</option>
                <option value="tarea">Por tarea</option>
              </select>
            </div>
          </div>

          {/* Duración y personas */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duración (horas)
                </label>
                <input
                  type="number"
                  name="duracion_horas"
                  value={form.duracion_horas}
                  onChange={handleChange}
                  className="input-base"
                  min={1}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Personas requeridas
                </label>
                <input
                  type="number"
                  name="personas_requeridas"
                  value={form.personas_requeridas}
                  onChange={handleChange}
                  className="input-base"
                  min={1}
                  max={50}
                />
              </div>
            </div>
          </div>

          {/* Ubicación */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ubicación
            </label>
            <p className="text-xs text-gray-400 mb-3">
              Haz clic en el mapa para cambiar la ubicación
            </p>
            <MapContainer
              center={ubicacion
                ? [ubicacion.latitud, ubicacion.longitud]
                : [5.0689, -75.5174]}
              zoom={14}
              style={{ height: '200px', borderRadius: '8px' }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <SelectorUbicacion onUbicacionSeleccionada={setUbicacion} />
              {ubicacion && (
                <Marker position={[ubicacion.latitud, ubicacion.longitud]} />
              )}
            </MapContainer>

            <input
              name="direccion"
              value={form.direccion}
              onChange={handleChange}
              className="input-base mt-3"
              placeholder="Dirección exacta"
              autoComplete="off"
            />
            <input
              name="ciudad"
              value={form.ciudad}
              onChange={handleChange}
              className="input-base mt-3"
              placeholder="Ciudad"
              autoComplete="off"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600
                            px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={guardando}
            className="btn-primary"
          >
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </button>

        </form>
      </div>
    </div>
  )
}
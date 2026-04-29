import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { obtenerPerfil, actualizarPerfil } from '../services/auth.service'
import SubirFotoPerfil from '../components/perfil/SubirFotoPerfil'

export default function Perfil() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()

  const [perfil, setPerfil] = useState(null)
  const [editando, setEditando] = useState(false)
  const [form, setForm] = useState({})
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  

  // Cargar el perfil al abrir la pantalla
  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await obtenerPerfil()
        setPerfil(datos)
        setForm(datos)
      } catch {
        setError('No se pudo cargar el perfil')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleGuardar = async () => {
    setGuardando(true)
    setError('')
    try {
      const actualizado = await actualizarPerfil(form)
      setPerfil(actualizado.perfil)
      setEditando(false)
      setMensaje('Perfil actualizado correctamente ✅')
      setTimeout(() => setMensaje(''), 3000)
    } catch {
      setError('Error al guardar los cambios')
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando perfil...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            ← Volver
          </button>
          <button
            onClick={() => { cerrarSesion(); navigate('/login') }}
            className="text-sm text-red-500 hover:underline"
          >
            Cerrar sesión
          </button>
        </div>

        {/* Tarjeta de perfil */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

          {/* Avatar y nombre */}
          <div className="flex items-center gap-4 mb-6">
            <SubirFotoPerfil
              fotoActual={perfil?.foto_url}
              onExito={(nuevaUrl) => {
                setPerfil({ ...perfil, foto_url: nuevaUrl })
              }}
            />
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                {perfil?.nombre}
              </h2>
             <span className={`text-xs px-2 py-1 rounded-full font-medium ${
              perfil?.tipo === 'trabajador'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-blue-100 text-blue-700'
            }`}>
              {perfil?.tipo === 'trabajador' ? 'Trabajador' : 'Empleador'}
            </span>
            </div>
          </div>

          {/* Mensajes de éxito o error */}
          {mensaje && (
            <div className="bg-green-50 border border-green-200 text-green-700 
                            px-4 py-3 rounded-lg text-sm mb-4">
              {mensaje}
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 
                            px-4 py-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}

          {/* Campos del perfil */}
          <div className="space-y-4">

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Correo electrónico
              </label>
              <p className="text-gray-800">{perfil?.email || 'No registrado'}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Teléfono
              </label>
              <p className="text-gray-800">{perfil?.telefono}</p>
            </div>

          <div>
  <label className="block text-sm font-medium text-gray-500 mb-1">
    Ciudad
  </label>
  {editando ? (
    <input
      name="ciudad"
      value={form.ciudad || ''}
      onChange={handleChange}
      className="input-base"
      placeholder="Ej: Manizales"
      autoComplete="off"
    />
  ) : (
    <p className="text-gray-800">{perfil?.ciudad || 'No especificada'}</p>
  )}
</div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Descripción
              </label>
              {editando ? (
                <textarea
                  name="descripcion"
                  value={form.descripcion || ''}
                  onChange={handleChange}
                  className="input-base resize-none"
                  rows={3}
                  placeholder="Cuéntanos sobre ti..."
                  autoComplete="off"
                />
              ) : (
                <p className="text-gray-800">{perfil?.descripcion || 'Sin descripción'}</p>
              )}
            </div>

            {/* Campos exclusivos del trabajador */}
            {usuario?.tipo === 'trabajador' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Años de experiencia
                  </label>
                  {editando ? (
                    <input
                      type="number"
                      name="experiencia_anios"
                      value={form.experiencia_anios || 0}
                      onChange={handleChange}
                      className="input-base"
                      min={0}
                      max={50}
                      autoComplete="off"
                    />
                  ) : (
                    <p className="text-gray-800">
                      {perfil?.experiencia_anios || 0} años
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Disponible para trabajar
                  </label>
                  {editando ? (
                    <select
                      name="disponible"
                      value={form.disponible}
                      onChange={handleChange}
                      className="input-base"
                    >
                      <option value={true}>Sí, estoy disponible</option>
                      <option value={false}>No, por ahora no</option>
                    </select>
                  ) : (
                    <span className={`text-sm px-2 py-1 rounded-full font-medium ${
                      perfil?.disponible
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {perfil?.disponible ? '✅ Disponible' : '⏸ No disponible'}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Calificación promedio
                  </label>
                  <p className="text-gray-800">
                    ⭐ {perfil?.calificacion_prom || '0.00'} / 5.00
                    <span className="text-gray-400 text-sm ml-2">
                      ({perfil?.total_trabajos || 0} trabajos)
                    </span>
                  </p>
                </div>
                {/* Verificación de identidad */}
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Verificación de identidad
                    </label>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                        perfil?.verificado === 'verificado'
                          ? 'bg-green-100 text-green-700'
                          : perfil?.verificado === 'pendiente'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {perfil?.verificado === 'verificado' && '✅ Verificado'}
                        {perfil?.verificado === 'pendiente' && '⏳ En revisión'}
                        {perfil?.verificado === 'rechazado' && '❌ Rechazado'}
                        {(!perfil?.verificado || perfil?.verificado === 'pendiente' && !perfil?.cedula_numero) && '⚠️ Sin verificar'}
                      </span>
                      {perfil?.verificado !== 'verificado' && (
                        <button
                          onClick={() => navigate('/verificacion')}
                          className="text-sm text-primary-600 hover:underline"
                        >
                          Verificar identidad →
                        </button>
                      )}
                    </div>
                  </div>
              </>
            )}

            {/* Campos exclusivos del empleador */}
            {usuario?.tipo === 'empleador' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Empresa
                  </label>
                  {editando ? (
                    <input
                      name="empresa_nombre"
                      value={form.empresa_nombre || ''}
                      onChange={handleChange}
                      className="input-base"
                      placeholder="Nombre de la empresa (opcional)"
                      autoComplete="off"
                    />
                  ) : (
                    <p className="text-gray-800">
                      {perfil?.empresa_nombre || 'No especificada'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Calificación promedio
                  </label>
                  <p className="text-gray-800">
                    ⭐ {perfil?.calificacion_prom || '0.00'} / 5.00
                    <span className="text-gray-400 text-sm ml-2">
                      ({perfil?.total_contrataciones || 0} contrataciones)
                    </span>
                  </p>
                </div>
              </>
            )}

          </div>

          {/* Botones de acción */}
          <div className="mt-6">
            {editando ? (
              <div className="flex gap-3">
                <button
                  onClick={() => setEditando(false)}
                  className="btn-secondary"
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleGuardar}
                  className="btn-primary"
                  disabled={guardando}
                >
                  {guardando ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setEditando(true)}
                className="btn-primary"
              >
                Editar perfil
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function Verificacion() {
  
  const navigate = useNavigate()

  const [estado, setEstado] = useState(null)
  const [form, setForm] = useState({
    cedula_numero: '',
    cedula_foto_url: '',
    selfie_url: ''
  })
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

 // Después
const cargarEstado = async () => {
  try {
    const response = await api.get('/kyc/estado')
    setEstado(response.data)
  } catch (err) {
    console.error('Error cargando estado KYC:', err)
  } finally {
    setCargando(false)
  }
}

useEffect(() => {
  const timer = setTimeout(() => {
    cargarEstado()
  }, 0)
  return () => clearTimeout(timer)
}, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')

    if (!form.cedula_numero || !form.cedula_foto_url) {
      return setError('El número de cédula y la foto son obligatorios')
    }

    setEnviando(true)
    try {
      const response = await api.post('/kyc/solicitar', form)
      setMensaje(response.data.mensaje)
      cargarEstado()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar la solicitud')
    } finally {
      setEnviando(false)
    }
  }

  const estadoConfig = {
    pendiente:   { color: 'bg-yellow-100 text-yellow-700', icon: '⏳', label: 'En revisión' },
    verificado:  { color: 'bg-green-100 text-green-700',  icon: '✅', label: 'Verificado' },
    rechazado:   { color: 'bg-red-100 text-red-600',      icon: '❌', label: 'Rechazado' }
  }

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-500">←</button>
          <h1 className="text-lg font-semibold text-gray-800">
            Verificación de identidad
          </h1>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Estado actual */}
        {estado && (
          <div className={`rounded-xl p-4 ${
            estadoConfig[estado.verificado]?.color || 'bg-gray-100 text-gray-600'
          }`}>
            <p className="font-medium">
              {estadoConfig[estado.verificado]?.icon || 'ℹ️'}{' '}
              Estado: {estadoConfig[estado.verificado]?.label || 'Sin verificar'}
            </p>
            {estado.verificado === 'verificado' && (
              <p className="text-sm mt-1">
                Tu identidad ha sido verificada. Los empleadores pueden confiar en tu perfil.
              </p>
            )}
            {estado.verificado === 'rechazado' && (
              <p className="text-sm mt-1">
                Tus documentos fueron rechazados. Por favor envía nuevamente con mejor calidad.
              </p>
            )}
          </div>
        )}

        {/* Qué es la verificación */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <h2 className="font-semibold text-gray-800 mb-2">
            ¿Por qué verificar tu identidad?
          </h2>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex gap-2">
              <span>🔒</span>
              <span>Genera confianza con los empleadores</span>
            </li>
            <li className="flex gap-2">
              <span>✅</span>
              <span>Tu perfil aparece con insignia de verificado</span>
            </li>
            <li className="flex gap-2">
              <span>🛡️</span>
              <span>Protege a toda la comunidad de fraudes</span>
            </li>
          </ul>
        </div>

        {/* Formulario — solo si no está verificado */}
        {estado?.verificado !== 'verificado' && (
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h2 className="font-semibold text-gray-800 mb-4">
              Enviar documentos
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número de cédula
                </label>
                <input
                  type="text"
                  value={form.cedula_numero}
                  onChange={(e) => setForm({ ...form, cedula_numero: e.target.value })}
                  className="input-base"
                  placeholder="Ej: 1234567890"
                  autoComplete="off"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL de foto de cédula
                </label>
                <input
                  type="url"
                  value={form.cedula_foto_url}
                  onChange={(e) => setForm({ ...form, cedula_foto_url: e.target.value })}
                  className="input-base"
                  placeholder="https://... (sube la foto a Cloudinary o Drive)"
                  autoComplete="off"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Sube la foto de tu cédula a Google Drive o Cloudinary y pega el enlace aquí.
                  En la versión final se habilitará subida directa de archivos.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL de selfie sosteniendo la cédula{' '}
                  <span className="text-gray-400">(opcional)</span>
                </label>
                <input
                  type="url"
                  value={form.selfie_url}
                  onChange={(e) => setForm({ ...form, selfie_url: e.target.value })}
                  className="input-base"
                  placeholder="https://..."
                  autoComplete="off"
                />
              </div>

              {/* Consentimiento Ley 1581 */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-xs text-blue-700">
                  🔒 <strong>Protección de datos (Ley 1581/2012):</strong> Tu información
                  personal será usada únicamente para verificar tu identidad y no será
                  compartida con terceros. Tienes derecho a solicitar su eliminación
                  en cualquier momento escribiendo a privacidad@prontowork.co
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600
                                px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {mensaje && (
                <div className="bg-green-50 border border-green-200 text-green-700
                                px-4 py-3 rounded-lg text-sm">
                  {mensaje}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="btn-primary"
              >
                {enviando ? 'Enviando documentos...' : 'Enviar para verificación'}
              </button>

            </form>
          </div>
        )}

      </div>
    </div>
  )
}
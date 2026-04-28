import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { login } from '../../services/auth.service'

export default function LoginAdmin() {
  const navigate = useNavigate()
  const { guardarSesion } = useAuth()

  const [form, setForm] = useState({ identificador: '', password: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      const datos = await login(form.identificador, form.password)

      // Verificar que sea admin
      if (datos.usuario.tipo !== 'admin') {
        setError('Acceso denegado — esta área es solo para administradores')
        setCargando(false)
        return
      }

      guardarSesion(datos.token, datos.usuario)
      navigate('/admin')

    } catch (err) {
      setError(err.response?.data?.error || 'Credenciales incorrectas')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">ProntoWork</h1>
          <p className="text-gray-400 mt-2">Panel de administración</p>
        </div>

        <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-6">
            Acceso restringido
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Correo del administrador
              </label>
              <input
                type="email"
                value={form.identificador}
                onChange={(e) => setForm({ ...form, identificador: e.target.value })}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600
                           rounded-lg text-white placeholder-gray-400
                           focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="admin@prontowork.co"
                autoComplete="off"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600
                           rounded-lg text-white placeholder-gray-400
                           focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Contraseña de administrador"
                autoComplete="off"
                required
              />
            </div>

            {error && (
              <div className="bg-red-900 border border-red-700 text-red-300
                              px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700
                         text-white font-semibold rounded-lg transition-colors
                         disabled:opacity-50"
            >
              {cargando ? 'Verificando...' : 'Ingresar al panel'}
            </button>

          </form>

          <p className="mt-4 text-center text-xs text-gray-500">
            ¿Eres usuario normal?{' '}
            <a href="/login" className="text-primary-400 hover:underline">
              Ir al login principal
            </a>
          </p>
        </div>

      </div>
    </div>
  )
}
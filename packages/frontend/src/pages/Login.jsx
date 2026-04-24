import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { login } from '../services/auth.service'

export default function Login() {
  const navigate = useNavigate()
  const { guardarSesion } = useAuth()

  // Estado del formulario
  const [form, setForm] = useState({
    identificador: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  // Actualizar el campo que cambió sin afectar los demás
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('') // Limpiar error al escribir
  }

  const handleSubmit = async (e) => {
    e.preventDefault() // Evitar que la página se recargue
    setError('')
    setCargando(true)

    try {
      const datos = await login(form.identificador, form.password)

      // Guardar token y usuario en el contexto y localStorage
      guardarSesion(datos.token, datos.usuario)

      // Redirigir según el tipo de usuario
      if (datos.usuario.tipo === 'trabajador') {
        navigate('/trabajador/dashboard')
      } else {
        navigate('/empleador/dashboard')
      }

    } catch (err) {
      // Mostrar el mensaje de error que viene del backend
      setError(err.response?.data?.error || 'Error al iniciar sesión')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">

        {/* Logo y título */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-600">ProntoWork</h1>
          <p className="text-gray-500 mt-2">Conectamos trabajo con oportunidad</p>
        </div>

        {/* Tarjeta del formulario */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Iniciar sesión
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Campo email o teléfono */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Correo o teléfono
              </label>
              <input
                type="text"
                name="identificador"
                value={form.identificador}
                onChange={handleChange}
                placeholder="ejemplo@correo.com o 3001234567"
                className="input-base"
                required
              />
            </div>

            {/* Campo contraseña */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Mínimo 8 caracteres"
                className="input-base"
                required
              />
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 
                              px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Botón de login */}
            <button
              type="submit"
              disabled={cargando}
              className="btn-primary mt-2"
            >
              {cargando ? 'Ingresando...' : 'Ingresar'}
            </button>

          </form>

          {/* Links adicionales */}
          <div className="mt-6 space-y-3 text-center">
            <Link
              to="/recuperar-password"
              className="block text-sm text-primary-600 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
            <p className="text-sm text-gray-500">
              ¿No tienes cuenta?{' '}
              <Link to="/registro" className="text-primary-600 font-medium hover:underline">
                Regístrate gratis
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
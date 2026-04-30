import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { registrar } from '../services/auth.service'

export default function Registro() {
  const navigate = useNavigate()
  const { guardarSesion } = useAuth()

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    password: '',
    confirmarPassword: '',
    tipo: ''  // 'trabajador' o 'empleador'
  })

  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }
   const [consentimientoAceptado, setConsentimientoAceptado] = useState(false)
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validaciones en el frontend antes de llamar al backend
    if (!form.tipo) {
      return setError('Selecciona si eres Trabajador o Empleador')
    }

    if (form.password !== form.confirmarPassword) {
      return setError('Las contraseñas no coinciden')
    }

    if (form.password.length < 8) {
      return setError('La contraseña debe tener mínimo 8 caracteres')
    }
    if (!consentimientoAceptado) {
      return setError('Debes aceptar la política de privacidad para registrarte')
    }
    setCargando(true)

    try {
      const datos = await registrar({
        nombre: form.nombre,
        email: form.email,
        telefono: form.telefono,
        password: form.password,
        tipo: form.tipo
      })

     guardarSesion(datos.token, datos.usuario)

      // Guardar consentimiento aceptado al registrarse
      localStorage.setItem('consentimiento_aceptado', 'true')
      localStorage.setItem('consentimiento_fecha', new Date().toISOString())

      if (datos.usuario.tipo === 'trabajador') {
        navigate('/trabajador/dashboard')
      } else {
        navigate('/empleador/dashboard')
      }

    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear la cuenta')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-600">ProntoWork</h1>
          <p className="text-gray-500 mt-2">Crea tu cuenta gratis</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Crear cuenta
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Selector de tipo de usuario */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ¿Qué quieres hacer en ProntoWork?
              </label>
              <div className="grid grid-cols-2 gap-3">

                <button
                  type="button"
                  onClick={() => setForm({ ...form, tipo: 'trabajador' })}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    form.tipo === 'trabajador'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-1">👷</div>
                  <div className="font-medium text-sm">Busco trabajo</div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, tipo: 'empleador' })}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    form.tipo === 'empleador'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-1">🏢</div>
                  <div className="font-medium text-sm">Busco trabajadores</div>
                </button>

              </div>
            </div>

            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre completo
              </label>
              <input
                type="text"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Tu nombre completo"
                className="input-base"
                required
              />
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono celular
              </label>
              <input
                type="tel"
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                placeholder="3001234567"
                className="input-base"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Correo electrónico <span className="text-gray-400">(opcional)</span>
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="tu@correo.com"
                className="input-base"
              />
            </div>

            {/* Contraseña */}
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

            {/* Confirmar contraseña */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirmar contraseña
              </label>
              <input
                type="password"
                name="confirmarPassword"
                value={form.confirmarPassword}
                onChange={handleChange}
                placeholder="Repite tu contraseña"
                className="input-base"
                required
              />
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 
                              px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
                      {/* Consentimiento Ley 1581 */}
                      <div className="flex items-start gap-3 bg-blue-50 border border-blue-100
                                      rounded-lg p-3">
                        <input
                          type="checkbox"
                          id="consentimiento"
                          checked={consentimientoAceptado}
                          onChange={(e) => setConsentimientoAceptado(e.target.checked)}
                          className="mt-0.5 w-4 h-4 accent-primary-600 flex-shrink-0"
                        />
                        <label htmlFor="consentimiento" className="text-xs text-blue-700 cursor-pointer">
                          He leído y acepto el{' '}
                          <a href="/privacidad" target="_blank"
                            className="underline font-medium hover:text-blue-900">
                            tratamiento de mis datos personales
                          </a>{' '}
                          según la Ley 1581 de 2012. Entiendo que mis datos serán
                          usados para conectarme con oportunidades laborales.
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={cargando || !consentimientoAceptado}
                        className="btn-primary mt-2"
                      >
                        {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
                      </button>

          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>

      </div>
    </div>
  )
}
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { resetearPassword } from '../services/auth.service'

export default function ResetearPassword() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    token: '',
    nuevaPassword: '',
    confirmarPassword: ''
  })
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.nuevaPassword !== form.confirmarPassword) {
      return setError('Las contraseñas no coinciden')
    }

    if (form.nuevaPassword.length < 8) {
      return setError('La contraseña debe tener mínimo 8 caracteres')
    }

    setCargando(true)
    try {
      await resetearPassword(form.token, form.nuevaPassword)
      setExito(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al resetear la contraseña')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-600">ProntoWork</h1>
          <p className="text-gray-500 mt-2">Nueva contraseña</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

          {exito ? (
            <div className="text-center space-y-4">
              <div className="text-5xl">✅</div>
              <h2 className="text-lg font-semibold text-gray-800">
                ¡Contraseña actualizada!
              </h2>
              <p className="text-gray-500 text-sm">
                Redirigiendo al login en 3 segundos...
              </p>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Restablecer contraseña
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                Ingresa el código que recibiste en tu correo
                y tu nueva contraseña.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código de 6 dígitos
                  </label>
                  <input
                    type="text"
                    name="token"
                    value={form.token}
                    onChange={handleChange}
                    className="input-base text-center text-2xl tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                    autoComplete="off"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nueva contraseña
                  </label>
                  <input
                    type="password"
                    name="nuevaPassword"
                    value={form.nuevaPassword}
                    onChange={handleChange}
                    className="input-base"
                    placeholder="Mínimo 8 caracteres"
                    autoComplete="off"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirmar nueva contraseña
                  </label>
                  <input
                    type="password"
                    name="confirmarPassword"
                    value={form.confirmarPassword}
                    onChange={handleChange}
                    className="input-base"
                    placeholder="Repite tu nueva contraseña"
                    autoComplete="off"
                    required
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
                  disabled={cargando}
                  className="btn-primary"
                >
                  {cargando ? 'Actualizando...' : 'Actualizar contraseña'}
                </button>

                <Link
                  to="/recuperar-password"
                  className="block text-center text-sm text-gray-400 hover:text-gray-600"
                >
                  ← Volver a solicitar código
                </Link>

              </form>
            </>
          )}

        </div>
      </div>
    </div>
  )
}
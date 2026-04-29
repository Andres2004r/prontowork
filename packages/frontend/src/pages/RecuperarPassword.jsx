import { useState } from 'react'
import { Link } from 'react-router-dom'
import { solicitarRecuperacion } from '../services/auth.service'

export default function RecuperarPassword() {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      await solicitarRecuperacion(email)
      setEnviado(true)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar el correo')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-600">ProntoWork</h1>
          <p className="text-gray-500 mt-2">Recuperar contraseña</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

          {enviado ? (
            // Pantalla de éxito
            <div className="text-center space-y-4">
              <div className="text-5xl">📧</div>
              <h2 className="text-lg font-semibold text-gray-800">
                Revisa tu correo
              </h2>
              <p className="text-gray-500 text-sm">
                Si ese correo está registrado recibirás un código
                de 6 dígitos en los próximos minutos.
              </p>
              <Link
                to="/resetear-password"
                className="block w-full py-3 bg-primary-600 hover:bg-primary-700
                           text-white font-semibold rounded-lg text-center
                           transition-colors"
              >
                Ingresar el código →
              </Link>
              <Link
                to="/login"
                className="block text-sm text-gray-400 hover:text-gray-600"
              >
                Volver al login
              </Link>
            </div>
          ) : (
            // Formulario
            <>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                ¿Olvidaste tu contraseña?
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                Ingresa tu correo y te enviaremos un código para restablecerla.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-base"
                    placeholder="tu@correo.com"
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
                  {cargando ? 'Enviando...' : 'Enviar código'}
                </button>

                <Link
                  to="/login"
                  className="block text-center text-sm text-gray-400 hover:text-gray-600"
                >
                  Volver al login
                </Link>
              </form>
            </>
          )}

        </div>
      </div>
    </div>
  )
}
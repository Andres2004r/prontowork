import { useAuth } from '../../context/useAuth'
import { useNavigate } from 'react-router-dom'

export default function DashboardTrabajador() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()

  const handleCerrarSesion = () => {
    cerrarSesion()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-semibold text-gray-800">
              Hola, {usuario?.nombre} 👋
            </h1>
            <button
              onClick={handleCerrarSesion}
              className="text-sm text-red-500 hover:underline"
            >
              Cerrar sesión
            </button>
          </div>
          <p className="text-gray-500">
            Dashboard del trabajador — se construye en la Fase 3
          </p>
          <button
            onClick={() => navigate('/perfil')}
            className="btn-primary mt-4"
          >
            Ver mi perfil
          </button>
        </div>
      </div>
    </div>
  )
}
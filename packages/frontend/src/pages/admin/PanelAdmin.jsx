import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import api from '../../services/api'

export default function PanelAdmin() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()

  const [stats, setStats] = useState(null)
  const [usuarios, setUsuarios] = useState([])
  const [ofertas, setOfertas] = useState([])
  const [vista, setVista] = useState('stats')
  const [cargando, setCargando] = useState(true)

 // Después
const cargarDatos = async () => {
  console.log('cargarDatos ejecutado')
  console.log('usuario actual:', JSON.parse(localStorage.getItem('usuario')))
  try {
    const [statsRes, usuariosRes, ofertasRes] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/usuarios'),
      api.get('/admin/ofertas')
    ])
    console.log('Stats:', statsRes.data)
    console.log('Usuarios:', usuariosRes.data)
    console.log('Ofertas:', ofertasRes.data)
    setStats(statsRes.data)
    setUsuarios(usuariosRes.data.usuarios)
    setOfertas(ofertasRes.data.ofertas)
  } catch (error) {
    console.error('Error completo:', error.response?.status, error.response?.data)
  } finally {
    setCargando(false)
  }
}

useEffect(() => {
  console.log('useEffect ejecutado')
  const timer = setTimeout(() => {
    cargarDatos()
  }, 0)
  return () => clearTimeout(timer)

}, [])

  const handleVerificarUsuario = async (usuarioId, decision) => {
    try {
      await api.patch(`/kyc/${usuarioId}/decision`, { decision })
      cargarDatos()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando panel...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-gray-900 text-white px-4 py-3">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-lg">ProntoWork</h1>
            <span className="text-xs bg-red-500 px-2 py-0.5 rounded-full">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-300">{usuario?.nombre}</span>
            <button
              onClick={() => { cerrarSesion(); navigate('/login') }}
              className="text-sm text-red-400 hover:text-red-300"
            >
              Salir
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'stats', label: '📊 Estadísticas' },
            { id: 'usuarios', label: '👥 Usuarios' },
            { id: 'ofertas', label: '📋 Ofertas' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setVista(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                vista === tab.id
                  ? 'bg-gray-900 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Vista estadísticas */}
        {vista === 'stats' && stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Usuarios totales', valor: stats.total_usuarios, icon: '👥' },
              { label: 'Trabajadores', valor: stats.total_trabajadores, icon: '👷' },
              { label: 'Empleadores', valor: stats.total_empleadores, icon: '🏢' },
              { label: 'Ofertas activas', valor: stats.ofertas_activas, icon: '📋' },
              { label: 'Postulaciones', valor: stats.total_postulaciones, icon: '📨' },
              { label: 'Contrataciones', valor: stats.total_contrataciones, icon: '🤝' },
              { label: 'Trabajos completados', valor: stats.trabajos_completados, icon: '✅' },
              { label: 'Verificados pendientes', valor: stats.verificados_pendientes, icon: '⏳' },
            ].map((stat) => (
              <div key={stat.label}
                   className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-2xl mb-1">{stat.icon}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.valor || 0}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Vista usuarios */}
        {vista === 'usuarios' && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Usuario
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Tipo
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Verificado
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {usuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-800">{u.nombre}</p>
                      <p className="text-xs text-gray-400">{u.email || u.telefono}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        u.tipo === 'trabajador'
                          ? 'bg-primary-100 text-primary-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {u.tipo}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        u.verificado === 'verificado'
                          ? 'bg-green-100 text-green-700'
                          : u.verificado === 'pendiente'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {u.verificado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.verificado === 'pendiente' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleVerificarUsuario(u.id, 'verificado')}
                            className="text-xs text-green-600 hover:underline"
                          >
                            ✓ Aprobar
                          </button>
                          <button
                            onClick={() => handleVerificarUsuario(u.id, 'rechazado')}
                            className="text-xs text-red-500 hover:underline"
                          >
                            ✕ Rechazar
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Vista ofertas */}
        {vista === 'ofertas' && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Oferta
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Empleador
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Estado
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                    Postulaciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ofertas.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-800">{o.titulo}</p>
                      <p className="text-xs text-gray-400">{o.ciudad} · {o.categoria}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-600">{o.empleador_nombre}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        o.estado === 'publicada'
                          ? 'bg-green-100 text-green-700'
                          : o.estado === 'completada'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {o.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-600">{o.total_postulaciones}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  )
}
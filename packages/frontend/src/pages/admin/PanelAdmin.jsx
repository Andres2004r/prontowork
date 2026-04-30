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
  const [kycPendientes, setKycPendientes] = useState([])
  const [logs, setLogs] = useState([])
  const [vista, setVista] = useState('stats')
  const [cargando, setCargando] = useState(true)
  const [buscar, setBuscar] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroVerificado, setFiltroVerificado] = useState('')
  

  const cargarDatos = async () => {
    try {
      const [statsRes, usuariosRes, ofertasRes, kycRes, logsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/usuarios'),
        api.get('/admin/ofertas'),
        api.get('/admin/kyc-pendientes'),
        api.get('/admin/logs')
      ])
      setStats(statsRes.data)
      setUsuarios(usuariosRes.data.usuarios)
      setOfertas(ofertasRes.data.ofertas)
      setKycPendientes(kycRes.data.solicitudes)
      setLogs(logsRes.data.logs)
    } catch (error) {
      console.error('Error cargando datos admin:', error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => cargarDatos(), 0)
    return () => clearTimeout(timer)

  }, [])

  const buscarUsuarios = async () => {
    try {
      const params = new URLSearchParams()
      if (buscar) params.append('buscar', buscar)
      if (filtroTipo) params.append('tipo', filtroTipo)
      if (filtroVerificado) params.append('verificado', filtroVerificado)

      const res = await api.get(`/admin/usuarios?${params}`)
      setUsuarios(res.data.usuarios)
    } catch (error) {
      console.error('Error buscando:', error)
    }
  }

  const handleVerificarKYC = async (usuarioId, decision) => {
    try {
      await api.patch(`/kyc/${usuarioId}/decision`, { decision })
      cargarDatos()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleToggleUsuario = async (id, activo) => {
    try {
      await api.patch(`/admin/usuarios/${id}/estado`, { activo: !activo })
      cargarDatos()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const estadoColor = {
    publicada:  'bg-green-100 text-green-700',
    borrador:   'bg-gray-100 text-gray-600',
    en_curso:   'bg-blue-100 text-blue-700',
    completada: 'bg-purple-100 text-purple-700',
    cancelada:  'bg-red-100 text-red-600'
  }

  const verificadoColor = {
    verificado: 'bg-green-100 text-green-700',
    pendiente:  'bg-yellow-100 text-yellow-700',
    rechazado:  'bg-red-100 text-red-600'
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-gray-400">Cargando panel...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-gray-900 text-white px-4 py-3 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-lg">ProntoWork</h1>
            <span className="text-xs bg-red-500 px-2 py-0.5 rounded-full">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-300">{usuario?.nombre}</span>
            <button
              onClick={() => { cerrarSesion(); navigate('/admin/login') }}
              className="text-sm text-red-400 hover:text-red-300"
            >
              Salir
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { id: 'stats', label: '📊 Estadísticas' },
            { id: 'kyc', label: `🪪 KYC (${kycPendientes.length})` },
            { id: 'usuarios', label: '👥 Usuarios' },
            { id: 'ofertas', label: '📋 Ofertas' },
            { id: 'logs', label: '📝 Logs' },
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

        {/* ── ESTADÍSTICAS ── */}
        {vista === 'stats' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'Usuarios totales', valor: stats.total_usuarios, icon: '👥', color: 'bg-blue-50' },
                { label: 'Trabajadores', valor: stats.total_trabajadores, icon: '👷', color: 'bg-green-50' },
                { label: 'Empleadores', valor: stats.total_empleadores, icon: '🏢', color: 'bg-purple-50' },
                { label: 'Ofertas activas', valor: stats.ofertas_activas, icon: '📋', color: 'bg-yellow-50' },
                { label: 'KYC pendientes', valor: stats.verificados_pendientes, icon: '⏳', color: 'bg-red-50' },
              ].map((stat) => (
                <div key={stat.label}
                     className={`${stat.color} rounded-xl p-4 shadow-sm border border-white`}>
                  <p className="text-2xl mb-1">{stat.icon}</p>
                  <p className="text-2xl font-bold text-gray-800">{stat.valor || 0}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Postulaciones', valor: stats.total_postulaciones, icon: '📨' },
                { label: 'Contrataciones', valor: stats.total_contrataciones, icon: '🤝' },
                { label: 'Trabajos completados', valor: stats.trabajos_completados, icon: '✅' },
                { label: 'Calificación promedio', valor: stats.calificacion_promedio || '—', icon: '⭐' },
              ].map((stat) => (
                <div key={stat.label}
                     className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <p className="text-2xl mb-1">{stat.icon}</p>
                  <p className="text-2xl font-bold text-gray-800">{stat.valor || 0}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── KYC PENDIENTES ── */}
        {vista === 'kyc' && (
          <div className="space-y-4">
            {kycPendientes.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center border border-gray-100">
                <p className="text-4xl mb-3">✅</p>
                <p className="text-gray-500">No hay solicitudes de verificación pendientes</p>
              </div>
            ) : (
              kycPendientes.map((s) => (
                <div key={s.id}
                     className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-800">{s.nombre}</h3>
                      <p className="text-xs text-gray-400">{s.email} · {s.telefono}</p>
                      <p className="text-xs text-gray-400">
                        Cédula: <span className="font-medium text-gray-600">
                          {s.cedula_numero || 'No ingresada'}
                        </span>
                      </p>
                    </div>
                    <div className="text-right text-xs text-gray-400">
                      <p>⭐ {s.calificacion_prom || '0.00'}</p>
                      <p>{s.total_trabajos || 0} trabajos</p>
                      <p>{s.ciudad || 'Sin ciudad'}</p>
                    </div>
                  </div>

                  {/* Fotos de documentos */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1 font-medium">
                        Foto de cédula
                      </p>
                      {s.cedula_foto_url ? (
                        <img
                          src={s.cedula_foto_url}
                          alt="Cédula"
                          className="w-full h-40 object-cover rounded-lg border border-gray-200 cursor-pointer"
                          onClick={() => window.open(s.cedula_foto_url, '_blank')}
                        />
                      ) : (
                        <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                          <p className="text-gray-400 text-sm">Sin foto</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1 font-medium">
                        Selfie con cédula
                      </p>
                      {s.selfie_url ? (
                        <img
                          src={s.selfie_url}
                          alt="Selfie"
                          className="w-full h-40 object-cover rounded-lg border border-gray-200 cursor-pointer"
                          onClick={() => window.open(s.selfie_url, '_blank')}
                        />
                      ) : (
                        <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                          <p className="text-gray-400 text-sm">Sin selfie</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Botones de decisión */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleVerificarKYC(s.id, 'rechazado')}
                      className="flex-1 py-2 border border-red-200 text-red-500
                                 hover:bg-red-50 rounded-lg text-sm transition-colors"
                    >
                      ✕ Rechazar
                    </button>
                    <button
                      onClick={() => handleVerificarKYC(s.id, 'verificado')}
                      className="flex-1 py-2 bg-primary-600 hover:bg-primary-700
                                 text-white rounded-lg text-sm transition-colors"
                    >
                      ✓ Verificar identidad
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── USUARIOS ── */}
        {vista === 'usuarios' && (
          <div className="space-y-4">

            {/* Filtros */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap gap-3">
              <input
                type="text"
                value={buscar}
                onChange={(e) => setBuscar(e.target.value)}
                placeholder="Buscar por nombre o correo..."
                className="input-base flex-1 min-w-48"
                autoComplete="off"
              />
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="input-base w-40"
              >
                <option value="">Todos los tipos</option>
                <option value="trabajador">Trabajador</option>
                <option value="empleador">Empleador</option>
              </select>
              <select
                value={filtroVerificado}
                onChange={(e) => setFiltroVerificado(e.target.value)}
                className="input-base w-44"
              >
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="verificado">Verificado</option>
                <option value="rechazado">Rechazado</option>
              </select>
              <button
                onClick={buscarUsuarios}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm"
              >
                Buscar
              </button>
            </div>

            {/* Tabla */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Usuario', 'Tipo', 'Verificado', 'Último acceso', 'Estado', 'Acciones'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                        {h}
                      </th>
                    ))}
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
                          verificadoColor[u.verificado] || 'bg-gray-100 text-gray-600'
                        }`}>
                          {u.verificado}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-gray-400">
                          {u.ultimo_acceso
                            ? new Date(u.ultimo_acceso).toLocaleDateString('es-CO')
                            : 'Nunca'}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          u.activo
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleUsuario(u.id, u.activo)}
                          className={`text-xs hover:underline ${
                            u.activo ? 'text-red-500' : 'text-green-600'
                          }`}
                        >
                          {u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── OFERTAS ── */}
        {vista === 'ofertas' && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Oferta', 'Empleador', 'Pago', 'Estado', 'Postulaciones', 'Fecha'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      {h}
                    </th>
                  ))}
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
                      <p className="text-sm text-gray-600">
                        ${Number(o.pago_monto).toLocaleString()} / {o.pago_tipo}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        estadoColor[o.estado] || 'bg-gray-100 text-gray-600'
                      }`}>
                        {o.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-center text-gray-600">
                        {o.total_postulaciones}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-400">
                        {new Date(o.created_at).toLocaleDateString('es-CO')}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── LOGS ── */}
        {vista === 'logs' && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Acción', 'Usuario', 'IP', 'Fecha'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="text-xs bg-gray-100 text-gray-700
                                       px-2 py-1 rounded-full font-medium">
                        {l.accion}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-600">
                        {l.usuario_nombre || 'Sistema'}
                      </p>
                      <p className="text-xs text-gray-400">{l.usuario_tipo}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-400">{l.ip_address || '—'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-400">
                        {new Date(l.created_at).toLocaleString('es-CO')}
                      </p>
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
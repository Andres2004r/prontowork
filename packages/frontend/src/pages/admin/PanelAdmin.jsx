import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import api from '../../services/api'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconCheck = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
const IconX = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>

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
      const [sR, uR, oR, kR, lR] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/usuarios'),
        api.get('/admin/ofertas'),
        api.get('/admin/kyc-pendientes'),
        api.get('/admin/logs'),
      ])
      setStats(sR.data)
      setUsuarios(uR.data.usuarios)
      setOfertas(oR.data.ofertas)
      setKycPendientes(kR.data.solicitudes)
      setLogs(lR.data.logs)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(cargarDatos, 0)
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
      console.error('Error:', error)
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

  // Estilos base
  //const surface = { backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14 }
  const inputStyle = { padding: '9px 12px', fontSize: 13, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 9, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none', transition: 'all 200ms ease' }

  const estadoColor = {
    publicada:  { bg: 'hsl(var(--success-muted))', color: 'hsl(var(--success))' },
    borrador:   { bg: 'hsl(var(--surface-muted))', color: 'hsl(var(--text-secondary))' },
    en_curso:   { bg: 'hsl(var(--info-muted))',    color: 'hsl(var(--info))'    },
    completada: { bg: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))' },
    cancelada:  { bg: 'hsl(var(--error-muted))',   color: 'hsl(var(--error))'   },
  }

  const verificadoColor = {
    verificado: { bg: 'hsl(var(--success-muted))', color: 'hsl(var(--success))' },
    pendiente:  { bg: 'hsl(var(--warning-muted))', color: 'hsl(var(--warning))' },
    rechazado:  { bg: 'hsl(var(--error-muted))',   color: 'hsl(var(--error))'   },
  }

  const tabs = [
    { id: 'stats',    label: '📊 Estadísticas' },
    { id: 'kyc',      label: `🪪 KYC (${kycPendientes.length})` },
    { id: 'usuarios', label: '👥 Usuarios' },
    { id: 'ofertas',  label: '📋 Ofertas' },
    { id: 'logs',     label: '📝 Logs' },
  ]

  if (cargando) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F1110', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#10B981', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Cargando panel...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0F1110', fontFamily: 'inherit' }}>

      {/* NAVBAR DARK */}
      <nav style={{ backgroundColor: '#1A1A18', borderBottom: '1px solid rgba(255,255,255,0.06)', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconZap />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16, color: '#F5F4F0', letterSpacing: '-0.02em' }}>
              ProntoWork
            </span>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 9999, backgroundColor: '#DC262620', color: '#DC2626', border: '1px solid #DC262630' }}>
            Admin
          </span>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{usuario?.nombre}</span>
          <button onClick={() => { cerrarSesion(); navigate('/admin/login') }} style={{ fontSize: 13, color: '#DC2626', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 }}>
            Salir
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>

        {/* TABS */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setVista(tab.id)} style={{
              padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              fontFamily: 'inherit', border: 'none', cursor: 'pointer',
              transition: 'all 200ms ease',
              backgroundColor: vista === tab.id ? '#10B981' : 'rgba(255,255,255,0.05)',
              color: vista === tab.id ? 'white' : 'rgba(255,255,255,0.5)',
            }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── ESTADÍSTICAS ── */}
        {vista === 'stats' && stats && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
              {[
                { label: 'Usuarios totales', valor: stats.total_usuarios, color: '#10B981' },
                { label: 'Trabajadores', valor: stats.total_trabajadores, color: '#10B981' },
                { label: 'Empleadores', valor: stats.total_empleadores, color: '#6366F1' },
                { label: 'Ofertas activas', valor: stats.ofertas_activas, color: '#F59E0B' },
                { label: 'KYC pendientes', valor: stats.verificados_pendientes, color: '#DC2626' },
              ].map((s, i) => (
                <div key={i} style={{ backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '16px' }}>
                  <p style={{ fontSize: 28, fontWeight: 800, color: s.color, letterSpacing: '-0.02em', lineHeight: 1 }}>{s.valor || 0}</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4, fontWeight: 500 }}>{s.label}</p>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
              {[
                { label: 'Postulaciones', valor: stats.total_postulaciones },
                { label: 'Contrataciones', valor: stats.total_contrataciones },
                { label: 'Completados', valor: stats.trabajos_completados },
                { label: 'Cal. promedio', valor: stats.calificacion_promedio || '—' },
              ].map((s, i) => (
                <div key={i} style={{ backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '16px' }}>
                  <p style={{ fontSize: 28, fontWeight: 800, color: '#F5F4F0', letterSpacing: '-0.02em', lineHeight: 1 }}>{s.valor || 0}</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4, fontWeight: 500 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── KYC ── */}
        {vista === 'kyc' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {kycPendientes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '64px 24px', backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16 }}>
                <p style={{ fontSize: 32, marginBottom: 12 }}>✅</p>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>No hay solicitudes pendientes</p>
              </div>
            ) : kycPendientes.map(s => (
              <div key={s.id} style={{ backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <h4 style={{ color: '#F5F4F0', marginBottom: 4 }}>{s.nombre}</h4>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{s.email} · {s.telefono}</p>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>
                      Cédula: <span style={{ color: '#10B981', fontWeight: 600 }}>{s.cedula_numero || 'No ingresada'}</span>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
                    <p>⭐ {s.calificacion_prom || '0.00'}</p>
                    <p>{s.total_trabajos || 0} trabajos</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                  {[
                    { label: 'Foto de cédula', url: s.cedula_foto_url },
                    { label: 'Selfie con cédula', url: s.selfie_url },
                  ].map((doc, i) => (
                    <div key={i}>
                      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{doc.label}</p>
                      {doc.url ? (
                        <img src={doc.url} alt={doc.label} onClick={() => window.open(doc.url, '_blank')}
                          style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 10, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.08)' }}
                        />
                      ) : (
                        <div style={{ width: '100%', height: 160, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 13 }}>Sin foto</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => handleVerificarKYC(s.id, 'rechazado')} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px', borderRadius: 10, backgroundColor: 'rgba(220,38,38,0.12)', color: '#DC2626', border: '1px solid rgba(220,38,38,0.2)', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}>
                    <IconX /> Rechazar
                  </button>
                  <button onClick={() => handleVerificarKYC(s.id, 'verificado')} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px', borderRadius: 10, backgroundColor: '#10B981', color: 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}>
                    <IconCheck /> Verificar identidad
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── USUARIOS ── */}
        {vista === 'usuarios' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', padding: '16px', backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14 }}>
              <input value={buscar} onChange={e => setBuscar(e.target.value)} placeholder="Buscar por nombre o correo..." style={{ ...inputStyle, flex: 1, minWidth: 200, backgroundColor: '#0F1110', color: '#F5F4F0', borderColor: 'rgba(255,255,255,0.1)' }} autoComplete="off" />
              <select value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)} style={{ ...inputStyle, backgroundColor: '#0F1110', color: '#F5F4F0', borderColor: 'rgba(255,255,255,0.1)' }}>
                <option value="">Todos los tipos</option>
                <option value="trabajador">Trabajador</option>
                <option value="empleador">Empleador</option>
              </select>
              <select value={filtroVerificado} onChange={e => setFiltroVerificado(e.target.value)} style={{ ...inputStyle, backgroundColor: '#0F1110', color: '#F5F4F0', borderColor: 'rgba(255,255,255,0.1)' }}>
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="verificado">Verificado</option>
                <option value="rechazado">Rechazado</option>
              </select>
              <button onClick={buscarUsuarios} style={{ padding: '9px 16px', borderRadius: 9, backgroundColor: '#10B981', color: 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}>
                Buscar
              </button>
            </div>

            <div style={{ backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['Usuario', 'Tipo', 'Verificado', 'Último acceso', 'Estado', 'Acción'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map(u => {
                    const vc = verificadoColor[u.verificado]
                    return (
                      <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <td style={{ padding: '12px 16px' }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#F5F4F0' }}>{u.nombre}</p>
                          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>{u.email || u.telefono}</p>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 9999, backgroundColor: u.tipo === 'trabajador' ? 'rgba(16,185,129,0.15)' : 'rgba(99,102,241,0.15)', color: u.tipo === 'trabajador' ? '#10B981' : '#6366F1' }}>
                            {u.tipo}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {vc ? (
                            <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 9999, backgroundColor: vc.bg, color: vc.color }}>{u.verificado}</span>
                          ) : (
                            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
                            {u.ultimo_acceso ? new Date(u.ultimo_acceso).toLocaleDateString('es-CO') : 'Nunca'}
                          </p>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 9999, backgroundColor: u.activo ? 'rgba(16,185,129,0.15)' : 'rgba(220,38,38,0.15)', color: u.activo ? '#10B981' : '#DC2626' }}>
                            {u.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <button onClick={() => handleToggleUsuario(u.id, u.activo)} style={{ fontSize: 12, fontWeight: 600, color: u.activo ? '#DC2626' : '#10B981', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                            {u.activo ? 'Desactivar' : 'Activar'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── OFERTAS ── */}
        {vista === 'ofertas' && (
          <div style={{ backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Oferta', 'Empleador', 'Pago', 'Estado', 'Posts.', 'Fecha'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ofertas.map(o => {
                  const ec = estadoColor[o.estado] || estadoColor.borrador
                  return (
                    <tr key={o.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: '#F5F4F0' }}>{o.titulo}</p>
                        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>{o.ciudad} · {o.categoria}</p>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{o.empleador_nombre}</p>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <p style={{ fontSize: 13, color: '#10B981', fontWeight: 600 }}>${Number(o.pago_monto).toLocaleString()}</p>
                        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>/ {o.pago_tipo}</p>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 9999, backgroundColor: ec.bg, color: ec.color }}>{o.estado}</span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{o.total_postulaciones}</p>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>{new Date(o.created_at).toLocaleDateString('es-CO')}</p>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── LOGS ── */}
        {vista === 'logs' && (
          <div style={{ backgroundColor: '#1A1A18', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Acción', 'Usuario', 'IP', 'Fecha'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6, backgroundColor: 'rgba(16,185,129,0.12)', color: '#10B981', fontFamily: 'monospace' }}>
                        {l.accion}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{l.usuario_nombre || 'Sistema'}</p>
                      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>{l.usuario_tipo}</p>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>{l.ip_address || '—'}</p>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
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

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
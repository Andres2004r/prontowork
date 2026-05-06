import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDarkMode } from '../../hooks/useDarkMode'
import { misPostulaciones, eliminarPostulacion } from '../../services/postulaciones.service'
import ChatWindow from '../../components/chat/ChatWindow'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconChevronLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
const IconChat = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
const IconBriefcase = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>

const estadoConfig = {
  enviada:   { label: 'Enviada',   bg: 'hsl(var(--warning-muted))',  color: 'hsl(var(--warning))',  dot: '⏳' },
  revisada:  { label: 'Revisada',  bg: 'hsl(var(--info-muted))',     color: 'hsl(var(--info))',     dot: '👁' },
  aceptada:  { label: 'Aceptada',  bg: 'hsl(var(--success-muted))',  color: 'hsl(var(--success))',  dot: '✓'  },
  rechazada: { label: 'Rechazada', bg: 'hsl(var(--error-muted))',    color: 'hsl(var(--error))',    dot: '✕'  },
}

export default function MisPostulaciones() {
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()
  const [postulaciones, setPostulaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [chatActivo, setChatActivo] = useState(null)
  const handleEliminar = async (postulacionId) => {
  try {
    await eliminarPostulacion(postulacionId)
    setPostulaciones(prev => prev.filter(p => p.id !== postulacionId))
  } catch (error) {
    console.error('Error eliminando postulación:', error)
  }
}
  const [filtro, setFiltro] = useState('todas')

  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await misPostulaciones()
        setPostulaciones(datos.postulaciones)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const postulacionesFiltradas = filtro === 'todas'
    ? postulaciones
    : postulaciones.filter(p => p.estado === filtro)

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>

      {/* NAVBAR */}
      <nav style={{ backgroundColor: 'hsl(var(--surface))', borderBottom: '1px solid hsl(var(--border))', position: 'sticky', top: 0, zIndex: 40, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
          <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))', fontSize: 13, fontWeight: 500, fontFamily: 'inherit' }}>
            <IconChevronLeft /> Volver
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, backgroundColor: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconZap />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, color: 'hsl(var(--text-primary))', letterSpacing: '-0.02em' }}>
              Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
            </span>
          </div>
          <div style={{ flex: 1 }} />
          <button onClick={() => setDark(!dark)} style={{ padding: 8, borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))' }}>
            {dark ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px' }}>

        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 4 }}>Mis postulaciones</h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>
            {postulaciones.length} postulaciones en total
          </p>
        </div>

        {/* Filtros */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
          {[
            { valor: 'todas', label: 'Todas' },
            { valor: 'enviada', label: 'Enviadas' },
            { valor: 'aceptada', label: 'Aceptadas' },
            { valor: 'rechazada', label: 'Rechazadas' },
          ].map(f => (
            <button key={f.valor} onClick={() => setFiltro(f.valor)} style={{
              padding: '6px 14px', borderRadius: 9999, fontSize: 13, fontWeight: 600,
              fontFamily: 'inherit', border: filtro === f.valor ? 'none' : '1px solid hsl(var(--border))',
              cursor: 'pointer', transition: 'all 200ms ease',
              backgroundColor: filtro === f.valor ? 'hsl(var(--primary))' : 'hsl(var(--surface))',
              color: filtro === f.valor ? 'white' : 'hsl(var(--text-secondary))',
              boxShadow: filtro === f.valor ? 'none' : 'var(--shadow-xs)',
            }}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Lista */}
        {cargando ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3].map(i => (
              <div key={i} style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14, padding: 20 }}>
                {[80, 60, 40].map((w, j) => (
                  <div key={j} className="skeleton" style={{ width: `${w}%`, height: 14, borderRadius: 6, marginBottom: 10 }} />
                ))}
              </div>
            ))}
          </div>
        ) : postulacionesFiltradas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 24px', backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 16 }}>
            <div style={{ width: 52, height: 52, backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <IconBriefcase />
            </div>
            <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: 8 }}>No hay postulaciones</h4>
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14, maxWidth: 280, margin: '0 auto 20px' }}>
              Busca ofertas cercanas y postúlate para verlas aquí
            </p>
            <button onClick={() => navigate('/trabajador/dashboard')} style={{ padding: '10px 20px', borderRadius: 10, backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: 'inherit' }}>
              Buscar ofertas
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {postulacionesFiltradas.map(p => {
              const ec = estadoConfig[p.estado] || estadoConfig.enviada
              return (
                <div key={p.id} style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow-xs)', transition: 'all 200ms ease' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-xs)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div style={{ flex: 1, paddingRight: 12 }}>
                      <h4 style={{ color: 'hsl(var(--text-primary))', fontSize: 15, marginBottom: 4, lineHeight: 1.4 }}>
                        {p.oferta_titulo}
                      </h4>
                      <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))' }}>
                        {p.empleador_nombre}
                      </p>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 9999, backgroundColor: ec.bg, color: ec.color, flexShrink: 0 }}>
                      {ec.dot} {ec.label}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                    <span style={{ fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                      💰 ${Number(p.pago_monto).toLocaleString()} / {p.pago_tipo}
                    </span>
                    <span style={{ fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                      📍 {p.ciudad}
                    </span>
                  </div>

                {p.estado === 'rechazada' && (
                    <button
                      onClick={() => handleEliminar(p.id)}
                      style={{
                        padding: '8px 14px', borderRadius: 9,
                        backgroundColor: 'hsl(var(--error-muted))',
                        color: 'hsl(var(--error))',
                        border: 'none', cursor: 'pointer',
                        fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                      }}
                    >
                      Eliminar postulación
                    </button>
                  )}

                  {p.estado === 'aceptada' && p.contratacion_id && (
                    <button
                      onClick={() => setChatActivo({ contratacionId: p.contratacion_id, receptorId: p.empleador_id, receptorNombre: p.empleador_nombre })}
                      style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 9, backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}
                    >
                      <IconChat /> Chatear con {p.empleador_nombre}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {chatActivo && (
        <ChatWindow
          contratacionId={chatActivo.contratacionId}
          receptorId={chatActivo.receptorId}
          receptorNombre={chatActivo.receptorNombre}
          onCerrar={() => setChatActivo(null)}
        />
      )}
    </div>
  )
}
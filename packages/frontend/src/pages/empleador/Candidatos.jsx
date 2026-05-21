import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDarkMode } from '../../hooks/useDarkMode'
import { candidatosOferta, responderPostulacion } from '../../services/postulaciones.service'
import ChatWindow from '../../components/chat/ChatWindow'
import Logo from '../../components/common/Logo'  
import PerfilPublicoModal from '../../components/common/PerfilPublicoModal'

//const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconChevronLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
const IconCheck = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
const IconX = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IconChat = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
const IconStar = ({filled}) => <svg width="13" height="13" viewBox="0 0 24 24" fill={filled ? 'hsl(var(--warning))' : 'none'} stroke="hsl(var(--warning))" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
const IconUsers = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>

const estadoConfig = {
  enviada:   { label: 'Pendiente', bg: 'hsl(var(--warning-muted))', color: 'hsl(var(--warning))' },
  revisada:  { label: 'Revisada',  bg: 'hsl(var(--info-muted))',    color: 'hsl(var(--info))'    },
  aceptada:  { label: 'Aceptado',  bg: 'hsl(var(--success-muted))', color: 'hsl(var(--success))' },
  rechazada: { label: 'Rechazado', bg: 'hsl(var(--error-muted))',   color: 'hsl(var(--error))'   },
}

export default function Candidatos() {
  const { ofertaId } = useParams()
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()

  const [candidatos, setCandidatos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [chatActivo, setChatActivo] = useState(null)
  const [procesando, setProcesando] = useState(null)
  const [filtro, setFiltro] = useState('todos')
  const [perfilTrabajador, setPerfilTrabajador] = useState(null)

  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await candidatosOferta(ofertaId)
        setCandidatos(datos.candidatos)
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [ofertaId])

  const handleResponder = async (postulacionId, decision) => {
    setProcesando(postulacionId)
    try {
      await responderPostulacion(postulacionId, decision)
      setCandidatos(prev =>
        prev.map(c => c.id === postulacionId ? { ...c, estado: decision } : c)
      )
      if (decision === 'aceptada') {
        const datos = await candidatosOferta(ofertaId)
        setCandidatos(datos.candidatos)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setProcesando(null)
    }
  }

  const candidatosFiltrados = filtro === 'todos'
    ? candidatos
    : candidatos.filter(c => c.estado === filtro)

  const stats = {
    total: candidatos.length,
    pendientes: candidatos.filter(c => c.estado === 'enviada').length,
    aceptados: candidatos.filter(c => c.estado === 'aceptada').length,
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>

      {/* NAVBAR */}
      <nav style={{ backgroundColor: 'hsl(var(--surface))', borderBottom: '1px solid hsl(var(--border))', position: 'sticky', top: 0, zIndex: 40, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
          <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))', fontSize: 13, fontWeight: 500, fontFamily: 'inherit' }}>
            <IconChevronLeft /> Volver
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Logo size="md" />
          </div>
          <div style={{ flex: 1 }} />
          <button onClick={() => setDark(!dark)} style={{ padding: 8, borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))' }}>
            {dark ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '24px 20px' }}>

        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 4 }}>
            Candidatos
          </h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>
            {stats.total} postulaciones · {stats.pendientes} pendientes · {stats.aceptados} aceptados
          </p>
        </div>

        {/* Stats mini */}
        {!cargando && candidatos.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
            {[
              { label: 'Total', value: stats.total, color: 'hsl(var(--primary))' },
              { label: 'Pendientes', value: stats.pendientes, color: 'hsl(var(--warning))' },
              { label: 'Aceptados', value: stats.aceptados, color: 'hsl(var(--success))' },
            ].map((s, i) => (
              <div key={i} style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 12, padding: '14px 16px', boxShadow: 'var(--shadow-xs)' }}>
                <p style={{ fontSize: 24, fontWeight: 800, color: s.color, letterSpacing: '-0.02em', lineHeight: 1 }}>{s.value}</p>
                <p style={{ fontSize: 12, color: 'hsl(var(--text-secondary))', marginTop: 3, fontWeight: 500 }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filtros */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
          {[
            { valor: 'todos', label: 'Todos' },
            { valor: 'enviada', label: 'Pendientes' },
            { valor: 'aceptada', label: 'Aceptados' },
            { valor: 'rechazada', label: 'Rechazados' },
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
                {[60, 80, 40].map((w, j) => (
                  <div key={j} className="skeleton" style={{ width: `${w}%`, height: 14, borderRadius: 6, marginBottom: 10 }} />
                ))}
              </div>
            ))}
          </div>
        ) : candidatosFiltrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 24px', backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 16 }}>
            <div style={{ width: 52, height: 52, backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <IconUsers />
            </div>
            <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: 8 }}>
              {filtro === 'todos' ? 'Aún no hay candidatos' : `No hay candidatos ${filtro === 'enviada' ? 'pendientes' : filtro === 'aceptada' ? 'aceptados' : 'rechazados'}`}
            </h4>
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14, maxWidth: 280, margin: '0 auto' }}>
              Los trabajadores que se postulen aparecerán aquí
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {candidatosFiltrados.map(c => {
              const ec = estadoConfig[c.estado] || estadoConfig.enviada
              const calificacion = Number(c.calificacion_prom) || 0
              return (
                <div key={c.id} style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow-xs)', transition: 'all 200ms ease' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-xs)'}
                >
                  {/* Header candidato */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, flexShrink: 0 }}>
                      {c.trabajador_nombre?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                        <button
                        onClick={() => setPerfilTrabajador(c.trabajador_id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left', fontFamily: 'inherit' }}
                      >
                        <h4 style={{ color: 'hsl(var(--primary))', fontSize: 15, margin: 0, textDecoration: 'underline' }}>
                          {c.trabajador_nombre}
                        </h4>
                      </button>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 9999, backgroundColor: ec.bg, color: ec.color }}>
                          {ec.label}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        {calificacion > 0 && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                            {[1,2,3,4,5].map(s => <IconStar key={s} filled={s <= Math.round(calificacion)} />)}
                            <span style={{ marginLeft: 2 }}>{calificacion.toFixed(1)}</span>
                          </span>
                        )}
                        {c.total_trabajos > 0 && (
                          <span style={{ fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                            {c.total_trabajos} trabajos
                          </span>
                        )}
                        {c.experiencia_anios > 0 && (
                          <span style={{ fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                            {c.experiencia_anios} años exp.
                          </span>
                        )}
                      </div>
                    </div>
                    {perfilTrabajador && (
                      <PerfilPublicoModal
                        usuarioId={perfilTrabajador}
                        onCerrar={() => setPerfilTrabajador(null)}
                      />
                    )}
                  </div>

                  {/* Habilidades */}
                  {c.habilidades && c.habilidades.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                      {c.habilidades.map((h, i) => (
                        <span key={i} style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 9999, backgroundColor: 'hsl(var(--surface-muted))', color: 'hsl(var(--text-secondary))' }}>
                          {h}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Mensaje */}
                  {c.mensaje && (
                    <div style={{ backgroundColor: 'hsl(var(--surface-muted))', borderRadius: 10, padding: '10px 14px', marginBottom: 12, borderLeft: '3px solid hsl(var(--primary) / 0.3)' }}>
                      <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', lineHeight: 1.6, fontStyle: 'italic' }}>
                        "{c.mensaje}"
                      </p>
                    </div>
                  )}

                  {/* Acciones */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {c.estado === 'enviada' && (
                      <>
                        <button
                          onClick={() => handleResponder(c.id, 'rechazada')}
                          disabled={procesando === c.id}
                          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 9, backgroundColor: 'hsl(var(--error-muted))', color: 'hsl(var(--error))', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', opacity: procesando === c.id ? 0.6 : 1 }}
                        >
                          <IconX /> Rechazar
                        </button>
                        <button
                          onClick={() => handleResponder(c.id, 'aceptada')}
                          disabled={procesando === c.id}
                          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', borderRadius: 9, backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', opacity: procesando === c.id ? 0.6 : 1 }}
                        >
                          <IconCheck /> Aceptar
                        </button>
                      </>
                    )}

                    {c.estado === 'aceptada' && c.contratacion_id && (
                      <button
                        onClick={() => setChatActivo({ contratacionId: c.contratacion_id, receptorId: c.trabajador_id, receptorNombre: c.trabajador_nombre })}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 9, backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}
                      >
                        <IconChat /> Chatear con {c.trabajador_nombre}
                      </button>
                    )}
                  </div>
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
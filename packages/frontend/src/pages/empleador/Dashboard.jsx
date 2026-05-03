import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { useDarkMode } from '../../hooks/useDarkMode'
import { misOfertas, cambiarEstado, eliminarOferta, duplicarOferta } from '../../services/ofertas.service'
import PanelNotificaciones from '../../components/common/PanelNotificaciones'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconPlus = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
const IconUser = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
const IconLogOut = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
const IconEdit = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
const IconCopy = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
const IconTrash = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
const IconUsers = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
const IconMapPin = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z"/><circle cx="12" cy="10" r="3"/></svg>
const IconBriefcase = () => <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
const IconContrataciones = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>

export default function DashboardEmpleador() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()

  const [ofertas, setOfertas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtroEstado, setFiltroEstado] = useState('todas')

  const cargarOfertas = async () => {
    try {
      const datos = await misOfertas()
      setOfertas(datos.ofertas)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => cargarOfertas(), 0)
    return () => clearTimeout(timer)

  }, [])

  const handleCambiarEstado = async (id, estado) => {
    try {
      await cambiarEstado(id, estado)
      cargarOfertas()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta oferta?')) return
    try {
      await eliminarOferta(id)
      cargarOfertas()
    } catch (error) {
      alert(error.response?.data?.error || 'Error al eliminar')
    }
  }

  const handleDuplicar = async (id) => {
    try {
      await duplicarOferta(id)
      cargarOfertas()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const estadoConfig = {
    publicada:  { label: 'Publicada',  bg: 'hsl(var(--success-muted))',  color: 'hsl(var(--success))'  },
    borrador:   { label: 'Borrador',   bg: 'hsl(var(--surface-muted))',  color: 'hsl(var(--text-secondary))' },
    en_curso:   { label: 'En curso',   bg: 'hsl(var(--info-muted))',     color: 'hsl(var(--info))'     },
    completada: { label: 'Completada', bg: 'hsl(var(--primary-muted))',  color: 'hsl(var(--primary))'  },
    cancelada:  { label: 'Cancelada',  bg: 'hsl(var(--error-muted))',    color: 'hsl(var(--error))'    },
  }

  const initiales = usuario?.nombre?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'E'

  const ofertasFiltradas = filtroEstado === 'todas'
    ? ofertas
    : ofertas.filter(o => o.estado === filtroEstado)

  // Stats
  const stats = {
    total: ofertas.length,
    activas: ofertas.filter(o => o.estado === 'publicada').length,
    postulaciones: ofertas.reduce((acc, o) => acc + Number(o.total_postulaciones || 0), 0),
    completadas: ofertas.filter(o => o.estado === 'completada').length,
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>

      {/* NAVBAR */}
      <nav style={{
        backgroundColor: 'hsl(var(--surface))',
        borderBottom: '1px solid hsl(var(--border))',
        position: 'sticky', top: 0, zIndex: 40,
        boxShadow: 'var(--shadow-xs)',
      }}>
        <div style={{
          maxWidth: 1100, margin: '0 auto', padding: '0 20px',
          display: 'flex', alignItems: 'center', height: 60, gap: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconZap />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16, color: 'hsl(var(--text-primary))', letterSpacing: '-0.02em' }}>
              Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
            </span>
          </div>

          <div style={{ flex: 1 }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <PanelNotificaciones />

            {[
              { icon: <IconContrataciones />, label: 'Contrataciones', onClick: () => navigate('/mis-contrataciones') },
              { icon: <IconUser />, label: 'Perfil', onClick: () => navigate('/perfil') },
            ].map((item, i) => (
              <button key={i} onClick={item.onClick} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 10px', borderRadius: 8,
                backgroundColor: 'transparent', border: 'none',
                cursor: 'pointer', color: 'hsl(var(--text-secondary))',
                fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
                transition: 'all 200ms ease',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'hsl(var(--surface-muted))'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                {item.icon}
                <span className="hidden md:inline">{item.label}</span>
              </button>
            ))}

            <button onClick={() => setDark(!dark)} style={{
              padding: 8, borderRadius: 8, backgroundColor: 'transparent',
              border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))',
            }}>
              {dark ? <IconSun /> : <IconMoon />}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 4, paddingLeft: 12, borderLeft: '1px solid hsl(var(--border))' }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                backgroundColor: 'hsl(var(--primary-muted))',
                color: 'hsl(var(--primary))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
              }}>
                {initiales}
              </div>
              <button onClick={() => { cerrarSesion(); navigate('/login') }} style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '5px 8px', borderRadius: 7,
                backgroundColor: 'transparent', border: 'none',
                cursor: 'pointer', color: 'hsl(var(--error))',
                fontSize: 13, fontFamily: 'inherit', fontWeight: 500,
              }}>
                <IconLogOut />
                <span className="hidden md:inline">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px' }}>

        {/* HEADER */}
        <div style={{
          display: 'flex', alignItems: 'flex-start',
          justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12,
        }}>
          <div>
            <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 4 }}>
              Mis ofertas
            </h2>
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>
              Hola, {usuario?.nombre?.split(' ')[0]} — gestiona tus publicaciones
            </p>
          </div>
          <button
            onClick={() => navigate('/empleador/publicar-oferta')}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 18px', borderRadius: 10,
              backgroundColor: 'hsl(var(--primary))',
              color: 'white', border: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
              transition: 'all 200ms ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <IconPlus /> Publicar oferta
          </button>
        </div>

        {/* STATS */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 12, marginBottom: 24,
        }}>
          {[
            { label: 'Total ofertas', value: stats.total, color: 'hsl(var(--primary))' },
            { label: 'Activas ahora', value: stats.activas, color: 'hsl(var(--success))' },
            { label: 'Postulaciones', value: stats.postulaciones, color: 'hsl(var(--accent))' },
            { label: 'Completadas', value: stats.completadas, color: 'hsl(var(--info))' },
          ].map((stat, i) => (
            <div key={i} style={{
              backgroundColor: 'hsl(var(--surface))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 12, padding: '16px',
              boxShadow: 'var(--shadow-xs)',
            }}>
              <p style={{ fontSize: 28, fontWeight: 800, color: stat.color, letterSpacing: '-0.02em', lineHeight: 1 }}>
                {stat.value}
              </p>
              <p style={{ fontSize: 12, color: 'hsl(var(--text-secondary))', marginTop: 4, fontWeight: 500 }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* FILTROS */}
        <div style={{
          display: 'flex', gap: 6, flexWrap: 'wrap',
          marginBottom: 16,
        }}>
          {[
            { valor: 'todas', label: 'Todas' },
            { valor: 'publicada', label: 'Activas' },
            { valor: 'borrador', label: 'Borradores' },
            { valor: 'completada', label: 'Completadas' },
            { valor: 'cancelada', label: 'Canceladas' },
          ].map(f => (
            <button
              key={f.valor}
              onClick={() => setFiltroEstado(f.valor)}
              style={{
                padding: '6px 14px', borderRadius: 9999,
                fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                cursor: 'pointer', transition: 'all 200ms ease',
                backgroundColor: filtroEstado === f.valor
                  ? 'hsl(var(--primary))'
                  : 'hsl(var(--surface))',
                color: filtroEstado === f.valor
                  ? 'white'
                  : 'hsl(var(--text-secondary))',
                boxShadow: filtroEstado === f.valor ? 'none' : 'var(--shadow-xs)',
                border: filtroEstado === f.valor ? 'none' : '1px solid hsl(var(--border))',  // ← una sola vez
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* LISTA DE OFERTAS */}
        {cargando ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
            {[1,2,3].map(i => (
              <div key={i} style={{
                backgroundColor: 'hsl(var(--surface))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 14, padding: 20,
              }}>
                {[70, 100, 50, 80].map((w, j) => (
                  <div key={j} className="skeleton" style={{
                    width: `${w}%`, height: j === 1 ? 20 : 12,
                    borderRadius: 6, marginBottom: 10,
                  }} />
                ))}
              </div>
            ))}
          </div>
        ) : ofertasFiltradas.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '64px 24px',
            backgroundColor: 'hsl(var(--surface))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 16,
          }}>
            <div style={{
              width: 56, height: 56,
              backgroundColor: 'hsl(var(--primary-muted))',
              color: 'hsl(var(--primary))',
              borderRadius: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <IconBriefcase />
            </div>
            <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: 8 }}>
              {filtroEstado === 'todas' ? 'No tienes ofertas aún' : `No hay ofertas ${filtroEstado}s`}
            </h4>
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14, maxWidth: 300, margin: '0 auto 20px' }}>
              Publica tu primera oferta y empieza a recibir postulaciones de trabajadores cercanos.
            </p>
            <button
              onClick={() => navigate('/empleador/publicar-oferta')}
              style={{
                padding: '10px 20px', borderRadius: 10,
                backgroundColor: 'hsl(var(--primary))', color: 'white',
                border: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
              }}
            >
              Publicar primera oferta
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
            {ofertasFiltradas.map(oferta => {
              const ec = estadoConfig[oferta.estado] || estadoConfig.borrador
              return (
                <div
                  key={oferta.id}
                  style={{
                    backgroundColor: 'hsl(var(--surface))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 14, padding: 20,
                    boxShadow: 'var(--shadow-xs)',
                    transition: 'all 200ms ease',
                    display: 'flex', flexDirection: 'column', gap: 12,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                    e.currentTarget.style.transform = 'translateY(-1px)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-xs)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {/* Header oferta */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{
                      color: 'hsl(var(--text-primary))', flex: 1,
                      paddingRight: 12, lineHeight: 1.4, fontSize: 15,
                    }}>
                      {oferta.titulo}
                    </h4>
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: '3px 8px',
                      borderRadius: 9999, flexShrink: 0,
                      backgroundColor: ec.bg, color: ec.color,
                    }}>
                      {ec.label}
                    </span>
                  </div>

                  {/* Meta */}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                      💰 ${Number(oferta.pago_monto).toLocaleString()} / {oferta.pago_tipo}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                      <IconMapPin /> {oferta.ciudad}
                    </span>
                    <span style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      fontSize: 12, fontWeight: 600,
                      color: Number(oferta.total_postulaciones) > 0 ? 'hsl(var(--primary))' : 'hsl(var(--text-tertiary))',
                    }}>
                      <IconUsers /> {oferta.total_postulaciones} postulaciones
                    </span>
                  </div>

                  {/* Acciones */}
                  <div style={{
                    display: 'flex', gap: 6, paddingTop: 8,
                    borderTop: '1px solid hsl(var(--border))',
                    flexWrap: 'wrap',
                  }}>
                    <button
                      onClick={() => navigate(`/empleador/candidatos/${oferta.id}`)}
                      style={{
                        flex: 1, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: 5,
                        padding: '7px 10px', borderRadius: 8,
                        backgroundColor: 'hsl(var(--primary-muted))',
                        color: 'hsl(var(--primary))',
                        border: 'none', cursor: 'pointer',
                        fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                      }}
                    >
                      <IconUsers /> Candidatos
                    </button>

                    <button
                      onClick={() => navigate(`/empleador/editar-oferta/${oferta.id}`)}
                      style={{
                        padding: '7px 10px', borderRadius: 8,
                        backgroundColor: 'hsl(var(--surface-muted))',
                        color: 'hsl(var(--text-secondary))',
                        border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 4,
                        fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                      }}
                    >
                      <IconEdit /> Editar
                    </button>

                    <button
                      onClick={() => handleDuplicar(oferta.id)}
                      style={{
                        padding: '7px 10px', borderRadius: 8,
                        backgroundColor: 'hsl(var(--surface-muted))',
                        color: 'hsl(var(--text-secondary))',
                        border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 4,
                        fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                      }}
                    >
                      <IconCopy />
                    </button>

                    {oferta.estado === 'publicada' && (
                      <button
                        onClick={() => handleCambiarEstado(oferta.id, 'cancelada')}
                        style={{
                          padding: '7px 10px', borderRadius: 8,
                          backgroundColor: 'hsl(var(--error-muted))',
                          color: 'hsl(var(--error))',
                          border: 'none', cursor: 'pointer',
                          fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                        }}
                      >
                        Pausar
                      </button>
                    )}

                    {oferta.estado === 'cancelada' && (
                      <button
                        onClick={() => handleCambiarEstado(oferta.id, 'publicada')}
                        style={{
                          padding: '7px 10px', borderRadius: 8,
                          backgroundColor: 'hsl(var(--success-muted))',
                          color: 'hsl(var(--success))',
                          border: 'none', cursor: 'pointer',
                          fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                        }}
                      >
                        Activar
                      </button>
                    )}

                    {['borrador', 'cancelada'].includes(oferta.estado) && (
                      <button
                        onClick={() => handleEliminar(oferta.id)}
                        style={{
                          padding: '7px 10px', borderRadius: 8,
                          backgroundColor: 'transparent',
                          color: 'hsl(var(--error))',
                          border: '1px solid hsl(var(--error) / 0.3)',
                          cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 4,
                          fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                        }}
                      >
                        <IconTrash />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
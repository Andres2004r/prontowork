import { useState, useEffect } from 'react'
import { obtenerPerfilPublico } from '../../services/auth.service'

const IconX = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IconStar = ({ filled }) => <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'hsl(var(--warning))' : 'none'} stroke="hsl(var(--warning))" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
const IconCheck = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>

export default function PerfilPublicoModal({ usuarioId, onCerrar }) {
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await obtenerPerfilPublico(usuarioId)
        setPerfil(datos)
        } catch {
        setError('No se pudo cargar el perfil')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [usuarioId])

  const initiales = perfil?.nombre?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'
  const calificacion = Number(perfil?.calificacion_prom) || 0

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onCerrar()}
    >
      <div style={{ backgroundColor: 'hsl(var(--surface))', borderRadius: 20, width: '100%', maxWidth: 460, maxHeight: '85vh', overflowY: 'auto', boxShadow: 'var(--shadow-xl)' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid hsl(var(--border))', position: 'sticky', top: 0, backgroundColor: 'hsl(var(--surface))', borderRadius: '20px 20px 0 0', zIndex: 1 }}>
          <h4 style={{ color: 'hsl(var(--text-primary))' }}>Perfil</h4>
          <button onClick={onCerrar} style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: 'hsl(var(--surface-muted))', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconX />
          </button>
        </div>

        {/* Contenido */}
        <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          {cargando ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid hsl(var(--primary-muted))', borderTopColor: 'hsl(var(--primary))', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : error ? (
            <p style={{ textAlign: 'center', color: 'hsl(var(--error))', fontSize: 14 }}>{error}</p>
          ) : perfil && (
            <>
              {/* Info principal */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                {perfil.foto_url ? (
                  <img src={perfil.foto_url} alt={perfil.nombre} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '2px solid hsl(var(--border))' }} />
                ) : (
                  <div style={{ width: 72, height: 72, borderRadius: '50%', backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, flexShrink: 0 }}>
                    {initiales}
                  </div>
                )}

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <h3 style={{ color: 'hsl(var(--text-primary))', margin: 0 }}>{perfil.nombre}</h3>
                    {perfil.verificado === 'verificado' && (
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 9999, backgroundColor: 'hsl(var(--success-muted))', color: 'hsl(var(--success))', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <IconCheck /> Verificado
                      </span>
                    )}
                  </div>

                  {perfil.ciudad && (
                    <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', marginBottom: 6 }}>
                      📍 {perfil.ciudad}
                    </p>
                  )}

                  {/* Calificación */}
                  {calificacion > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ display: 'flex', gap: 2 }}>
                        {[1,2,3,4,5].map(s => <IconStar key={s} filled={s <= Math.round(calificacion)} />)}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'hsl(var(--text-primary))' }}>
                        {calificacion.toFixed(1)}
                      </span>
                      <span style={{ fontSize: 12, color: 'hsl(var(--text-tertiary))' }}>
                        ({perfil.tipo === 'trabajador' ? perfil.total_trabajos : perfil.total_contrataciones} {perfil.tipo === 'trabajador' ? 'trabajos' : 'contrataciones'})
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Datos específicos */}
              {perfil.tipo === 'empleador' && perfil.empresa_nombre && (
                <div style={{ backgroundColor: 'hsl(var(--surface-muted))', borderRadius: 12, padding: '12px 16px' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>Empresa</p>
                  <p style={{ fontSize: 14, color: 'hsl(var(--text-primary))', fontWeight: 500 }}>{perfil.empresa_nombre}</p>
                  {perfil.sector && <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', marginTop: 2 }}>{perfil.sector}</p>}
                </div>
              )}

              {perfil.tipo === 'trabajador' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {perfil.experiencia_anios > 0 && (
                    <div style={{ backgroundColor: 'hsl(var(--surface-muted))', borderRadius: 12, padding: '12px 16px' }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>Experiencia</p>
                      <p style={{ fontSize: 14, fontWeight: 700, color: 'hsl(var(--primary))' }}>{perfil.experiencia_anios} años</p>
                    </div>
                  )}
                  <div style={{ backgroundColor: 'hsl(var(--surface-muted))', borderRadius: 12, padding: '12px 16px' }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>Disponibilidad</p>
                    <p style={{ fontSize: 13, fontWeight: 600, color: perfil.disponible ? 'hsl(var(--success))' : 'hsl(var(--text-secondary))' }}>
                      {perfil.disponible ? 'Disponible' : 'No disponible'}
                    </p>
                  </div>
                </div>
              )}

              {/* Descripción */}
              {perfil.descripcion && (
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>Acerca de</p>
                  <p style={{ fontSize: 14, color: 'hsl(var(--text-secondary))', lineHeight: 1.7 }}>{perfil.descripcion}</p>
                </div>
              )}

              {/* Habilidades trabajador */}
              {perfil.tipo === 'trabajador' && perfil.habilidades?.length > 0 && (
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>Habilidades</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {perfil.habilidades.map((h, i) => (
                      <span key={i} style={{ fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 9999, backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))' }}>
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Reseñas */}
              {perfil.resenas?.length > 0 && (
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>
                    Reseñas recientes
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {perfil.resenas.map((r, i) => (
                      <div key={i} style={{ backgroundColor: 'hsl(var(--surface-muted))', borderRadius: 12, padding: '12px 16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                              {r.autor_nombre?.[0]?.toUpperCase()}
                            </div>
                            <p style={{ fontSize: 13, fontWeight: 600, color: 'hsl(var(--text-primary))' }}>{r.autor_nombre}</p>
                          </div>
                          <div style={{ display: 'flex', gap: 2 }}>
                            {[1,2,3,4,5].map(s => <IconStar key={s} filled={s <= r.puntuacion} />)}
                          </div>
                        </div>
                        <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', lineHeight: 1.6, fontStyle: 'italic' }}>
                          "{r.comentario}"
                        </p>
                        <p style={{ fontSize: 11, color: 'hsl(var(--text-tertiary))', marginTop: 4 }}>
                          {new Date(r.created_at).toLocaleDateString('es-CO')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {perfil.resenas?.length === 0 && (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <p style={{ fontSize: 13, color: 'hsl(var(--text-tertiary))' }}>Aún no tiene reseñas</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
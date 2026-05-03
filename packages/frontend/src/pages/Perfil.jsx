import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useToast } from '../hooks/useToast'
import { useDarkMode } from '../hooks/useDarkMode'
import { obtenerPerfil, actualizarPerfil } from '../services/auth.service'
import SubirFotoPerfil from '../components/perfil/SubirFotoPerfil'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconChevronLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
const IconEdit = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
const IconCheck = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
const IconX = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IconShield = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
const IconLogOut = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
const IconStar = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="hsl(var(--warning))" stroke="hsl(var(--warning))" strokeWidth="0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>

function Campo({ label, value, editando, name, onChange, type = 'text', placeholder, hint }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </label>
      {editando ? (
        <input
          name={name}
          type={type}
          value={value || ''}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="off"
          style={{
            width: '100%', padding: '10px 14px', fontSize: 15,
            fontFamily: 'inherit',
            border: '1.5px solid hsl(var(--border))',
            borderRadius: 10,
            backgroundColor: 'hsl(var(--surface))',
            color: 'hsl(var(--text-primary))',
            outline: 'none', transition: 'all 200ms ease',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'hsl(var(--primary))'
            e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary-muted))'
          }}
          onBlur={e => {
            e.target.style.borderColor = 'hsl(var(--border))'
            e.target.style.boxShadow = 'none'
          }}
        />
      ) : (
        <p style={{ fontSize: 15, color: value ? 'hsl(var(--text-primary))' : 'hsl(var(--text-tertiary))', padding: '2px 0' }}>
          {value || 'No especificado'}
        </p>
      )}
      {hint && editando && (
        <p style={{ fontSize: 12, color: 'hsl(var(--text-tertiary))', marginTop: 4 }}>{hint}</p>
      )}
    </div>
  )
}

export default function Perfil() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()
  const { toasts, dismiss, success, error: toastError } = useToast()

  const [perfil, setPerfil] = useState(null)
  const [editando, setEditando] = useState(false)
  const [form, setForm] = useState({})
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    const cargar = async () => {
      try {
        const datos = await obtenerPerfil()
        setPerfil(datos)
        setForm(datos)
      } catch {
        toastError('No se pudo cargar el perfil')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleGuardar = async () => {
    setGuardando(true)
    try {
      const actualizado = await actualizarPerfil(form)
      setPerfil(actualizado.perfil)
      setEditando(false)
      success('Perfil actualizado correctamente')
    } catch {
      toastError('Error al guardar los cambios')
    } finally {
      setGuardando(false)
    }
  }

  const esTrabajador = usuario?.tipo === 'trabajador'
 // const initiales = usuario?.nombre?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  if (cargando) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid hsl(var(--primary-muted))', borderTopColor: 'hsl(var(--primary))', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>Cargando perfil...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>

      {/* Toasts */}
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 16px', borderRadius: 12, minWidth: 280,
            backgroundColor: t.type === 'success' ? 'hsl(var(--success-muted))' : 'hsl(var(--error-muted))',
            border: `1px solid ${t.type === 'success' ? 'hsl(var(--success) / 0.2)' : 'hsl(var(--error) / 0.2)'}`,
            boxShadow: 'var(--shadow-lg)',
          }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: t.type === 'success' ? 'hsl(var(--success))' : 'hsl(var(--error))' }}>
              {t.message}
            </span>
            <button onClick={() => dismiss(t.id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-tertiary))' }}>
              <IconX />
            </button>
          </div>
        ))}
      </div>

      {/* NAVBAR */}
      <nav style={{ backgroundColor: 'hsl(var(--surface))', borderBottom: '1px solid hsl(var(--border))', position: 'sticky', top: 0, zIndex: 40, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
          <button
            onClick={() => navigate(-1)}
            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))', fontSize: 13, fontWeight: 500, fontFamily: 'inherit' }}
          >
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

          <button
            onClick={() => { cerrarSesion(); navigate('/login') }}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px', borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--error))', fontSize: 13, fontFamily: 'inherit', fontWeight: 500 }}
          >
            <IconLogOut /> Salir
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 20px' }}>

        {/* CARD PRINCIPAL */}
        <div style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 20, overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>

          {/* Header con foto */}
          <div style={{
            padding: '32px 32px 24px',
            background: 'linear-gradient(135deg, hsl(var(--primary-muted)) 0%, hsl(var(--surface)) 100%)',
            borderBottom: '1px solid hsl(var(--border))',
            display: 'flex', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap',
          }}>
            <SubirFotoPerfil
              fotoActual={perfil?.foto_url}
              onExito={url => setPerfil({ ...perfil, foto_url: url })}
            />

            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                <h2 style={{ color: 'hsl(var(--text-primary))', margin: 0 }}>
                  {perfil?.nombre}
                </h2>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '2px 8px',
                  borderRadius: 9999,
                  backgroundColor: esTrabajador ? 'hsl(var(--primary-muted))' : 'hsl(var(--info-muted))',
                  color: esTrabajador ? 'hsl(var(--primary))' : 'hsl(var(--info))',
                }}>
                  {esTrabajador ? 'Trabajador' : 'Empleador'}
                </span>
                {perfil?.verificado === 'verificado' && (
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 9999, backgroundColor: 'hsl(var(--success-muted))', color: 'hsl(var(--success))' }}>
                    ✓ Verificado
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {perfil?.ciudad && (
                  <span style={{ fontSize: 13, color: 'hsl(var(--text-secondary))' }}>
                    📍 {perfil.ciudad}
                  </span>
                )}
                {esTrabajador && perfil?.calificacion_prom > 0 && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'hsl(var(--text-secondary))' }}>
                    <IconStar /> {perfil.calificacion_prom} · {perfil.total_trabajos} trabajos
                  </span>
                )}
                {!esTrabajador && perfil?.calificacion_prom > 0 && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'hsl(var(--text-secondary))' }}>
                    <IconStar /> {perfil.calificacion_prom} · {perfil.total_contrataciones} contrataciones
                  </span>
                )}
              </div>
            </div>

            {/* Botón editar */}
            {!editando ? (
              <button
                onClick={() => setEditando(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 9,
                  backgroundColor: 'hsl(var(--surface))',
                  color: 'hsl(var(--text-primary))',
                  border: '1.5px solid hsl(var(--border))',
                  cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                  transition: 'all 200ms ease',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'hsl(var(--primary))'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'hsl(var(--border))'}
              >
                <IconEdit /> Editar perfil
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => { setEditando(false); setForm(perfil) }}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 9, backgroundColor: 'hsl(var(--surface-muted))', color: 'hsl(var(--text-secondary))', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}
                >
                  <IconX /> Cancelar
                </button>
                <button
                  onClick={handleGuardar}
                  disabled={guardando}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px', borderRadius: 9, backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', opacity: guardando ? 0.7 : 1 }}
                >
                  <IconCheck /> {guardando ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            )}
          </div>

          {/* Campos */}
          <div style={{ padding: '28px 32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px 32px' }}>

            {/* CORRECCIÓN: Se cambió perfil?.email por form?.email */}
            <Campo label="Correo electrónico" value={form?.email} editando={editando} name="email" onChange={handleChange} type="email" placeholder="tu@correo.com" />
            
            {/* CORRECCIÓN: Se cambió perfil?.telefono por form?.telefono y editando={false} por editando={editando} */}
            <Campo label="Teléfono" value={form?.telefono} editando={editando} name="telefono" onChange={handleChange} placeholder="Tu número de teléfono" />
            
            <Campo label="Ciudad" value={form?.ciudad} editando={editando} name="ciudad" onChange={handleChange} placeholder="Medellín, Bogotá..." />

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Descripción
              </label>
              {editando ? (
                <textarea
                  name="descripcion"
                  value={form?.descripcion || ''}
                  onChange={handleChange}
                  placeholder="Cuéntanos sobre ti, tus habilidades y experiencia..."
                  autoComplete="off"
                  rows={3}
                  style={{ width: '100%', padding: '10px 14px', fontSize: 15, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none', resize: 'none', transition: 'all 200ms ease' }}
                  onFocus={e => { e.target.style.borderColor = 'hsl(var(--primary))'; e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary-muted))' }}
                  onBlur={e => { e.target.style.borderColor = 'hsl(var(--border))'; e.target.style.boxShadow = 'none' }}
                />
              ) : (
                <p style={{ fontSize: 15, color: perfil?.descripcion ? 'hsl(var(--text-primary))' : 'hsl(var(--text-tertiary))', lineHeight: 1.7 }}>
                  {perfil?.descripcion || 'Sin descripción'}
                </p>
              )}
            </div>

            {/* Campos exclusivos trabajador */}
            {esTrabajador && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Años de experiencia
                  </label>
                  {editando ? (
                    <input
                      type="number" name="experiencia_anios"
                      value={form?.experiencia_anios || 0}
                      onChange={handleChange} min={0} max={50}
                      autoComplete="off"
                      style={{ width: '100%', padding: '10px 14px', fontSize: 15, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none' }}
                      onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                      onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                    />
                  ) : (
                    <p style={{ fontSize: 15, color: 'hsl(var(--text-primary))' }}>
                      {perfil?.experiencia_anios || 0} años
                    </p>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Disponibilidad
                  </label>
                  {editando ? (
                    <select name="disponible" value={form?.disponible} onChange={handleChange}
                      style={{ width: '100%', padding: '10px 14px', fontSize: 15, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none' }}>
                      <option value={true}>Disponible</option>
                      <option value={false}>No disponible</option>
                    </select>
                  ) : (
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      fontSize: 13, fontWeight: 600, padding: '4px 10px', borderRadius: 9999,
                      backgroundColor: perfil?.disponible ? 'hsl(var(--success-muted))' : 'hsl(var(--surface-muted))',
                      color: perfil?.disponible ? 'hsl(var(--success))' : 'hsl(var(--text-secondary))',
                    }}>
                      {perfil?.disponible ? '● Disponible' : '○ No disponible'}
                    </span>
                  )}
                </div>

                {/* Verificación */}
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Verificación KYC
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 9999,
                      backgroundColor: perfil?.verificado === 'verificado' ? 'hsl(var(--success-muted))' : perfil?.verificado === 'pendiente' ? 'hsl(var(--warning-muted))' : 'hsl(var(--surface-muted))',
                      color: perfil?.verificado === 'verificado' ? 'hsl(var(--success))' : perfil?.verificado === 'pendiente' ? 'hsl(var(--warning))' : 'hsl(var(--text-secondary))',
                    }}>
                      {perfil?.verificado === 'verificado' ? '✓ Verificado' : perfil?.verificado === 'pendiente' ? '⏳ En revisión' : '⚠ Sin verificar'}
                    </span>
                    {perfil?.verificado !== 'verificado' && (
                      <button
                        onClick={() => navigate('/verificacion')}
                        style={{ fontSize: 12, color: 'hsl(var(--primary))', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <IconShield /> Verificar →
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Campos exclusivos empleador */}
            {!esTrabajador && (
              <>
                <Campo label="Empresa" value={form?.empresa_nombre} editando={editando} name="empresa_nombre" onChange={handleChange} placeholder="Nombre de la empresa" />
                <Campo label="Sector" value={form?.sector} editando={editando} name="sector" onChange={handleChange} placeholder="Construcción, Servicios..." />
                <Campo label="Sitio web" value={form?.sitio_web} editando={editando} name="sitio_web" onChange={handleChange} type="url" placeholder="https://..." />
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
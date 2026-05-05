import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDarkMode } from '../hooks/useDarkMode'
import api from '../services/api'
import SubirDocumentosKYC from '../components/kyc/SubirDocumentosKYC'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconChevronLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
const IconShield = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
const IconCheck = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>

export default function Verificacion() {
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()

  const [estado, setEstado] = useState(null)
  const [form, setForm] = useState({ cedula_numero: '', cedula_foto_url: '', selfie_url: '' })
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const cargarEstado = async () => {
      try {
        const response = await api.get('/kyc/estado')
        setEstado(response.data)
      } catch (err) {
        console.error('Error cargando estado KYC:', err)
      } finally {
        setCargando(false)
      }
    }
    const timer = setTimeout(cargarEstado, 0)
    return () => clearTimeout(timer)
  }, [])

  const handleSubmit = async () => {
    setError('')
    setMensaje('')
    if (!form.cedula_numero || !form.cedula_foto_url) {
      return setError('El número de cédula y la foto son obligatorios')
    }
    setEnviando(true)
    try {
      const response = await api.post('/kyc/solicitar', form)
      setMensaje(response.data.mensaje)
      const r = await api.get('/kyc/estado')
      setEstado(r.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar la solicitud')
    } finally {
      setEnviando(false)
    }
  }

  const estadoConfig = {
    pendiente:  { bg: 'hsl(var(--warning-muted))', color: 'hsl(var(--warning))', icon: '⏳', label: 'En revisión', desc: 'Tus documentos están siendo revisados. Te notificaremos en 24 horas.' },
    verificado: { bg: 'hsl(var(--success-muted))', color: 'hsl(var(--success))', icon: '✓', label: 'Verificado', desc: 'Tu identidad ha sido verificada. Los empleadores pueden confiar en tu perfil.' },
    rechazado:  { bg: 'hsl(var(--error-muted))',   color: 'hsl(var(--error))',   icon: '✕', label: 'Rechazado', desc: 'Tus documentos fueron rechazados. Por favor envía nuevamente con mejor calidad.' },
  }

  if (cargando) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid hsl(var(--primary-muted))', borderTopColor: 'hsl(var(--primary))', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  const ec = estadoConfig[estado?.verificado]

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>

      <nav style={{ backgroundColor: 'hsl(var(--surface))', borderBottom: '1px solid hsl(var(--border))', position: 'sticky', top: 0, zIndex: 40, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
          <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))', fontSize: 13, fontWeight: 500, fontFamily: 'inherit' }}>
            <IconChevronLeft /> Volver
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, backgroundColor: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconZap /></div>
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

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        <div>
          <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 4 }}>Verificación de identidad</h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>
            Verifica tu identidad para generar más confianza con los empleadores
          </p>
        </div>

        {/* Estado actual */}
        {ec && (
          <div style={{ padding: '16px 20px', borderRadius: 14, backgroundColor: ec.bg, border: `1px solid ${ec.color}30`, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: ec.color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
              {ec.icon}
            </div>
            <div>
              <p style={{ fontWeight: 700, color: ec.color, fontSize: 14, marginBottom: 3 }}>{ec.label}</p>
              <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', lineHeight: 1.6 }}>{ec.desc}</p>
            </div>
          </div>
        )}

        {/* Beneficios */}
        {estado?.verificado !== 'verificado' && (
          <div style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14, padding: '20px 24px', boxShadow: 'var(--shadow-xs)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IconShield />
              </div>
              <h4 style={{ color: 'hsl(var(--text-primary))' }}>¿Por qué verificar?</h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Tu perfil aparece con insignia de verificado',
                'Genera más confianza con los empleadores',
                'Accedes a más y mejores oportunidades',
                'Protege a toda la comunidad de fraudes',
              ].map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <IconCheck />
                  </div>
                  <p style={{ fontSize: 14, color: 'hsl(var(--text-secondary))' }}>{b}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Formulario */}
        {estado?.verificado !== 'verificado' && (
          <div style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14, padding: '20px 24px', boxShadow: 'var(--shadow-xs)' }}>
            <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: 20 }}>Enviar documentos</h4>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Número de cédula *
              </label>
              <input
                type="text"
                value={form.cedula_numero}
                onChange={e => setForm({ ...form, cedula_numero: e.target.value })}
                placeholder="Ej: 1234567890"
                autoComplete="off"
                style={{ width: '100%', padding: '10px 14px', fontSize: 15, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none', transition: 'all 200ms ease' }}
                onFocus={e => { e.target.style.borderColor = 'hsl(var(--primary))'; e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary-muted))' }}
                onBlur={e => { e.target.style.borderColor = 'hsl(var(--border))'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            <SubirDocumentosKYC
              onExito={datos => {
                setMensaje('Documentos subidos. Ahora envía tu solicitud.')
                setForm(prev => ({
                  ...prev,
                  cedula_foto_url: datos.archivos?.cedula_foto_url || '',
                  selfie_url: datos.archivos?.selfie_url || ''
                }))
              }}
            />

            <div style={{ backgroundColor: 'hsl(var(--info-muted))', border: '1px solid hsl(var(--info) / 0.2)', borderRadius: 10, padding: '12px 14px', marginTop: 16 }}>
              <p style={{ fontSize: 12, color: 'hsl(var(--text-secondary))', lineHeight: 1.7 }}>
                🔒 <strong>Ley 1581/2012:</strong> Tu información será usada únicamente para verificar tu identidad. Tienes derecho a solicitar su eliminación escribiendo a privacidad@prontowork.co
              </p>
            </div>

            {mensaje && (
              <div style={{ backgroundColor: 'hsl(var(--success-muted))', border: '1px solid hsl(var(--success) / 0.2)', borderRadius: 10, padding: '12px 14px', marginTop: 12, fontSize: 13, color: 'hsl(var(--success))', fontWeight: 500 }}>
                {mensaje}
              </div>
            )}

            {error && (
              <div style={{ backgroundColor: 'hsl(var(--error-muted))', border: '1px solid hsl(var(--error) / 0.2)', borderRadius: 10, padding: '12px 14px', marginTop: 12, fontSize: 13, color: 'hsl(var(--error))', fontWeight: 500 }}>
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={enviando || !form.cedula_numero || !form.cedula_foto_url}
              style={{
                width: '100%', padding: '13px 20px', marginTop: 16,
                fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
                backgroundColor: form.cedula_numero && form.cedula_foto_url ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                color: form.cedula_numero && form.cedula_foto_url ? 'white' : 'hsl(var(--text-tertiary))',
                border: 'none', borderRadius: 10,
                cursor: form.cedula_numero && form.cedula_foto_url ? 'pointer' : 'not-allowed',
                transition: 'all 200ms ease', minHeight: 48,
                opacity: enviando ? 0.7 : 1,
              }}
            >
              {enviando ? 'Enviando solicitud...' : 'Enviar para verificación'}
            </button>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
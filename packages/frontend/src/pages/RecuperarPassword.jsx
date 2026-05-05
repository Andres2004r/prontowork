import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { solicitarRecuperacion } from '../services/auth.service'
import { useDarkMode } from '../hooks/useDarkMode'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconMail = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
const IconArrowRight = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>

export default function RecuperarPassword() {
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [focused, setFocused] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      await solicitarRecuperacion(email)
      setEnviado(true)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar el correo')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))', display: 'flex', flexDirection: 'column' }}>

      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--surface))' }}>
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconZap /></div>
          <span style={{ fontWeight: 700, fontSize: 17, color: 'hsl(var(--text-primary))', letterSpacing: '-0.02em' }}>
            Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
          </span>
        </div>
        <button onClick={() => setDark(!dark)} style={{ padding: 8, borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))' }}>
          {dark ? <IconSun /> : <IconMoon />}
        </button>
      </header>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          {enviado ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: 'hsl(var(--primary-muted))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>
                📧
              </div>
              <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 8 }}>Revisa tu correo</h2>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 15, lineHeight: 1.7, marginBottom: 28 }}>
                Si ese correo está registrado, recibirás un código de 6 dígitos en los próximos minutos.
              </p>
              <Link to="/resetear-password" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '13px 20px', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', borderRadius: 10, textDecoration: 'none', marginBottom: 12 }}>
                Ingresar el código <IconArrowRight />
              </Link>
              <Link to="/login" style={{ display: 'block', textAlign: 'center', fontSize: 14, color: 'hsl(var(--text-tertiary))', textDecoration: 'none' }}>
                Volver al login
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 6 }}>Recuperar contraseña</h2>
                <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 15 }}>
                  Ingresa tu correo y te enviaremos un código para restablecerla
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>
                    Correo electrónico
                  </label>
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: focused ? 'hsl(var(--primary))' : 'hsl(var(--text-tertiary))', transition: 'color 200ms', pointerEvents: 'none' }}>
                      <IconMail />
                    </div>
                    <input
                      type="email" value={email} onChange={e => { setEmail(e.target.value); setError('') }}
                      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                      placeholder="tu@correo.com" required autoComplete="off"
                      style={{ width: '100%', padding: '11px 14px 11px 42px', fontSize: 15, fontFamily: 'inherit', border: `1.5px solid ${focused ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`, borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none', boxShadow: focused ? '0 0 0 3px hsl(var(--primary-muted))' : 'none', transition: 'all 200ms ease' }}
                    />
                  </div>
                </div>

                {error && (
                  <div style={{ backgroundColor: 'hsl(var(--error-muted))', border: '1px solid hsl(var(--error) / 0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'hsl(var(--error))', fontWeight: 500 }}>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={cargando} style={{ width: '100%', padding: '13px 20px', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', backgroundColor: cargando ? 'hsl(var(--primary) / 0.7)' : 'hsl(var(--primary))', color: 'white', border: 'none', borderRadius: 10, cursor: cargando ? 'not-allowed' : 'pointer', minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  onMouseEnter={e => { if (!cargando) e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))' }}
                  onMouseLeave={e => { if (!cargando) e.currentTarget.style.backgroundColor = 'hsl(var(--primary))' }}
                >
                  {cargando ? 'Enviando...' : 'Enviar código'}
                </button>

                <Link to="/login" style={{ display: 'block', textAlign: 'center', fontSize: 14, color: 'hsl(var(--text-tertiary))', textDecoration: 'none' }}>
                  ← Volver al login
                </Link>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
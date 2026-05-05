import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { resetearPassword } from '../services/auth.service'
import { useDarkMode } from '../hooks/useDarkMode'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconEye = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
const IconEyeOff = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>

export default function ResetearPassword() {
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()
  const [form, setForm] = useState({ token: '', nuevaPassword: '', confirmarPassword: '' })
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState(false)
  const [verPassword, setVerPassword] = useState(false)

  const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (form.nuevaPassword !== form.confirmarPassword) return setError('Las contraseñas no coinciden')
    if (form.nuevaPassword.length < 8) return setError('La contraseña debe tener mínimo 8 caracteres')
    setCargando(true)
    try {
      await resetearPassword(form.token, form.nuevaPassword)
      setExito(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al resetear la contraseña')
    } finally {
      setCargando(false)
    }
  }

  const inputStyle = { width: '100%', padding: '11px 14px', fontSize: 15, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none', transition: 'all 200ms ease' }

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

          {exito ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: 'hsl(var(--success-muted))', color: 'hsl(var(--success))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>✓</div>
              <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 8 }}>¡Contraseña actualizada!</h2>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 15 }}>Redirigiendo al login en 3 segundos...</p>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 6 }}>Nueva contraseña</h2>
                <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 15 }}>
                  Ingresa el código que recibiste y tu nueva contraseña
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>Código de 6 dígitos</label>
                  <input name="token" value={form.token} onChange={handleChange} placeholder="000000" maxLength={6} required autoComplete="off"
                    style={{ ...inputStyle, textAlign: 'center', fontSize: 24, fontWeight: 700, letterSpacing: '0.2em' }}
                    onFocus={e => { e.target.style.borderColor = 'hsl(var(--primary))'; e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary-muted))' }}
                    onBlur={e => { e.target.style.borderColor = 'hsl(var(--border))'; e.target.style.boxShadow = 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>Nueva contraseña</label>
                  <div style={{ position: 'relative' }}>
                    <input name="nuevaPassword" type={verPassword ? 'text' : 'password'} value={form.nuevaPassword} onChange={handleChange} placeholder="Mínimo 8 caracteres" required autoComplete="off"
                      style={{ ...inputStyle, paddingRight: 44 }}
                      onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                      onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                    />
                    <button type="button" onClick={() => setVerPassword(!verPassword)} style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-tertiary))', padding: 0 }}>
                      {verPassword ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>Confirmar contraseña</label>
                  <input name="confirmarPassword" type="password" value={form.confirmarPassword} onChange={handleChange} placeholder="Repite tu contraseña" required autoComplete="off"
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                    onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                  />
                </div>

                {error && (
                  <div style={{ backgroundColor: 'hsl(var(--error-muted))', border: '1px solid hsl(var(--error) / 0.2)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'hsl(var(--error))', fontWeight: 500 }}>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={cargando} style={{ width: '100%', padding: '13px 20px', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', backgroundColor: cargando ? 'hsl(var(--primary) / 0.7)' : 'hsl(var(--primary))', color: 'white', border: 'none', borderRadius: 10, cursor: cargando ? 'not-allowed' : 'pointer', minHeight: 48 }}
                  onMouseEnter={e => { if (!cargando) e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))' }}
                  onMouseLeave={e => { if (!cargando) e.currentTarget.style.backgroundColor = 'hsl(var(--primary))' }}
                >
                  {cargando ? 'Actualizando...' : 'Actualizar contraseña'}
                </button>

                <Link to="/recuperar-password" style={{ display: 'block', textAlign: 'center', fontSize: 14, color: 'hsl(var(--text-tertiary))', textDecoration: 'none' }}>
                  ← Volver a solicitar código
                </Link>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
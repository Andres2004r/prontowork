import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { login } from '../services/auth.service'
import { useDarkMode } from '../hooks/useDarkMode'

const IconZap = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconMail = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
const IconLock = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
const IconEye = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
const IconEyeOff = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>

export default function Login() {
  const navigate = useNavigate()
  const { guardarSesion } = useAuth()
  const [dark, setDark] = useDarkMode()

  const [form, setForm] = useState({ identificador: '', password: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)
  const [focused, setFocused] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const datos = await login(form.identificador, form.password)
      guardarSesion(datos.token, datos.usuario)
      if (datos.usuario.tipo === 'trabajador') {
        navigate('/trabajador/dashboard')
      } else {
        navigate('/empleador/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Credenciales incorrectas')
    } finally {
      setCargando(false)
    }
  }

  const inputStyle = (field) => ({
    width: '100%',
    padding: '11px 14px 11px 42px',
    fontSize: '15px',
    fontFamily: 'inherit',
    border: `1.5px solid ${error && field === 'identificador'
      ? 'hsl(var(--error))'
      : focused === field
      ? 'hsl(var(--primary))'
      : 'hsl(var(--border))'}`,
    borderRadius: '10px',
    backgroundColor: 'hsl(var(--surface))',
    color: 'hsl(var(--text-primary))',
    outline: 'none',
    boxShadow: focused === field ? '0 0 0 3px hsl(var(--primary-muted))' : 'none',
    transition: 'all 200ms ease',
  })

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'hsl(var(--background))',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 24px',
          borderBottom: '1px solid hsl(var(--border))',
          backgroundColor: 'hsl(var(--surface))',
        }}
      >
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div
            style={{
              width: 32, height: 32,
              borderRadius: 9,
              backgroundColor: 'hsl(var(--primary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <IconZap />
          </div>
          <span
            style={{
              fontWeight: 700, fontSize: 17,
              color: 'hsl(var(--text-primary))',
              letterSpacing: '-0.02em',
            }}
          >
            Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setDark(!dark)}
            style={{
              padding: 8, borderRadius: 8,
              backgroundColor: 'transparent',
              border: 'none', cursor: 'pointer',
              color: 'hsl(var(--text-secondary))',
            }}
          >
            {dark ? <IconSun /> : <IconMoon />}
          </button>
          <span style={{ fontSize: 14, color: 'hsl(var(--text-secondary))' }}>
            ¿No tienes cuenta?
          </span>
          <Link
            to="/registro"
            style={{
              fontSize: 14, fontWeight: 600,
              color: 'hsl(var(--primary))',
              textDecoration: 'none',
            }}
          >
            Crear cuenta
          </Link>
        </div>
      </header>

      {/* Contenido */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Título */}
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 6 }}>
              Bienvenido de nuevo
            </h2>
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 15 }}>
              Ingresa con tu correo o número de teléfono
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Campo identificador */}
              <div>
                <label
                  style={{
                    display: 'block', fontSize: 13,
                    fontWeight: 600, marginBottom: 6,
                    color: 'hsl(var(--text-primary))',
                  }}
                >
                  Correo o teléfono
                </label>
                <div style={{ position: 'relative' }}>
                  <div
                    style={{
                      position: 'absolute', left: 13, top: '50%',
                      transform: 'translateY(-50%)',
                      color: focused === 'identificador'
                        ? 'hsl(var(--primary))'
                        : 'hsl(var(--text-tertiary))',
                      transition: 'color 200ms',
                      pointerEvents: 'none',
                    }}
                  >
                    <IconMail />
                  </div>
                  <input
                    type="text"
                    name="identificador"
                    value={form.identificador}
                    onChange={handleChange}
                    onFocus={() => setFocused('identificador')}
                    onBlur={() => setFocused('')}
                    placeholder="tu@correo.com o 3001234567"
                    style={inputStyle('identificador')}
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              {/* Campo password */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <label
                    style={{
                      fontSize: 13, fontWeight: 600,
                      color: 'hsl(var(--text-primary))',
                    }}
                  >
                    Contraseña
                  </label>
                  <Link
                    to="/recuperar-password"
                    style={{
                      fontSize: 12, color: 'hsl(var(--primary))',
                      textDecoration: 'none', fontWeight: 500,
                    }}
                  >
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <div
                    style={{
                      position: 'absolute', left: 13, top: '50%',
                      transform: 'translateY(-50%)',
                      color: focused === 'password'
                        ? 'hsl(var(--primary))'
                        : 'hsl(var(--text-tertiary))',
                      transition: 'color 200ms',
                      pointerEvents: 'none',
                    }}
                  >
                    <IconLock />
                  </div>
                  <input
                    type={verPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused('')}
                    placeholder="Mínimo 8 caracteres"
                    style={{ ...inputStyle('password'), paddingRight: 44 }}
                    autoComplete="off"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setVerPassword(!verPassword)}
                    style={{
                      position: 'absolute', right: 13, top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none',
                      cursor: 'pointer',
                      color: 'hsl(var(--text-tertiary))',
                      padding: 0,
                    }}
                  >
                    {verPassword ? <IconEyeOff /> : <IconEye />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  style={{
                    backgroundColor: 'hsl(var(--error-muted))',
                    border: '1px solid hsl(var(--error) / 0.2)',
                    borderRadius: 10,
                    padding: '10px 14px',
                    fontSize: 13,
                    color: 'hsl(var(--error))',
                    fontWeight: 500,
                  }}
                >
                  {error}
                </div>
              )}

              {/* Botón */}
              <button
                type="submit"
                disabled={cargando}
                style={{
                  width: '100%',
                  padding: '13px 20px',
                  fontSize: 15,
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  backgroundColor: cargando
                    ? 'hsl(var(--primary) / 0.7)'
                    : 'hsl(var(--primary))',
                  color: 'white',
                  border: 'none',
                  borderRadius: 10,
                  cursor: cargando ? 'not-allowed' : 'pointer',
                  transition: 'all 200ms ease',
                  minHeight: 48,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  marginTop: 4,
                }}
                onMouseEnter={e => {
                  if (!cargando) e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'
                }}
                onMouseLeave={e => {
                  if (!cargando) e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'
                }}
              >
                {cargando ? (
                  <>
                    <span
                      style={{
                        width: 16, height: 16,
                        border: '2px solid rgba(255,255,255,0.3)',
                        borderTopColor: 'white',
                        borderRadius: '50%',
                        display: 'inline-block',
                        animation: 'spin 0.8s linear infinite',
                      }}
                    />
                    Ingresando...
                  </>
                ) : 'Ingresar'}
              </button>

            </div>
          </form>

          {/* Divider */}
          <div
            style={{
              display: 'flex', alignItems: 'center',
              gap: 12, margin: '24px 0',
            }}
          >
            <div style={{ flex: 1, height: 1, backgroundColor: 'hsl(var(--border))' }} />
            <span style={{ fontSize: 12, color: 'hsl(var(--text-tertiary))' }}>
              ¿Primera vez aquí?
            </span>
            <div style={{ flex: 1, height: 1, backgroundColor: 'hsl(var(--border))' }} />
          </div>

          <Link
            to="/registro"
            style={{
              display: 'flex', alignItems: 'center',
              justifyContent: 'center',
              width: '100%', padding: '12px 20px',
              fontSize: 15, fontWeight: 600,
              fontFamily: 'inherit',
              color: 'hsl(var(--primary))',
              border: '1.5px solid hsl(var(--primary))',
              borderRadius: 10,
              textDecoration: 'none',
              transition: 'all 200ms ease',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'hsl(var(--primary-muted))'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            Crear cuenta gratis
          </Link>

        </div>
      </div>

      {/* Animación spinner */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
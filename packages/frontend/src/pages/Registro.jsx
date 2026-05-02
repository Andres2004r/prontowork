import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { registrar } from '../services/auth.service'
import { useDarkMode } from '../hooks/useDarkMode'

const IconZap = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconCheck = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
const IconEye = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
const IconEyeOff = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>

export default function Registro() {
  const navigate = useNavigate()
  const { guardarSesion } = useAuth()
  const [dark, setDark] = useDarkMode()

  const [paso, setPaso] = useState(1)
  const [form, setForm] = useState({
    nombre: '', email: '', telefono: '',
    password: '', confirmarPassword: '', tipo: ''
  })
  const [consentimientoAceptado, setConsentimientoAceptado] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [verPassword, setVerPassword] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSiguiente = () => {
    if (!form.tipo) return setError('Selecciona un tipo de cuenta')
    setError('')
    setPaso(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!consentimientoAceptado) {
      return setError('Debes aceptar la política de privacidad')
    }
    if (form.password !== form.confirmarPassword) {
      return setError('Las contraseñas no coinciden')
    }
    if (form.password.length < 8) {
      return setError('La contraseña debe tener mínimo 8 caracteres')
    }

    setCargando(true)
    try {
      const datos = await registrar({
        nombre: form.nombre,
        email: form.email,
        telefono: form.telefono,
        password: form.password,
        tipo: form.tipo,
      })
      guardarSesion(datos.token, datos.usuario)
      localStorage.setItem('consentimiento_aceptado', 'true')
      localStorage.setItem('consentimiento_fecha', new Date().toISOString())
      if (datos.usuario.tipo === 'trabajador') {
        navigate('/trabajador/dashboard')
      } else {
        navigate('/empleador/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear la cuenta')
    } finally {
      setCargando(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    fontSize: '15px',
    fontFamily: 'inherit',
    border: '1.5px solid hsl(var(--border))',
    borderRadius: '10px',
    backgroundColor: 'hsl(var(--surface))',
    color: 'hsl(var(--text-primary))',
    outline: 'none',
    transition: 'all 200ms ease',
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 24px',
        borderBottom: '1px solid hsl(var(--border))',
        backgroundColor: 'hsl(var(--surface))',
      }}>
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconZap />
          </div>
          <span style={{ fontWeight: 700, fontSize: 17, color: 'hsl(var(--text-primary))', letterSpacing: '-0.02em' }}>
            Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setDark(!dark)} style={{ padding: 8, borderRadius: 8, backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-secondary))' }}>
            {dark ? <IconSun /> : <IconMoon />}
          </button>
          <span style={{ fontSize: 14, color: 'hsl(var(--text-secondary))' }}>¿Ya tienes cuenta?</span>
          <Link to="/login" style={{ fontSize: 14, fontWeight: 600, color: 'hsl(var(--primary))', textDecoration: 'none' }}>
            Iniciar sesión
          </Link>
        </div>
      </header>

      {/* Contenido */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 460 }}>

          {/* Progreso */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
            {[1, 2].map(p => (
              <div
                key={p}
                style={{
                  flex: 1, height: 4, borderRadius: 9999,
                  backgroundColor: p <= paso ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                  transition: 'background-color 300ms ease',
                }}
              />
            ))}
          </div>

          {/* PASO 1 — Tipo de cuenta */}
          {paso === 1 && (
            <div>
              <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 6 }}>
                ¿Qué buscas?
              </h2>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 15, marginBottom: 28 }}>
                Esto nos ayuda a personalizar tu experiencia en ProntoWork
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                {[
                  {
                    valor: 'trabajador',
                    emoji: '👷',
                    titulo: 'Busco trabajo',
                    desc: 'Encuentra trabajos temporales cerca de ti. Por horas, días o tareas.',
                    color: 'hsl(var(--primary))',
                    bg: 'hsl(var(--primary-muted))',
                  },
                  {
                    valor: 'empleador',
                    emoji: '🏢',
                    titulo: 'Busco trabajadores',
                    desc: 'Contrata personas verificadas y calificadas para tu negocio.',
                    color: 'hsl(var(--info))',
                    bg: 'hsl(var(--info-muted))',
                  },
                ].map((opt) => (
                  <button
                    key={opt.valor}
                    type="button"
                    onClick={() => { setForm({ ...form, tipo: opt.valor }); setError('') }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: '16px 20px',
                      borderRadius: 14,
                      border: `2px solid ${form.tipo === opt.valor ? opt.color : 'hsl(var(--border))'}`,
                      backgroundColor: form.tipo === opt.valor ? opt.bg : 'hsl(var(--surface))',
                      cursor: 'pointer',
                      transition: 'all 200ms ease',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: 28, flexShrink: 0 }}>{opt.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{
                        fontWeight: 600, fontSize: 15,
                        color: form.tipo === opt.valor ? opt.color : 'hsl(var(--text-primary))',
                        marginBottom: 2,
                      }}>
                        {opt.titulo}
                      </p>
                      <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', lineHeight: 1.5 }}>
                        {opt.desc}
                      </p>
                    </div>
                    {form.tipo === opt.valor && (
                      <div style={{
                        width: 22, height: 22, borderRadius: '50%',
                        backgroundColor: opt.color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <IconCheck />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {error && (
                <p style={{ color: 'hsl(var(--error))', fontSize: 13, marginBottom: 16 }}>{error}</p>
              )}

              <button
                onClick={handleSiguiente}
                style={{
                  width: '100%', padding: '13px 20px',
                  fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
                  backgroundColor: form.tipo ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                  color: form.tipo ? 'white' : 'hsl(var(--text-tertiary))',
                  border: 'none', borderRadius: 10,
                  cursor: form.tipo ? 'pointer' : 'not-allowed',
                  transition: 'all 200ms ease', minHeight: 48,
                }}
              >
                Continuar →
              </button>
            </div>
          )}

          {/* PASO 2 — Datos personales */}
          {paso === 2 && (
            <div>
              <button
                onClick={() => setPaso(1)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 14, color: 'hsl(var(--text-secondary))',
                  marginBottom: 20, padding: 0, fontFamily: 'inherit',
                }}
              >
                ← Volver
              </button>

              <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 6 }}>
                Crea tu cuenta
              </h2>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 15, marginBottom: 24 }}>
                Como {form.tipo === 'trabajador' ? '👷 Trabajador' : '🏢 Empleador'}
              </p>

              <form onSubmit={handleSubmit}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>
                      Nombre completo *
                    </label>
                    <input
                      name="nombre"
                      value={form.nombre}
                      onChange={handleChange}
                      placeholder="Tu nombre completo"
                      style={inputStyle}
                      autoComplete="off"
                      required
                      onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                      onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>
                      Teléfono celular *
                    </label>
                    <input
                      name="telefono"
                      value={form.telefono}
                      onChange={handleChange}
                      placeholder="3001234567"
                      style={inputStyle}
                      autoComplete="off"
                      required
                      onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                      onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>
                      Correo electrónico
                      <span style={{ fontWeight: 400, color: 'hsl(var(--text-tertiary))', marginLeft: 4 }}>
                        (opcional)
                      </span>
                    </label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="tu@correo.com"
                      style={inputStyle}
                      autoComplete="off"
                      onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                      onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>
                      Contraseña *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        name="password"
                        type={verPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Mínimo 8 caracteres"
                        style={{ ...inputStyle, paddingRight: 44 }}
                        autoComplete="off"
                        required
                        onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                        onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                      />
                      <button
                        type="button"
                        onClick={() => setVerPassword(!verPassword)}
                        style={{
                          position: 'absolute', right: 13, top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none', border: 'none',
                          cursor: 'pointer', color: 'hsl(var(--text-tertiary))', padding: 0,
                        }}
                      >
                        {verPassword ? <IconEyeOff /> : <IconEye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-primary))' }}>
                      Confirmar contraseña *
                    </label>
                    <input
                      name="confirmarPassword"
                      type="password"
                      value={form.confirmarPassword}
                      onChange={handleChange}
                      placeholder="Repite tu contraseña"
                      style={inputStyle}
                      autoComplete="off"
                      required
                      onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                      onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                    />
                  </div>

                  {/* Consentimiento */}
                  <label
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 12,
                      padding: '12px 14px',
                      backgroundColor: 'hsl(var(--info-muted))',
                      borderRadius: 10,
                      border: '1px solid hsl(var(--info) / 0.2)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={consentimientoAceptado}
                      onChange={e => setConsentimientoAceptado(e.target.checked)}
                      style={{ marginTop: 2, accentColor: 'hsl(var(--primary))', flexShrink: 0 }}
                    />
                    <span style={{ fontSize: 12, color: 'hsl(var(--text-secondary))', lineHeight: 1.6 }}>
                      Acepto el{' '}
                      <Link
                        to="/privacidad"
                        target="_blank"
                        style={{ color: 'hsl(var(--primary))', fontWeight: 600 }}
                      >
                        tratamiento de mis datos personales
                      </Link>{' '}
                      según la Ley 1581 de 2012. Mis datos se usarán para conectarme con oportunidades laborales.
                    </span>
                  </label>

                  {error && (
                    <div style={{
                      backgroundColor: 'hsl(var(--error-muted))',
                      border: '1px solid hsl(var(--error) / 0.2)',
                      borderRadius: 10, padding: '10px 14px',
                      fontSize: 13, color: 'hsl(var(--error))', fontWeight: 500,
                    }}>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={cargando || !consentimientoAceptado}
                    style={{
                      width: '100%', padding: '13px 20px',
                      fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
                      backgroundColor: cargando || !consentimientoAceptado
                        ? 'hsl(var(--primary) / 0.5)'
                        : 'hsl(var(--primary))',
                      color: 'white', border: 'none', borderRadius: 10,
                      cursor: cargando || !consentimientoAceptado ? 'not-allowed' : 'pointer',
                      transition: 'all 200ms ease', minHeight: 48,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}
                    onMouseEnter={e => {
                      if (!cargando && consentimientoAceptado)
                        e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'
                    }}
                    onMouseLeave={e => {
                      if (!cargando && consentimientoAceptado)
                        e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'
                    }}
                  >
                    {cargando ? (
                      <>
                        <span style={{
                          width: 16, height: 16,
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: 'white', borderRadius: '50%',
                          display: 'inline-block',
                          animation: 'spin 0.8s linear infinite',
                        }} />
                        Creando cuenta...
                      </>
                    ) : 'Crear cuenta'}
                  </button>

                </div>
              </form>
            </div>
          )}

        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
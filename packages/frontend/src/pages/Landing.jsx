import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
// SVGs inline — evitan el conflicto de lucide-react
const IconArrowRight = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
const IconMapPin = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z"/><circle cx="12" cy="10" r="3"/></svg>
const IconShield = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
const IconStar = ({size=16, fill="none", color="currentColor"}) => <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
const IconUsers = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
const IconZap = ({size=16}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconCheckCircle = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
const IconChevronRight = ({size=14}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
const IconMenu = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
const IconX = ({size=18}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IconSun = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconClock = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
const IconTrendingUp = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
const IconHeart = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
import { useDarkMode } from '../hooks/useDarkMode'

// ── NAVBAR DE LANDING ──
function LandingNav({ dark, toggleDark }) {
  const navigate = useNavigate()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: scrolled
          ? 'hsl(var(--surface) / 0.95)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid hsl(var(--border))' : 'none',
        boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
        <div className="flex items-center justify-between" style={{ height: 64 }}>

          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div
              className="w-8 h-8 rounded-[9px] flex items-center justify-center"
              style={{ backgroundColor: 'hsl(var(--primary))' }}
            >
             <IconZap size={16} />
            </div>
            <span
              className="font-bold text-lg"
              style={{ color: 'hsl(var(--text-primary))', letterSpacing: '-0.02em' }}
            >
              Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
            </span>
          </div>

          {/* Links desktop */}
          <div className="hidden md:flex items-center gap-6">
            {['Cómo funciona', 'Para trabajadores', 'Para empresas'].map((link) => (
              <button
                key={link}
                className="text-sm font-medium transition-pw hover:opacity-70"
                style={{ color: 'hsl(var(--text-secondary))' }}
              >
                {link}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDark}
              className="p-2 rounded-[8px] transition-pw hover:bg-surface-muted"
              style={{ color: 'hsl(var(--text-secondary))' }}
              aria-label="Cambiar tema"
            >
              {dark ? <IconSun />: <IconMoon />}
            </button>

            <button
              onClick={() => navigate('/login')}
              className="hidden md:flex text-sm font-semibold px-4 py-2 rounded-[8px] transition-pw hover:bg-surface-muted"
              style={{ color: 'hsl(var(--text-primary))' }}
            >
              Iniciar sesión
            </button>

            <button
              onClick={() => navigate('/registro')}
              className="text-sm font-semibold px-4 py-2 rounded-[9px] transition-pw"
              style={{
                backgroundColor: 'hsl(var(--primary))',
                color: 'white',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'}
            >
              Crear cuenta
            </button>

            {/* Mobile menu */}
            <button
              className="md:hidden p-2 rounded-[8px]"
              style={{ color: 'hsl(var(--text-secondary))' }}
              onClick={() => setMenuAbierto(!menuAbierto)}
            >
              {menuAbierto ? <IconX size={18} /> : <IconMenu />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuAbierto && (
          <div
            className="md:hidden py-4 border-t"
            style={{ borderColor: 'hsl(var(--border))' }}
          >
            {['Cómo funciona', 'Para trabajadores', 'Para empresas'].map((link) => (
              <button
                key={link}
                className="block w-full text-left py-3 text-sm font-medium"
                style={{ color: 'hsl(var(--text-secondary))' }}
              >
                {link}
              </button>
            ))}
            <button
              onClick={() => navigate('/login')}
              className="block w-full text-left py-3 text-sm font-semibold"
              style={{ color: 'hsl(var(--text-primary))' }}
            >
              Iniciar sesión
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}

// ── HERO ──
function Hero() {
  const navigate = useNavigate()

  return (
    <section
      className="relative overflow-hidden"
      style={{ paddingTop: 120, paddingBottom: 80 }}
    >
      {/* Fondo con textura sutil */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% -10%,
              hsl(var(--primary-muted)) 0%,
              transparent 70%)
          `
        }}
      />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>

          {/* Pill badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs font-semibold"
            style={{
              backgroundColor: 'hsl(var(--primary-muted))',
              color: 'hsl(var(--primary))',
              border: '1px solid hsl(var(--primary) / 0.2)',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: 'hsl(var(--primary))' }}
            />
            Plataforma colombiana de trabajo temporal
          </div>

          {/* Headline */}
          <h1
            className="mb-6"
            style={{
              color: 'hsl(var(--text-primary))',
              fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
            }}
          >
            Trabajo digno,{' '}
            <span style={{ color: 'hsl(var(--primary))' }}>
              conexión humana
            </span>
          </h1>

          {/* Subheadline */}
          <p
            className="mb-8 mx-auto"
            style={{
              color: 'hsl(var(--text-secondary))',
              fontSize: '1.125rem',
              lineHeight: 1.75,
              maxWidth: 540,
            }}
          >
            Encuentra trabajo temporal cerca de ti o contrata personas
            verificadas para tu negocio. Sin intermediarios, sin complicaciones,
            con calificaciones reales.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
            <button
              onClick={() => navigate('/registro')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] font-semibold text-sm transition-pw"
              style={{ backgroundColor: 'hsl(var(--primary))', color: 'white', minHeight: 52 }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = 'var(--shadow-md)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              Buscar trabajo cerca <IconArrowRight />
            </button>
            <button
              onClick={() => navigate('/registro')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] font-semibold text-sm transition-pw"
              style={{
                border: '1.5px solid hsl(var(--border-strong))',
                color: 'hsl(var(--text-primary))',
                backgroundColor: 'hsl(var(--surface))',
                minHeight: 52
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'hsl(var(--primary))'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'hsl(var(--border-strong))'}
            >
              Publicar una oferta
            </button>
          </div>

          {/* Stats */}
          <div
            className="flex flex-wrap justify-center gap-8"
            style={{
              paddingTop: 32,
              borderTop: '1px solid hsl(var(--border))',
            }}
          >
            {[
              { value: '2,400+', label: 'Trabajos completados' },
              { value: '890+', label: 'Trabajadores activos' },
              { value: '4.8 ★', label: 'Calificación promedio' },
              { value: '15+', label: 'Ciudades de Colombia' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p
                  className="font-bold mb-0.5"
                  style={{ fontSize: '1.5rem', color: 'hsl(var(--text-primary))', letterSpacing: '-0.02em' }}
                >
                  {stat.value}
                </p>
                <p className="text-sm" style={{ color: 'hsl(var(--text-secondary))' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ── CÓMO FUNCIONA ──
function ComoFunciona() {
  const pasos = [
    {
      numero: '01',
      titulo: 'Crea tu perfil',
      descripcion: 'Regístrate en minutos. Agrega tus habilidades, experiencia y ubicación para que los empleadores te encuentren.',
      icon: <IconUsers />,
    },
    {
      numero: '02',
      titulo: 'Encuentra oportunidades',
      descripcion: 'Busca trabajos cercanos en el mapa. Filtra por categoría, pago y distancia. Todo en tiempo real.',
      icon: <IconMapPin />,
    },
    {
      numero: '03',
      titulo: 'Postúlate y conecta',
      descripcion: 'Envía tu postulación con un mensaje. Si el empleador acepta, se abre un chat directo entre los dos.',
      icon: <IconZap size={20} />,
    },
    {
      numero: '04',
      titulo: 'Trabaja y cobra',
      descripcion: 'Completa el trabajo, confirma la finalización y recibe tu pago por Nequi, Daviplata o transferencia.',
      icon: <IconCheckCircle />,
    },
  ]

  return (
    <section style={{ padding: '80px 0', backgroundColor: 'hsl(var(--surface-muted))' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>

        <div className="text-center mb-12">
          <p
            className="text-sm font-semibold mb-2"
            style={{ color: 'hsl(var(--primary))' }}
          >
            Simple y transparente
          </p>
          <h2 style={{ color: 'hsl(var(--text-primary))' }}>
            Así funciona ProntoWork
          </h2>
          <p
            className="mt-3 mx-auto"
            style={{ color: 'hsl(var(--text-secondary))', maxWidth: 480, lineHeight: 1.7 }}
          >
            Desde el registro hasta el pago, todo en una sola plataforma.
            Sin intermediarios, sin letra pequeña.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pasos.map((paso, i) => (
            <div
              key={i}
              className="relative p-6 rounded-[16px] transition-pw"
              style={{
                backgroundColor: 'hsl(var(--surface))',
                border: '1px solid hsl(var(--border))',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Número */}
              <span
                className="text-xs font-bold font-mono mb-4 block"
                style={{ color: 'hsl(var(--text-tertiary))' }}
              >
                {paso.numero}
              </span>

              {/* Ícono */}
              <div
                className="w-10 h-10 rounded-[10px] flex items-center justify-center mb-4"
                style={{
                  backgroundColor: 'hsl(var(--primary-muted))',
                  color: 'hsl(var(--primary))',
                }}
              >
                {paso.icon}
              </div>

              <h4 className="mb-2" style={{ color: 'hsl(var(--text-primary))' }}>
                {paso.titulo}
              </h4>
              <p
                className="text-sm leading-relaxed"
                style={{ color: 'hsl(var(--text-secondary))' }}
              >
                {paso.descripcion}
              </p>

              {/* Conector */}
              {i < pasos.length - 1 && (
                <div
                  className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full items-center justify-center z-10"
                  style={{
                    backgroundColor: 'hsl(var(--primary-muted))',
                    color: 'hsl(var(--primary))',
                  }}
                >
                  <IconChevronRight size={14} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── BENEFICIOS ──
function Beneficios() {
  const navigate = useNavigate()

  const beneficiosTrabajador = [
    { icon: <IconMapPin />, text: 'Encuentra trabajo en tu barrio o ciudad' },
    { icon: <IconClock />, text: 'Trabajos por horas, días o tareas específicas' },
    { icon: <IconShield />, text: 'Perfil verificado genera más confianza' },
    { icon: <IconStar size={16} />, text: 'Calificaciones que construyen tu reputación' },
    { icon: <IconZap size={16} />, text: 'Chat directo con el empleador' },
    { icon: <IconTrendingUp />, text: 'Historial de trabajos y pagos recibidos' },
  ]

  const beneficiosEmpleador = [
    { icon: <IconUsers />, text: 'Accede a trabajadores verificados y calificados' },
    { icon: <IconMapPin />, text: 'Publica el trabajo con ubicación exacta en el mapa' },
    { icon: <IconClock />, text: 'Recibe postulaciones en minutos' },
    { icon: <IconShield />, text: 'Historial y calificaciones de cada candidato' },
    { icon: <IconZap size={16} />, text: 'Chat integrado para coordinar detalles' },
    { icon: <IconHeart />, text: 'Pago digital sin cuenta bancaria tradicional' },
  ]

  return (
    <section style={{ padding: '80px 0' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>

        <div className="text-center mb-12">
          <p
            className="text-sm font-semibold mb-2"
            style={{ color: 'hsl(var(--primary))' }}
          >
            Para todos
          </p>
          <h2 style={{ color: 'hsl(var(--text-primary))' }}>
            Diseñado para las dos partes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Trabajador */}
          <div
            className="rounded-[20px] overflow-hidden"
            style={{
              background: `linear-gradient(135deg,
                hsl(var(--pw-green-900)) 0%,
                hsl(var(--pw-green-700)) 100%)`,
              padding: '40px 36px',
            }}
          >
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs font-semibold"
              style={{
                backgroundColor: 'rgba(255,255,255,0.12)',
                color: 'rgba(255,255,255,0.9)',
                border: '1px solid rgba(255,255,255,0.15)',
              }}
            >
              👷 Para trabajadores
            </div>

            <h3 className="mb-2" style={{ color: 'white' }}>
              Encuentra trabajo hoy
            </h3>
            <p className="mb-6 text-sm" style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.7 }}>
              Sin CV, sin agencias, sin esperas largas. Postúlate directamente
              con quien te necesita.
            </p>

            <div className="space-y-3 mb-8">
              {beneficiosTrabajador.map((b, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'white' }}
                  >
                    {b.icon}
                  </div>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.85)' }}>
                    {b.text}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('/registro')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[9px] font-semibold text-sm transition-pw"
              style={{
                backgroundColor: 'rgba(255,255,255,0.15)',
                color: 'white',
                border: '1.5px solid rgba(255,255,255,0.25)',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.25)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)'}
            >
              Registrarme como trabajador <IconArrowRight />
            </button>
          </div>

          {/* Empleador */}
          <div
            className="rounded-[20px]"
            style={{
              backgroundColor: 'hsl(var(--surface))',
              border: '1px solid hsl(var(--border))',
              padding: '40px 36px',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs font-semibold"
              style={{
                backgroundColor: 'hsl(var(--primary-muted))',
                color: 'hsl(var(--primary))',
                border: '1px solid hsl(var(--primary) / 0.2)',
              }}
            >
              🏢 Para empleadores
            </div>

            <h3 className="mb-2" style={{ color: 'hsl(var(--text-primary))' }}>
              Contrata con confianza
            </h3>
            <p className="mb-6 text-sm" style={{ color: 'hsl(var(--text-secondary))', lineHeight: 1.7 }}>
              Accede a personas verificadas, con calificaciones reales y
              disponibles cerca de tu negocio.
            </p>

            <div className="space-y-3 mb-8">
              {beneficiosEmpleador.map((b, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: 'hsl(var(--primary-muted))',
                      color: 'hsl(var(--primary))',
                    }}
                  >
                    {b.icon}
                  </div>
                  <p className="text-sm" style={{ color: 'hsl(var(--text-secondary))' }}>
                    {b.text}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('/registro')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[9px] font-semibold text-sm transition-pw"
              style={{
                backgroundColor: 'hsl(var(--primary))',
                color: 'white',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'}
            >
              Publicar mi primera oferta <IconArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── TESTIMONIOS ──
function Testimonios() {
  const testimonios = [
    {
      nombre: 'Carlos M.',
      ciudad: 'Manizales',
      tipo: 'Trabajador',
      calificacion: 5,
      texto: 'Encontré trabajo de pintura a 3 cuadras de mi casa. Me pagaron el mismo día que terminé. Nunca había sido tan fácil.',
      trabajos: 12,
    },
    {
      nombre: 'Sandra P.',
      ciudad: 'Pereira',
      tipo: 'Empleadora',
      calificacion: 5,
      texto: 'Contraté a un electricista verificado en menos de 2 horas. Llegó puntual, hizo bien el trabajo y le pagué por Nequi.',
      trabajos: 8,
    },
    {
      nombre: 'Juan D.',
      ciudad: 'Armenia',
      tipo: 'Trabajador',
      calificacion: 4,
      texto: 'Trabajo de domiciliario los fines de semana. ProntoWork me permite ver cuánto pagan antes de postularme.',
      trabajos: 23,
    },
  ]

  return (
    <section style={{ padding: '80px 0', backgroundColor: 'hsl(var(--surface-muted))' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>

        <div className="text-center mb-12">
          <p className="text-sm font-semibold mb-2" style={{ color: 'hsl(var(--primary))' }}>
            Historias reales
          </p>
          <h2 style={{ color: 'hsl(var(--text-primary))' }}>
            Lo que dicen quienes ya usan ProntoWork
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonios.map((t, i) => (
            <div
              key={i}
              className="rounded-[16px] p-6 transition-pw"
              style={{
                backgroundColor: 'hsl(var(--surface))',
                border: '1px solid hsl(var(--border))',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = 'var(--shadow-md)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
              }}
            >
              {/* Estrellas */}
              <div className="flex gap-0.5 mb-4">
                {[1,2,3,4,5].map(s => (
                  <IconStar
                    key={s}
                    size={14}
                    fill={s <= t.calificacion ? 'hsl(var(--warning))' : 'none'}
                    color={s <= t.calificacion ? 'hsl(var(--warning))' : 'hsl(var(--border-strong))'}
                  />
                ))}
              </div>

              <p
                className="text-sm leading-relaxed mb-5"
                style={{ color: 'hsl(var(--text-primary))', lineHeight: 1.75 }}
              >
                "{t.texto}"
              </p>

              <div
                className="flex items-center justify-between pt-4"
                style={{ borderTop: '1px solid hsl(var(--border))' }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{
                      backgroundColor: 'hsl(var(--primary-muted))',
                      color: 'hsl(var(--primary))',
                    }}
                  >
                    {t.nombre[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'hsl(var(--text-primary))' }}>
                      {t.nombre}
                    </p>
                    <p className="text-xs" style={{ color: 'hsl(var(--text-tertiary))' }}>
                      {t.ciudad} · {t.tipo}
                    </p>
                  </div>
                </div>
                <div
                  className="px-2 py-1 rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: 'hsl(var(--primary-muted))',
                    color: 'hsl(var(--primary))',
                  }}
                >
                  {t.trabajos} trabajos
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── CTA FINAL ──
function CTAFinal() {
  const navigate = useNavigate()

  return (
    <section style={{ padding: '80px 0' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
        <div
          className="rounded-[24px] overflow-hidden relative text-center"
          style={{
            background: `linear-gradient(135deg,
              hsl(var(--pw-green-900)) 0%,
              hsl(var(--pw-green-700)) 60%,
              hsl(160 60% 30%) 100%)`,
            padding: '64px 32px',
          }}
        >
          {/* Textura */}
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="relative">
            <h2
              className="mb-4"
              style={{
                color: 'white',
                fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                letterSpacing: '-0.025em',
              }}
            >
              ¿Listo para empezar?
            </h2>
            <p
              className="mb-8 mx-auto"
              style={{
                color: 'rgba(255,255,255,0.75)',
                maxWidth: 440,
                lineHeight: 1.7,
              }}
            >
              Únete a miles de colombianos que ya encontraron trabajo digno
              o contrataron personas confiables a través de ProntoWork.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/registro')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] font-semibold text-sm transition-pw"
                style={{
                  backgroundColor: 'hsl(var(--pw-amber-400))',
                  color: '#1C1917',
                  minHeight: 52,
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                Crear cuenta gratis <IconArrowRight />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[10px] font-semibold text-sm transition-pw"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  color: 'white',
                  border: '1.5px solid rgba(255,255,255,0.2)',
                  minHeight: 52,
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.12)'}
              >
                Ya tengo cuenta
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── FOOTER ──
function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid hsl(var(--border))',
        padding: '40px 0',
        backgroundColor: 'hsl(var(--surface))',
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">

          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-[7px] flex items-center justify-center"
              style={{ backgroundColor: 'hsl(var(--primary))' }}
            >
              <IconZap size={12} fill="white" color="white" />
            </div>
            <span
              className="font-bold text-sm"
              style={{ color: 'hsl(var(--text-primary))', letterSpacing: '-0.02em' }}
            >
              Pronto<span style={{ color: 'hsl(var(--primary))' }}>Work</span>
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {['Privacidad', 'Términos', 'Contacto', 'Ley 1581'].map((link) => (
              <button
                key={link}
                className="text-xs font-medium transition-pw hover:opacity-70"
                style={{ color: 'hsl(var(--text-tertiary))' }}
              >
                {link}
              </button>
            ))}
          </div>

          <p className="text-xs" style={{ color: 'hsl(var(--text-tertiary))' }}>
            © 2026 ProntoWork · Colombia
          </p>
        </div>
      </div>
    </footer>
  )
}

// ── PÁGINA PRINCIPAL ──
export default function Landing() {
  const [dark, setDark] = useDarkMode()

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>
      <LandingNav dark={dark} toggleDark={() => setDark(!dark)} />
      <Hero />
      <ComoFunciona />
      <Beneficios />
      <Testimonios />
      <CTAFinal />
      <Footer />
    </div>
  )
}
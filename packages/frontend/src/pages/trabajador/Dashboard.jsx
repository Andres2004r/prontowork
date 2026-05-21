import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { useGeolocalizacion } from '../../hooks/useGeolocalizacion'
import { useDarkMode } from '../../hooks/useDarkMode'
import { buscarOfertas } from '../../services/ofertas.service'
import { postularse } from '../../services/postulaciones.service'
import MapaOfertas from '../../components/mapa/MapaOfertas'
import PanelNotificaciones from '../../components/common/PanelNotificaciones'
import Logo from '../../components/common/Logo'
import PerfilPublicoModal from '../../components/common/PerfilPublicoModal'

// SVG Icons
//const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconMap = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
const IconList = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
const IconX = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IconMapPin = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z"/><circle cx="12" cy="10" r="3"/></svg>
const IconClock = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
const IconStar = ({size=12}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="hsl(var(--warning))" stroke="hsl(var(--warning))" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
const IconUsers = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
const IconUser = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
const IconLogOut = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
const IconBriefcase = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>

// ── COMPONENTE POSTULARSE ──
function PostularseBoton({ oferta, onExito }) {
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState(false)

  const handlePostular = async () => {
    setCargando(true)
    setError('')
    try {
      await postularse(oferta.id, mensaje)
      setExito(true)
      setTimeout(() => onExito?.(), 1500)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al postularse')
    } finally {
      setCargando(false)
    }
  }

  if (exito) {
    return (
      <div style={{
        backgroundColor: 'hsl(var(--success-muted))',
        border: '1px solid hsl(var(--success) / 0.2)',
        borderRadius: 10, padding: '12px 16px',
        fontSize: 14, color: 'hsl(var(--success))',
        fontWeight: 600, textAlign: 'center',
      }}>
        ✓ ¡Postulación enviada exitosamente!
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <textarea
        value={mensaje}
        onChange={e => setMensaje(e.target.value)}
        placeholder="Mensaje para el empleador (opcional)..."
        style={{
          width: '100%', padding: '10px 14px', fontSize: 14,
          fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))',
          borderRadius: 10, backgroundColor: 'hsl(var(--surface))',
          color: 'hsl(var(--text-primary))', outline: 'none',
          resize: 'none', minHeight: 80,
        }}
        onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
        onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
        autoComplete="off"
      />
      {error && (
        <p style={{ fontSize: 13, color: 'hsl(var(--error))', fontWeight: 500 }}>{error}</p>
      )}
      <button
        onClick={handlePostular}
        disabled={cargando}
        style={{
          width: '100%', padding: '12px 20px',
          fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
          backgroundColor: cargando ? 'hsl(var(--primary) / 0.7)' : 'hsl(var(--primary))',
          color: 'white', border: 'none', borderRadius: 10,
          cursor: cargando ? 'not-allowed' : 'pointer',
          transition: 'all 200ms ease', minHeight: 44,
        }}
      >
        {cargando ? 'Enviando...' : 'Postularme a esta oferta'}
      </button>
    </div>
  )
}

// ── OFERTA CARD ──
function OfertaCard({ oferta, onClick, onVerEmpleador }) {
  const categoriaColor = {
    limpieza: '#0EA5E9', construccion: '#F59E0B',
    domicilios: '#8B5CF6', cuidado: '#EC4899',
    eventos: '#14B8A6', carga: '#F97316',
    tecnologia: '#6366F1', educacion: '#22C55E', otro: '#78716C'
  }
  const color = categoriaColor[oferta.categoria] || '#78716C'
 
  return (
    <div
      onClick={() => onClick(oferta)}
      style={{
        backgroundColor: 'hsl(var(--surface))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 14, padding: '16px',
        cursor: 'pointer', transition: 'all 200ms ease',
        boxShadow: 'var(--shadow-sm)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)'
        e.currentTarget.style.transform = 'translateY(-1px)'
        e.currentTarget.style.borderColor = 'hsl(var(--primary) / 0.3)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.borderColor = 'hsl(var(--border))'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <span style={{
          fontSize: 11, fontWeight: 700, padding: '3px 8px',
          borderRadius: 9999, backgroundColor: color + '18', color,
          textTransform: 'capitalize', letterSpacing: '0.01em',
        }}>
          {oferta.categoria}
        </span>
        <span style={{ fontSize: 11, color: 'hsl(var(--text-tertiary))', display: 'flex', alignItems: 'center', gap: 3 }}>
          <IconMapPin /> {oferta.distancia_km} km
        </span>
      </div>

      <h4 style={{
        fontSize: 14, fontWeight: 600, lineHeight: 1.4,
        color: 'hsl(var(--text-primary))', marginBottom: 10,
        display: '-webkit-box', WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>
        {oferta.titulo}
      </h4>

      <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        {[
          { icon: <IconClock />, text: oferta.duracion_horas ? `${oferta.duracion_horas}h` : 'Flexible' },
          { icon: <IconUsers />, text: `${oferta.total_postulaciones || 0} postulados` },
          oferta.empleador_calificacion > 0 && { icon: <IconStar />, text: oferta.empleador_calificacion },
        ].filter(Boolean).map((item, i) => (
          <span key={i} style={{
            display: 'flex', alignItems: 'center', gap: 4,
            fontSize: 12, color: 'hsl(var(--text-secondary))',
          }}>
            <span style={{ color: 'hsl(var(--text-tertiary))' }}>{item.icon}</span>
            {item.text}
          </span>
        ))}
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 10, borderTop: '1px solid hsl(var(--border))',
      }}>
        <div>
          <span style={{ fontSize: 16, fontWeight: 700, color: 'hsl(var(--primary))' }}>
            ${Number(oferta.pago_monto).toLocaleString('es-CO')}
          </span>
          <span style={{ fontSize: 12, color: 'hsl(var(--text-tertiary))', marginLeft: 3 }}>
            / {oferta.pago_tipo}
          </span>
        </div>
        {oferta.empleador_nombre && (
         <button
              onClick={e => { e.stopPropagation(); onVerEmpleador?.(oferta.empleador_id) }}
              style={{ fontSize: 12, color: 'hsl(var(--primary))', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', padding: 0 }}
            >
              {oferta.empleador_nombre}
            </button>
          )}
        <span style={{ fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
          {oferta.ciudad}
        </span>
      </div>
    </div>
  )
}

// ── SKELETON ──
function OfertaCardSkeleton() {
  return (
    <div style={{
      backgroundColor: 'hsl(var(--surface))',
      border: '1px solid hsl(var(--border))',
      borderRadius: 14, padding: 16,
    }}>
      {[80, 100, 60, 40].map((w, i) => (
        <div key={i} className="skeleton" style={{
          width: `${w}%`, height: i === 1 ? 32 : 14,
          borderRadius: 6, marginBottom: 10,
        }} />
      ))}
    </div>
  )
}

// ── DASHBOARD PRINCIPAL ──
export default function DashboardTrabajador() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()
  const { ubicacion, cargando: cargandoUbicacion } = useGeolocalizacion()

  const [ofertas, setOfertas] = useState([])
  const [cargandoOfertas, setCargandoOfertas] = useState(false)
  const [ofertaSeleccionada, setOfertaSeleccionada] = useState(null)
  const [filtroCategoria, setFiltroCategoria] = useState('todas')
  const [filtroRadio, setFiltroRadio] = useState(5000)
  const [vista, setVista] = useState('mapa')
  const [perfilEmpleador, setPerfilEmpleador] = useState(null)

  const cargarOfertas = async () => {
    if (!ubicacion) return
    setCargandoOfertas(true)
    try {
      const datos = await buscarOfertas({
        latitud: ubicacion.latitud,
        longitud: ubicacion.longitud,
        radio: filtroRadio,
        categoria: filtroCategoria
      })
      setOfertas(datos.ofertas)
    } catch (error) {
      console.error('Error cargando ofertas:', error)
    } finally {
      setCargandoOfertas(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => { cargarOfertas() }, 0)
    return () => clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ubicacion, filtroCategoria, filtroRadio])

  const handleCerrarSesion = () => { cerrarSesion(); navigate('/login') }

  const categorias = [
    { valor: 'todas', label: 'Todas' },
    { valor: 'limpieza', label: 'Limpieza' },
    { valor: 'construccion', label: 'Construcción' },
    { valor: 'domicilios', label: 'Domicilios' },
    { valor: 'cuidado', label: 'Cuidado' },
    { valor: 'eventos', label: 'Eventos' },
    { valor: 'carga', label: 'Carga' },
    { valor: 'tecnologia', label: 'Tecnología' },
    { valor: 'educacion', label: 'Educación' },
  ]

  const radios = [
    { valor: 2000, label: '2 km' },
    { valor: 5000, label: '5 km' },
    { valor: 10000, label: '10 km' },
    { valor: 20000, label: '20 km' },
    { valor: 50000, label: '50 km' },
  ]

  const initiales = usuario?.nombre?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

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
          maxWidth: 1100, margin: '0 auto',
          padding: '0 20px',
          display: 'flex', alignItems: 'center',
          height: 60, gap: 16,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <Logo size="md" />
          </div>

          <div style={{ flex: 1 }} />

          {/* Acciones */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <PanelNotificaciones />

            {[
              { icon: <IconBriefcase />, label: 'Mis postulaciones', onClick: () => navigate('/trabajador/mis-postulaciones') },
              { icon: <IconList />, label: 'Mis trabajos', onClick: () => navigate('/mis-contrataciones') },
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

            {/* Avatar */}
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
              <button onClick={handleCerrarSesion} style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '5px 8px', borderRadius: 7, backgroundColor: 'transparent',
                border: 'none', cursor: 'pointer', color: 'hsl(var(--error))',
                fontSize: 13, fontFamily: 'inherit', fontWeight: 500,
              }}>
                <IconLogOut />
                <span className="hidden md:inline">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* CONTENIDO */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '20px' }}>

        {/* FILTROS */}
        <div style={{
          backgroundColor: 'hsl(var(--surface))',
          border: '1px solid hsl(var(--border))',
          borderRadius: 14, padding: '14px 16px',
          marginBottom: 16,
        }}>
          {/* Categorías */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {categorias.map(cat => (
              <button
                key={cat.valor}
                onClick={() => setFiltroCategoria(cat.valor)}
                style={{
                  padding: '5px 12px', borderRadius: 9999,
                  fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                  border: 'none', cursor: 'pointer',
                  transition: 'all 200ms ease',
                  backgroundColor: filtroCategoria === cat.valor
                    ? 'hsl(var(--primary))'
                    : 'hsl(var(--surface-muted))',
                  color: filtroCategoria === cat.valor
                    ? 'white'
                    : 'hsl(var(--text-secondary))',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Radio */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'hsl(var(--text-tertiary))', fontWeight: 600 }}>
              Radio:
            </span>
            {radios.map(r => (
              <button
                key={r.valor}
                onClick={() => setFiltroRadio(r.valor)}
                style={{
                  padding: '4px 10px', borderRadius: 9999,
                  fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                  cursor: 'pointer', transition: 'all 200ms ease',
                  backgroundColor: filtroRadio === r.valor
                    ? 'hsl(var(--primary-muted))'
                    : 'transparent',
                  color: filtroRadio === r.valor
                    ? 'hsl(var(--primary))'
                    : 'hsl(var(--text-tertiary))',
                  border: filtroRadio === r.valor
                    ? '1px solid hsl(var(--primary) / 0.3)'
                    : '1px solid transparent',
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* TOGGLE VISTA */}
        {!cargandoUbicacion && (
          <div style={{
            display: 'flex', gap: 6, marginBottom: 16,
            backgroundColor: 'hsl(var(--surface-muted))',
            padding: 4, borderRadius: 10,
          }}>
            {[
              { id: 'mapa', icon: <IconMap />, label: 'Mapa' },
              { id: 'lista', icon: <IconList />, label: `Lista (${ofertas.length})` },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setVista(tab.id)}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 8,
                  fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                  border: 'none', cursor: 'pointer',
                  transition: 'all 200ms ease',
                  backgroundColor: vista === tab.id
                    ? 'hsl(var(--surface))'
                    : 'transparent',
                  color: vista === tab.id
                    ? 'hsl(var(--text-primary))'
                    : 'hsl(var(--text-secondary))',
                  boxShadow: vista === tab.id ? 'var(--shadow-sm)' : 'none',
                }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* CARGA INICIAL */}
        {cargandoUbicacion && (
          <div style={{ textAlign: 'center', padding: '48px 0' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              border: '3px solid hsl(var(--primary-muted))',
              borderTopColor: 'hsl(var(--primary))',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 12px',
            }} />
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>
              Obteniendo tu ubicación...
            </p>
          </div>
        )}

       {/* MAPA */}
        {vista === 'mapa' && ubicacion && (
          <div style={{
            borderRadius: 14, overflow: 'hidden',
            border: '1px solid hsl(var(--border))',
            marginBottom: 16,
            width: '100%',
          }}>
            <MapaOfertas
              ubicacion={ubicacion}
              ofertas={ofertas}
              onOfertaClick={setOfertaSeleccionada}
            />
          </div>
        )}

        {/* LISTA */}
        {vista === 'lista' && (
          <div>
            {cargandoOfertas ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {[1,2,3,4].map(i => <OfertaCardSkeleton key={i} />)}
              </div>
            ) : ofertas.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: '64px 24px',
                backgroundColor: 'hsl(var(--surface))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 14,
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  backgroundColor: 'hsl(var(--primary-muted))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                }}>
                  <IconBriefcase />
                </div>
                <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: 6 }}>
                  No hay ofertas en esta área
                </h4>
                <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14, maxWidth: 300, margin: '0 auto' }}>
                  Intenta ampliar el radio de búsqueda o cambia de categoría
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
               {ofertas.map(oferta => (
                <OfertaCard
                  key={oferta.id}
                  oferta={oferta}
                  onClick={setOfertaSeleccionada}
                  onVerEmpleador={setPerfilEmpleador}
                />
              ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL DETALLE */}
      {ofertaSeleccionada && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'flex-end',
            justifyContent: 'center', padding: 16,
          }}
          onClick={e => e.target === e.currentTarget && setOfertaSeleccionada(null)}
        >
          <div style={{
            backgroundColor: 'hsl(var(--surface))',
            borderRadius: 20, width: '100%', maxWidth: 520,
            padding: 24, maxHeight: '85vh', overflowY: 'auto',
          }}>
            {/* Header modal */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <h3 style={{ color: 'hsl(var(--text-primary))', flex: 1, paddingRight: 16, lineHeight: 1.35 }}>
                {ofertaSeleccionada.titulo}
              </h3>
              <button
                onClick={() => setOfertaSeleccionada(null)}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  backgroundColor: 'hsl(var(--surface-muted))',
                  border: 'none', cursor: 'pointer',
                  color: 'hsl(var(--text-secondary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconX />
              </button>
            </div>

            <p style={{ fontSize: 14, color: 'hsl(var(--text-secondary))', lineHeight: 1.7, marginBottom: 16 }}>
              {ofertaSeleccionada.descripcion}
            </p>

            {/* Info grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
              {[
                { label: 'Pago', value: `$${Number(ofertaSeleccionada.pago_monto).toLocaleString('es-CO')} / ${ofertaSeleccionada.pago_tipo}`, color: 'hsl(var(--primary))' },
                { label: 'Duración', value: ofertaSeleccionada.duracion_horas ? `${ofertaSeleccionada.duracion_horas} horas` : 'Flexible' },
                { label: 'Distancia', value: `${ofertaSeleccionada.distancia_km} km` },
                {
                  label: 'Empleador',
                  value: ofertaSeleccionada.empleador_nombre,
                  onClick: () => setPerfilEmpleador(ofertaSeleccionada.empleador_id)
                },
              ].map((item, i) => (
                <div key={i} style={{
                  backgroundColor: 'hsl(var(--surface-muted))',
                  borderRadius: 10, padding: '10px 12px',
                }}>
                  <p style={{ fontSize: 11, color: 'hsl(var(--text-tertiary))', marginBottom: 3, fontWeight: 600 }}>
                    {item.label}
                  </p>
                  <p style={{ fontSize: 14, fontWeight: 600, color: item.color || 'hsl(var(--text-primary))' }}>
                    {item.onClick ? (
                    <button
                      onClick={item.onClick}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: 14, fontWeight: 600, color: 'hsl(var(--primary))', fontFamily: 'inherit', textDecoration: 'underline' }}
                    >
                      {item.value}
                    </button>
                  ) : item.value}
                  </p>
                </div>
              ))}
            </div>

            <PostularseBoton
              oferta={ofertaSeleccionada}
              onExito={() => setOfertaSeleccionada(null)}
            />
          </div>
        </div>
      )}

   <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {perfilEmpleador && (
        <PerfilPublicoModal
          usuarioId={perfilEmpleador}
          onCerrar={() => setPerfilEmpleador(null)}
        />
      )}
    </div>
  )
}
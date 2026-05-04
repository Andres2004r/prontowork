import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { useDarkMode } from '../../hooks/useDarkMode'
import { crearOferta } from '../../services/ofertas.service'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconChevronLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
const IconMapPin = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z"/><circle cx="12" cy="10" r="3"/></svg>
const IconCheck = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>

function SelectorUbicacion({ onUbicacionSeleccionada }) {
  useMapEvents({
    click(e) {
      onUbicacionSeleccionada({ latitud: e.latlng.lat, longitud: e.latlng.lng })
    }
  })
  return null
}

const categorias = [
  { valor: 'limpieza', label: '🧹 Limpieza' },
  { valor: 'construccion', label: '🏗️ Construcción' },
  { valor: 'domicilios', label: '🛵 Domicilios' },
  { valor: 'cuidado', label: '🤝 Cuidado' },
  { valor: 'eventos', label: '🎉 Eventos' },
  { valor: 'carga', label: '📦 Carga' },
  { valor: 'tecnologia', label: '💻 Tecnología' },
  { valor: 'educacion', label: '📚 Educación' },
  { valor: 'otro', label: '💼 Otro' },
]

export default function PublicarOferta() {
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()

  const [form, setForm] = useState({
    titulo: '', descripcion: '', categoria: '',
    pago_monto: '', pago_tipo: 'dia',
    direccion: '', ciudad: '',
    duracion_horas: '', personas_requeridas: 1,
  })
  const [ubicacion, setUbicacion] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError('') }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (!ubicacion) return setError('Haz clic en el mapa para seleccionar la ubicación')
    if (!form.categoria) return setError('Selecciona una categoría')
    setCargando(true)
    try {
      await crearOferta({
        ...form,
        pago_monto: parseFloat(form.pago_monto),
        duracion_horas: parseInt(form.duracion_horas) || null,
        personas_requeridas: parseInt(form.personas_requeridas),
        latitud: ubicacion.latitud,
        longitud: ubicacion.longitud,
      })
      navigate('/empleador/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Error al publicar la oferta')
    } finally {
      setCargando(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px', fontSize: 15,
    fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))',
    borderRadius: 10, backgroundColor: 'hsl(var(--surface))',
    color: 'hsl(var(--text-primary))', outline: 'none',
    transition: 'all 200ms ease',
  }

  const labelStyle = {
    display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6,
    color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase',
    letterSpacing: '0.04em',
  }

  const sectionStyle = {
    backgroundColor: 'hsl(var(--surface))',
    border: '1px solid hsl(var(--border))',
    borderRadius: 16, padding: '20px 24px',
    boxShadow: 'var(--shadow-xs)',
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>

      {/* NAVBAR */}
      <nav style={{ backgroundColor: 'hsl(var(--surface))', borderBottom: '1px solid hsl(var(--border))', position: 'sticky', top: 0, zIndex: 50, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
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

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '28px 20px' }}>

        <div style={{ marginBottom: 24 }}>
          <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 4 }}>Publicar oferta</h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>
            Completa todos los campos para encontrar al trabajador ideal
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Título */}
          <div style={sectionStyle}>
            <label style={labelStyle}>Título de la oferta *</label>
            <input name="titulo" value={form.titulo} onChange={handleChange} placeholder="Ej: Se necesita pintor para apartamento de 3 habitaciones" style={inputStyle} required autoComplete="off"
              onFocus={e => { e.target.style.borderColor = 'hsl(var(--primary))'; e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary-muted))' }}
              onBlur={e => { e.target.style.borderColor = 'hsl(var(--border))'; e.target.style.boxShadow = 'none' }}
            />
          </div>

          {/* Categoría */}
          <div style={sectionStyle}>
            <label style={labelStyle}>Categoría *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
              {categorias.map(cat => (
                <button key={cat.valor} type="button" onClick={() => { setForm({ ...form, categoria: cat.valor }); setError('') }}
                  style={{
                    padding: '10px 12px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                    fontFamily: 'inherit', cursor: 'pointer', transition: 'all 200ms ease',
                    border: form.categoria === cat.valor ? 'none' : '1.5px solid hsl(var(--border))',
                    backgroundColor: form.categoria === cat.valor ? 'hsl(var(--primary))' : 'hsl(var(--surface-muted))',
                    color: form.categoria === cat.valor ? 'white' : 'hsl(var(--text-secondary))',
                    textAlign: 'left',
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Descripción */}
          <div style={sectionStyle}>
            <label style={labelStyle}>Descripción del trabajo *</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange}
              placeholder="Describe detalladamente qué debe hacer el trabajador, materiales incluidos, experiencia requerida..."
              required rows={4} autoComplete="off"
              style={{ ...inputStyle, resize: 'none' }}
              onFocus={e => { e.target.style.borderColor = 'hsl(var(--primary))'; e.target.style.boxShadow = '0 0 0 3px hsl(var(--primary-muted))' }}
              onBlur={e => { e.target.style.borderColor = 'hsl(var(--border))'; e.target.style.boxShadow = 'none' }}
            />
          </div>

          {/* Pago y duración */}
          <div style={sectionStyle}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 12, marginBottom: 12 }}>
              <div>
                <label style={labelStyle}>Pago *</label>
                <input type="number" name="pago_monto" value={form.pago_monto} onChange={handleChange} placeholder="Ej: 150000" min={0} required style={inputStyle} autoComplete="off"
                  onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                  onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                />
              </div>
              <div>
                <label style={labelStyle}>Tipo</label>
                <select name="pago_tipo" value={form.pago_tipo} onChange={handleChange} style={inputStyle}>
                  <option value="hora">Por hora</option>
                  <option value="dia">Por día</option>
                  <option value="tarea">Por tarea</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Duración (horas)</label>
                <input type="number" name="duracion_horas" value={form.duracion_horas} onChange={handleChange} placeholder="Ej: 8" min={1} style={inputStyle} autoComplete="off"
                  onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                  onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                />
              </div>
              <div>
                <label style={labelStyle}>Personas requeridas</label>
                <input type="number" name="personas_requeridas" value={form.personas_requeridas} onChange={handleChange} min={1} max={50} style={inputStyle} autoComplete="off"
                  onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                  onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                />
              </div>
            </div>
          </div>

          {/* Ubicación */}
          <div style={sectionStyle}>
            <label style={labelStyle}>Ubicación del trabajo *</label>
            <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', marginBottom: 12 }}>
              Haz clic en el mapa para marcar exactamente dónde es el trabajo
            </p>

            <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid hsl(var(--border))', marginBottom: 12, position: 'relative', height: 260 }}>
              <MapContainer center={[5.0689, -75.5174]} zoom={13} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <SelectorUbicacion onUbicacionSeleccionada={setUbicacion} />
                {ubicacion && <Marker position={[ubicacion.latitud, ubicacion.longitud]} />}
              </MapContainer>
            </div>

            {ubicacion ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'hsl(var(--success))', marginBottom: 12 }}>
                <IconCheck /> Ubicación seleccionada
                <span style={{ fontSize: 11, color: 'hsl(var(--text-tertiary))', fontWeight: 400 }}>
                  ({ubicacion.latitud.toFixed(4)}, {ubicacion.longitud.toFixed(4)})
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(var(--text-tertiary))', marginBottom: 12 }}>
                <IconMapPin /> Haz clic en el mapa para seleccionar
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input name="direccion" value={form.direccion} onChange={handleChange} placeholder="Dirección exacta" style={inputStyle} autoComplete="off"
                onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
              />
              <input name="ciudad" value={form.ciudad} onChange={handleChange} placeholder="Ciudad" style={inputStyle} autoComplete="off"
                onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
              />
            </div>
          </div>

          {/* Error y botón */}
          {error && (
            <div style={{ backgroundColor: 'hsl(var(--error-muted))', border: '1px solid hsl(var(--error) / 0.2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: 'hsl(var(--error))', fontWeight: 500 }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={cargando} style={{
            width: '100%', padding: '14px 20px', fontSize: 15, fontWeight: 600,
            fontFamily: 'inherit',
            backgroundColor: cargando ? 'hsl(var(--primary) / 0.7)' : 'hsl(var(--primary))',
            color: 'white', border: 'none', borderRadius: 12,
            cursor: cargando ? 'not-allowed' : 'pointer',
            transition: 'all 200ms ease', minHeight: 52,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
          onMouseEnter={e => { if (!cargando) { e.currentTarget.style.backgroundColor = 'hsl(var(--primary-hover))'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)' } }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = cargando ? 'hsl(var(--primary) / 0.7)' : 'hsl(var(--primary))'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
          >
            {cargando ? (
              <>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                Publicando...
              </>
            ) : 'Publicar oferta'}
          </button>

        </form>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
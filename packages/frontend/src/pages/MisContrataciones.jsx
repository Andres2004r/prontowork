import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useDarkMode } from '../hooks/useDarkMode'
import { useToast } from '../hooks/useToast'
import { misContrataciones, confirmarFinalizacion, registrarPago } from '../services/contrataciones.service'
import { calificar } from '../services/calificaciones.service'
//import { StarRating } from '../components/ui/index'

const IconZap = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="0"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
const IconSun = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const IconMoon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const IconChevronLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
const IconX = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IconCheck = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>

const estadoConfig = {
  activa:     { label: 'Activa',     bg: 'hsl(var(--info-muted))',    color: 'hsl(var(--info))'    },
  completada: { label: 'Completada', bg: 'hsl(var(--success-muted))', color: 'hsl(var(--success))' },
  cancelada:  { label: 'Cancelada',  bg: 'hsl(var(--error-muted))',   color: 'hsl(var(--error))'   },
  en_disputa: { label: 'En disputa', bg: 'hsl(var(--warning-muted))', color: 'hsl(var(--warning))' },
}

function StarRating({ value = 0, onChange, size = 'md' }) {
  const [hover, setHover] = useState(0)
  const sizes = { sm: 20, md: 26, lg: 34 }
  const s = sizes[size] || 26

  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1,2,3,4,5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: 2, transition: 'transform 150ms ease',
            transform: hover >= star ? 'scale(1.15)' : 'scale(1)',
          }}
        >
          <svg width={s} height={s} viewBox="0 0 24 24"
            fill={star <= (hover || value) ? 'hsl(var(--warning))' : 'none'}
            stroke={star <= (hover || value) ? 'hsl(var(--warning))' : 'hsl(var(--border-strong))'}
            strokeWidth="1.5"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </button>
      ))}
    </div>
  )
}

function ModalCalificar({ contratacion, usuario, onCerrar, onExito }) {
  const [puntuacion, setPuntuacion] = useState(0)
  const [comentario, setComentario] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const evaluadoId = usuario.tipo === 'trabajador' ? contratacion.empleador_id : contratacion.trabajador_id
  const evaluadoNombre = usuario.tipo === 'trabajador' ? contratacion.empleador_nombre : contratacion.trabajador_nombre

  const handleCalificar = async () => {
    if (puntuacion === 0) return setError('Selecciona una puntuación')
    setCargando(true)
    try {
      await calificar(contratacion.id, { evaluadoId, puntuacion, comentario })
      onExito()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al calificar')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ backgroundColor: 'hsl(var(--surface))', borderRadius: 20, width: '100%', maxWidth: 440, padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ color: 'hsl(var(--text-primary))' }}>Calificar a {evaluadoNombre}</h3>
          <button onClick={onCerrar} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-tertiary))' }}><IconX /></button>
        </div>

        <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))', marginBottom: 20 }}>
          {contratacion.oferta_titulo}
        </p>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 8, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Puntuación
          </label>
          <StarRating value={puntuacion} onChange={setPuntuacion} size="lg" />
          <p style={{ fontSize: 12, color: 'hsl(var(--text-tertiary))', marginTop: 6 }}>
            {['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'][puntuacion] || 'Selecciona'}
          </p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Comentario (opcional)
          </label>
          <textarea
            value={comentario}
            onChange={e => setComentario(e.target.value)}
            placeholder="Cuéntanos tu experiencia..."
            rows={3}
            autoComplete="off"
            style={{ width: '100%', padding: '10px 14px', fontSize: 14, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none', resize: 'none' }}
            onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
            onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
          />
        </div>

        {error && <p style={{ fontSize: 13, color: 'hsl(var(--error))', marginBottom: 12 }}>{error}</p>}

        <button
          onClick={handleCalificar}
          disabled={cargando || puntuacion === 0}
          style={{ width: '100%', padding: '12px', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', backgroundColor: puntuacion > 0 ? 'hsl(var(--primary))' : 'hsl(var(--border))', color: puntuacion > 0 ? 'white' : 'hsl(var(--text-tertiary))', border: 'none', borderRadius: 10, cursor: puntuacion > 0 ? 'pointer' : 'not-allowed', opacity: cargando ? 0.7 : 1 }}
        >
          {cargando ? 'Enviando...' : 'Enviar calificación'}
        </button>
      </div>
    </div>
  )
}

function ModalPago({ contratacion, onCerrar, onExito }) {
  const [form, setForm] = useState({ monto: contratacion.pago_monto || '', plataforma: 'nequi', referencia: '' })
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handlePagar = async () => {
    if (!form.monto || !form.referencia) return setError('El monto y la referencia son obligatorios')
    setCargando(true)
    try {
      await registrarPago(contratacion.id, { monto: parseFloat(form.monto), plataforma: form.plataforma, referencia: form.referencia })
      onExito()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar el pago')
    } finally {
      setCargando(false)
    }
  }

  const inputStyle = { width: '100%', padding: '10px 14px', fontSize: 14, fontFamily: 'inherit', border: '1.5px solid hsl(var(--border))', borderRadius: 10, backgroundColor: 'hsl(var(--surface))', color: 'hsl(var(--text-primary))', outline: 'none', transition: 'all 200ms ease' }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ backgroundColor: 'hsl(var(--surface))', borderRadius: 20, width: '100%', maxWidth: 440, padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ color: 'hsl(var(--text-primary))' }}>Registrar pago</h3>
          <button onClick={onCerrar} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-tertiary))' }}><IconX /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Plataforma</label>
            <select value={form.plataforma} onChange={e => setForm({ ...form, plataforma: e.target.value })} style={inputStyle}>
              <option value="nequi">Nequi</option>
              <option value="daviplata">Daviplata</option>
              <option value="transferencia">Transferencia bancaria</option>
              <option value="efectivo">Efectivo</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Monto (COP)</label>
            <input type="number" value={form.monto} onChange={e => setForm({ ...form, monto: e.target.value })} placeholder="150000" style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
              onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: 'hsl(var(--text-tertiary))', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Referencia</label>
            <input type="text" value={form.referencia} onChange={e => setForm({ ...form, referencia: e.target.value })} placeholder="Número de confirmación" style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
              onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
            />
          </div>
        </div>

        {error && <p style={{ fontSize: 13, color: 'hsl(var(--error))', marginTop: 12 }}>{error}</p>}

        <button onClick={handlePagar} disabled={cargando} style={{ width: '100%', padding: '12px', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', marginTop: 20, opacity: cargando ? 0.7 : 1 }}>
          {cargando ? 'Registrando...' : 'Confirmar pago'}
        </button>
      </div>
    </div>
  )
}

export default function MisContrataciones() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [dark, setDark] = useDarkMode()
  const { toasts, dismiss, success, error: toastError } = useToast()

  const [contrataciones, setContrataciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(null)
  const [modalCalificar, setModalCalificar] = useState(null)
  const [modalPago, setModalPago] = useState(null)

  const cargar = async () => {
    try {
      const datos = await misContrataciones()
      setContrataciones(datos.contrataciones)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => cargar(), 0)
    return () => clearTimeout(timer)
  
  }, [])

  const handleConfirmar = async (contratacionId) => {
    setProcesando(contratacionId)
    try {
      const resultado = await confirmarFinalizacion(contratacionId)
      success(resultado.mensaje)
      cargar()
    } catch (err) {
      toastError(err.response?.data?.error || 'Error al confirmar')
    } finally {
      setProcesando(null)
    }
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'hsl(var(--background))' }}>

      {/* Toasts */}
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map(t => (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 12, minWidth: 280, backgroundColor: t.type === 'success' ? 'hsl(var(--success-muted))' : 'hsl(var(--error-muted))', border: `1px solid ${t.type === 'success' ? 'hsl(var(--success) / 0.2)' : 'hsl(var(--error) / 0.2)'}`, boxShadow: 'var(--shadow-lg)' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: t.type === 'success' ? 'hsl(var(--success))' : 'hsl(var(--error))' }}>{t.message}</span>
            <button onClick={() => dismiss(t.id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--text-tertiary))' }}><IconX /></button>
          </div>
        ))}
      </div>

      {/* NAVBAR */}
      <nav style={{ backgroundColor: 'hsl(var(--surface))', borderBottom: '1px solid hsl(var(--border))', position: 'sticky', top: 0, zIndex: 40, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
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

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 20px' }}>

        <div style={{ marginBottom: 20 }}>
          <h2 style={{ color: 'hsl(var(--text-primary))', marginBottom: 4 }}>
            {usuario?.tipo === 'trabajador' ? 'Mis trabajos' : 'Mis contrataciones'}
          </h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>
            {contrataciones.length} en total
          </p>
        </div>

        {cargando ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2].map(i => (
              <div key={i} style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14, padding: 20 }}>
                {[70, 50, 40].map((w, j) => (
                  <div key={j} className="skeleton" style={{ width: `${w}%`, height: 14, borderRadius: 6, marginBottom: 10 }} />
                ))}
              </div>
            ))}
          </div>
        ) : contrataciones.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 24px', backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 16 }}>
            <h4 style={{ color: 'hsl(var(--text-primary))', marginBottom: 8 }}>No hay contrataciones aún</h4>
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: 14 }}>Aparecerán aquí cuando una postulación sea aceptada</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {contrataciones.map(c => {
              const ec = estadoConfig[c.estado] || estadoConfig.activa
              return (
                <div key={c.id} style={{ backgroundColor: 'hsl(var(--surface))', border: '1px solid hsl(var(--border))', borderRadius: 14, padding: 20, boxShadow: 'var(--shadow-xs)' }}>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ flex: 1, paddingRight: 12 }}>
                      <h4 style={{ color: 'hsl(var(--text-primary))', fontSize: 15, marginBottom: 4 }}>{c.oferta_titulo}</h4>
                      <p style={{ fontSize: 13, color: 'hsl(var(--text-secondary))' }}>
                        {usuario?.tipo === 'trabajador' ? c.empleador_nombre : c.trabajador_nombre}
                      </p>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 9999, backgroundColor: ec.bg, color: ec.color, flexShrink: 0 }}>
                      {ec.label}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, color: 'hsl(var(--text-secondary))' }}>
                      💰 ${Number(c.pago_monto).toLocaleString()} / {c.pago_tipo}
                    </span>
                    {c.pago_estado === 'completado' && (
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--success))' }}>
                        ✓ Pago registrado
                      </span>
                    )}
                  </div>

                  {/* Confirmaciones */}
                  {c.estado === 'activa' && (
                    <div style={{ display: 'flex', gap: 16, padding: '10px 14px', backgroundColor: 'hsl(var(--surface-muted))', borderRadius: 10, marginBottom: 12 }}>
                      {[
                        { label: 'Trabajador', ok: c.trabajador_confirmo },
                        { label: 'Empleador', ok: c.empleador_confirmo },
                      ].map((item, i) => (
                        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: item.ok ? 'hsl(var(--success))' : 'hsl(var(--text-tertiary))' }}>
                          {item.ok ? <IconCheck /> : '○'} {item.label}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Acciones */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {c.estado === 'activa' && (
                      <button
                        onClick={() => handleConfirmar(c.id)}
                        disabled={procesando === c.id}
                        style={{ flex: 1, padding: '9px 14px', borderRadius: 9, backgroundColor: 'hsl(var(--primary))', color: 'white', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', opacity: procesando === c.id ? 0.7 : 1 }}
                      >
                        {procesando === c.id ? 'Confirmando...' : '✓ Confirmar finalización'}
                      </button>
                    )}

                    {c.estado === 'completada' && c.pago_estado !== 'completado' && usuario?.tipo === 'empleador' && (
                      <button
                        onClick={() => setModalPago(c)}
                        style={{ padding: '9px 14px', borderRadius: 9, backgroundColor: 'hsl(var(--accent-muted))', color: 'hsl(var(--accent))', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}
                      >
                        💳 Registrar pago
                      </button>
                    )}

                    {c.estado === 'completada' && !c.ya_califico && (
                      <button
                        onClick={() => setModalCalificar(c)}
                        style={{ padding: '9px 14px', borderRadius: 9, backgroundColor: 'hsl(var(--warning-muted))', color: 'hsl(var(--warning))', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }}
                      >
                        ⭐ Calificar
                      </button>
                    )}

                    {c.ya_califico && (
                      <span style={{ fontSize: 12, color: 'hsl(var(--text-tertiary))', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <IconCheck /> Ya calificaste
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {modalCalificar && (
        <ModalCalificar
          contratacion={modalCalificar}
          usuario={usuario}
          onCerrar={() => setModalCalificar(null)}
          onExito={() => { setModalCalificar(null); cargar(); success('¡Calificación enviada!') }}
        />
      )}

      {modalPago && (
        <ModalPago
          contratacion={modalPago}
          onCerrar={() => setModalPago(null)}
          onExito={() => { setModalPago(null); cargar(); success('Pago registrado correctamente') }}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
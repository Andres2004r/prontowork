import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { misContrataciones, confirmarFinalizacion, registrarPago } from '../services/contrataciones.service'
import { calificar } from '../services/calificaciones.service'
import SelectorEstrellas from '../components/calificaciones/SelectorEstrellas'

export default function MisContrataciones() {
  const { usuario } = useAuth()
  const navigate = useNavigate()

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
  const timer = setTimeout(() => {
    cargar()
  }, 0)
  return () => clearTimeout(timer)
}, [])

  const handleConfirmar = async (contratacionId) => {
    setProcesando(contratacionId)
    try {
      const resultado = await confirmarFinalizacion(contratacionId)
      alert(resultado.mensaje)
      cargar()
    } catch (error) {
      alert(error.response?.data?.error || 'Error al confirmar')
    } finally {
      setProcesando(null)
    }
  }

  const estadoColor = {
    activa:     'bg-blue-100 text-blue-700',
    completada: 'bg-green-100 text-green-700',
    cancelada:  'bg-red-100 text-red-600',
    en_disputa: 'bg-yellow-100 text-yellow-700'
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-500">←</button>
          <h1 className="text-lg font-semibold text-gray-800">Mis contrataciones</h1>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">

        {cargando ? (
          <p className="text-center text-gray-500 py-8">Cargando...</p>
        ) : contrataciones.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-gray-500">No tienes contrataciones aún</p>
          </div>
        ) : (
          contrataciones.map((c) => (
            <div key={c.id}
                 className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm space-y-3">

              {/* Header */}
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-gray-800 flex-1">
                  {c.oferta_titulo}
                </h3>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ml-2
                                  ${estadoColor[c.estado]}`}>
                  {c.estado}
                </span>
              </div>

              {/* Info */}
              <div className="flex flex-wrap gap-2">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  💰 ${Number(c.pago_monto).toLocaleString()} / {c.pago_tipo}
                </span>
                {usuario.tipo === 'trabajador' ? (
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    🏢 {c.empleador_nombre}
                  </span>
                ) : (
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    👷 {c.trabajador_nombre}
                  </span>
                )}
              </div>

              {/* Estado de confirmaciones */}
              {c.estado === 'activa' && (
                <div className="bg-gray-50 rounded-lg p-3 space-y-1">
                  <p className="text-xs font-medium text-gray-600 mb-2">
                    Confirmación de finalización:
                  </p>
                  <div className="flex gap-4">
                    <span className={`text-xs ${c.trabajador_confirmo
                      ? 'text-green-600' : 'text-gray-400'}`}>
                      {c.trabajador_confirmo ? '✅' : '⏳'} Trabajador
                    </span>
                    <span className={`text-xs ${c.empleador_confirmo
                      ? 'text-green-600' : 'text-gray-400'}`}>
                      {c.empleador_confirmo ? '✅' : '⏳'} Empleador
                    </span>
                  </div>
                </div>
              )}

              {/* Pago registrado */}
              {c.pago_estado === 'completado' && (
                <div className="bg-green-50 rounded-lg p-3">
                  <p className="text-xs text-green-700 font-medium">
                    ✅ Pago registrado — ${Number(c.pago_monto_final).toLocaleString()}
                    vía {c.pago_plataforma}
                  </p>
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex flex-col gap-2">

                {/* Confirmar finalización */}
                {c.estado === 'activa' && (
                  <button
                    onClick={() => handleConfirmar(c.id)}
                    disabled={procesando === c.id}
                    className="btn-primary text-sm py-2"
                  >
                    {procesando === c.id
                      ? 'Confirmando...'
                      : '✓ Confirmar finalización del trabajo'}
                  </button>
                )}

                {/* Registrar pago — solo empleador */}
                {c.estado === 'completada' &&
                 c.pago_estado !== 'completado' &&
                 usuario.tipo === 'empleador' && (
                  <button
                    onClick={() => setModalPago(c)}
                    className="btn-secondary text-sm py-2"
                  >
                    💳 Registrar pago
                  </button>
                )}

                {/* Calificar */}
                {c.estado === 'completada' && !c.ya_califico && (
                  <button
                    onClick={() => setModalCalificar(c)}
                    className="btn-secondary text-sm py-2"
                  >
                    ⭐ Calificar
                  </button>
                )}

                {c.ya_califico && (
                  <p className="text-xs text-center text-gray-400">
                    ✅ Ya enviaste tu calificación
                  </p>
                )}

              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal calificar */}
      {modalCalificar && (
        <ModalCalificar
          contratacion={modalCalificar}
          usuario={usuario}
          onCerrar={() => setModalCalificar(null)}
          onExito={() => {
            setModalCalificar(null)
            cargar()
          }}
        />
      )}

      {/* Modal pago */}
      {modalPago && (
        <ModalPago
          contratacion={modalPago}
          onCerrar={() => setModalPago(null)}
          onExito={() => {
            setModalPago(null)
            cargar()
          }}
        />
      )}

    </div>
  )
}

// ─────────────────────────────────────────
// Modal de calificación
// ─────────────────────────────────────────

function ModalCalificar({ contratacion, usuario, onCerrar, onExito }) {
  const [puntuacion, setPuntuacion] = useState(0)
  const [comentario, setComentario] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  // Determinar a quién vamos a calificar
  const evaluadoId = usuario.tipo === 'trabajador'
    ? contratacion.empleador_id
    : contratacion.trabajador_id

  const evaluadoNombre = usuario.tipo === 'trabajador'
    ? contratacion.empleador_nombre
    : contratacion.trabajador_nombre

  const handleCalificar = async () => {
    if (puntuacion === 0) {
      return setError('Selecciona una puntuación')
    }

    setCargando(true)
    setError('')

    try {
      await calificar(contratacion.id, {
        evaluadoId,
        puntuacion,
        comentario
      })
      onExito()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al calificar')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50
                    flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4">

        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">
            Calificar a {evaluadoNombre}
          </h2>
          <button onClick={onCerrar} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>

        <p className="text-sm text-gray-500">
          Oferta: <span className="text-gray-700">{contratacion.oferta_titulo}</span>
        </p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Puntuación
          </label>
          <SelectorEstrellas valor={puntuacion} onChange={setPuntuacion} />
          <p className="text-xs text-gray-400 mt-1">
            {puntuacion === 0 && 'Selecciona una puntuación'}
            {puntuacion === 1 && 'Muy malo'}
            {puntuacion === 2 && 'Malo'}
            {puntuacion === 3 && 'Regular'}
            {puntuacion === 4 && 'Bueno'}
            {puntuacion === 5 && 'Excelente'}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Comentario <span className="text-gray-400">(opcional)</span>
          </label>
          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            className="input-base resize-none"
            rows={3}
            placeholder="Cuéntanos tu experiencia..."
            autoComplete="off"
          />
        </div>

        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}

        <button
          onClick={handleCalificar}
          disabled={cargando || puntuacion === 0}
          className="btn-primary"
        >
          {cargando ? 'Enviando...' : 'Enviar calificación'}
        </button>

      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// Modal de pago
// ─────────────────────────────────────────

function ModalPago({ contratacion, onCerrar, onExito }) {
  const [form, setForm] = useState({
    monto: contratacion.pago_monto || '',
    plataforma: 'nequi',
    referencia: ''
  })
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handlePagar = async () => {
    if (!form.monto || !form.referencia) {
      return setError('El monto y el número de referencia son obligatorios')
    }

    setCargando(true)
    setError('')

    try {
      await registrarPago(contratacion.id, {
        monto: parseFloat(form.monto),
        plataforma: form.plataforma,
        referencia: form.referencia
      })
      onExito()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar el pago')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50
                    flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4">

        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">Registrar pago</h2>
          <button onClick={onCerrar} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>

        <p className="text-sm text-gray-500">
          Registra el pago que realizaste al trabajador por fuera de la plataforma.
        </p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Plataforma de pago
          </label>
          <select
            value={form.plataforma}
            onChange={(e) => setForm({ ...form, plataforma: e.target.value })}
            className="input-base"
          >
            <option value="nequi">Nequi</option>
            <option value="daviplata">Daviplata</option>
            <option value="transferencia">Transferencia bancaria</option>
            <option value="efectivo">Efectivo</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Monto pagado (COP)
          </label>
          <input
            type="number"
            value={form.monto}
            onChange={(e) => setForm({ ...form, monto: e.target.value })}
            className="input-base"
            placeholder="Ej: 150000"
            autoComplete="off"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Número de referencia o confirmación
          </label>
          <input
            type="text"
            value={form.referencia}
            onChange={(e) => setForm({ ...form, referencia: e.target.value })}
            className="input-base"
            placeholder="Ej: 1234567890"
            autoComplete="off"
          />
        </div>

        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}

        <button
          onClick={handlePagar}
          disabled={cargando}
          className="btn-primary"
        >
          {cargando ? 'Registrando...' : 'Confirmar pago'}
        </button>

      </div>
    </div>
  )
}
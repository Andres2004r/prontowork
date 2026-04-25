export default function OfertaCard({ oferta, onPostular, onVerDetalle }) {
  const categoriaEmoji = {
    limpieza: '🧹',
    construccion: '🏗️',
    domicilios: '🛵',
    cuidado: '🤝',
    eventos: '🎉',
    carga: '📦',
    tecnologia: '💻',
    educacion: '📚',
    otro: '💼'
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm
                    hover:shadow-md transition-shadow cursor-pointer"
         onClick={() => onVerDetalle && onVerDetalle(oferta)}>

      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">
            {categoriaEmoji[oferta.categoria] || '💼'}
          </span>
          <h3 className="font-semibold text-gray-800 text-base leading-tight">
            {oferta.titulo}
          </h3>
        </div>
        {oferta.distancia_km && (
          <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
            📍 {oferta.distancia_km} km
          </span>
        )}
      </div>

      {/* Descripción */}
      <p className="text-gray-500 text-sm mb-3 line-clamp-2">
        {oferta.descripcion}
      </p>

      {/* Info */}
      <div className="flex flex-wrap gap-2 mb-3">
        <span className="bg-primary-50 text-primary-700 text-xs px-2 py-1 rounded-full font-medium">
          💰 ${Number(oferta.pago_monto).toLocaleString()} / {oferta.pago_tipo}
        </span>
        {oferta.duracion_horas && (
          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
            ⏱ {oferta.duracion_horas}h
          </span>
        )}
        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
          📍 {oferta.ciudad}
        </span>
      </div>

      {/* Empleador */}
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-400">
          Por: <span className="text-gray-600">{oferta.empleador_nombre}</span>
          {oferta.empleador_calificacion > 0 && (
            <span className="ml-1">⭐ {oferta.empleador_calificacion}</span>
          )}
        </p>
        {onPostular && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onPostular(oferta)
            }}
            className="text-xs bg-primary-600 hover:bg-primary-700
                       text-white px-3 py-1.5 rounded-lg transition-colors"
          >
            Postularme
          </button>
        )}
      </div>
    </div>
  )
}
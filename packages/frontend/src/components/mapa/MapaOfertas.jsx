// Después
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'

// Corregir el ícono por defecto de Leaflet que no carga bien con Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Ícono personalizado verde para las ofertas
const iconoOferta = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

// Ícono azul para la ubicación del usuario
const iconoUsuario = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

export default function MapaOfertas({ ubicacion, ofertas, onOfertaClick }) {
  if (!ubicacion) return (
    <div className="h-96 flex items-center justify-center bg-gray-100 rounded-xl">
      <p className="text-gray-500">Cargando mapa...</p>
    </div>
  )

  return (
    <MapContainer
      center={[ubicacion.latitud, ubicacion.longitud]}
      zoom={14}
      style={{ height: '400px', borderRadius: '12px' }}
    >
      {/* Capa de mapa de OpenStreetMap — gratuita y sin API key */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Marcador de tu ubicación actual */}
      <Marker
        position={[ubicacion.latitud, ubicacion.longitud]}
        icon={iconoUsuario}
      >
        <Popup>📍 Tu ubicación actual</Popup>
      </Marker>

      {/* Círculo que muestra el radio de búsqueda */}
      <Circle
        center={[ubicacion.latitud, ubicacion.longitud]}
        radius={5000}
        pathOptions={{ color: '#16a34a', fillOpacity: 0.05 }}
      />

      {/* Marcador por cada oferta encontrada */}
      {ofertas.map((oferta) => (
        <Marker
          key={oferta.id}
          position={[oferta.latitud, oferta.longitud]}
          icon={iconoOferta}
          eventHandlers={{
            click: () => onOfertaClick && onOfertaClick(oferta)
          }}
        >
          <Popup>
            <div style={{ minWidth: '180px' }}>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>{oferta.titulo}</p>
              <p style={{ color: '#16a34a', fontWeight: 500 }}>
                ${Number(oferta.pago_monto).toLocaleString()} / {oferta.pago_tipo}
              </p>
              <p style={{ color: '#6b7280', fontSize: 13 }}>
                📍 {oferta.distancia_km} km de distancia
              </p>
              <button
                onClick={() => onOfertaClick && onOfertaClick(oferta)}
                style={{
                  marginTop: 8, width: '100%', padding: '4px 0',
                  background: '#16a34a', color: 'white',
                  border: 'none', borderRadius: 6, cursor: 'pointer'
                }}
              >
                Ver detalle
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
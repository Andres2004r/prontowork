import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'  // ← CRÍTICO: sin esto los tiles se desplazan

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const iconoOferta = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
})

const iconoUsuario = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
})

// ← Componente auxiliar que fuerza a Leaflet a recalcular el tamaño
function InvalidateSize() {
  const map = useMap()
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 100)
  }, [map])
  return null
}

export default function MapaOfertas({ ubicacion, ofertas, onOfertaClick }) {
  if (!ubicacion) return (
    <div style={{
      height: 400, display: 'flex', alignItems: 'center',
      justifyContent: 'center', backgroundColor: 'hsl(var(--surface-muted))',
    }}>
      <p style={{ color: 'hsl(var(--text-secondary))' }}>Cargando mapa...</p>
    </div>
  )

  return (
    // ← El contenedor padre DEBE tener height explícita y no ser position:relative con hijos absolute
    <div style={{ width: '100%', height: '400px' }}>
      <MapContainer
        center={[ubicacion.latitud, ubicacion.longitud]}
        zoom={14}
        style={{ width: '100%', height: '100%' }}  // ← Sin position absolute
        scrollWheelZoom={true}
      >
        <InvalidateSize />  {/* ← Va dentro del MapContainer */}

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={[ubicacion.latitud, ubicacion.longitud]} icon={iconoUsuario}>
          <Popup>📍 Tu ubicación actual</Popup>
        </Marker>

        <Circle
          center={[ubicacion.latitud, ubicacion.longitud]}
          radius={5000}
          pathOptions={{ color: '#16a34a', fillOpacity: 0.05 }}
        />

        {ofertas.map((oferta) => (
          <Marker
            key={oferta.id}
            position={[oferta.latitud, oferta.longitud]}
            icon={iconoOferta}
            // ← QUITAR el eventHandlers de aquí
          >
            <Popup>
              <div style={{ minWidth: 180 }}>
                <p style={{ fontWeight: 600, marginBottom: 4 }}>{oferta.titulo}</p>
                <p style={{ color: '#16a34a', fontWeight: 500 }}>
                  ${Number(oferta.pago_monto).toLocaleString()} / {oferta.pago_tipo}
                </p>
                <p style={{ color: '#6b7280', fontSize: 13 }}>
                  📍 {oferta.distancia_km} km
                </p>
                <button
                  onClick={() => onOfertaClick && onOfertaClick(oferta)} // ← Solo aquí
                  style={{
                    marginTop: 8, width: '100%', padding: '4px 0',
                    background: '#16a34a', color: 'white',
                    border: 'none', borderRadius: 6, cursor: 'pointer',
                  }}
                >
                  Ver detalle
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
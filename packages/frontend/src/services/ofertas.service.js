import api from './api'

export const crearOferta = async (datos) => {
  const response = await api.post('/ofertas', datos)
  return response.data
}

export const buscarOfertas = async ({ latitud, longitud, radio = 5000, categoria }) => {
  const response = await api.get('/ofertas/buscar', {
    params: { latitud, longitud, radio, categoria }
  })
  return response.data
}

export const misOfertas = async () => {
  const response = await api.get('/ofertas/mis-ofertas')
  return response.data
}

export const detalleOferta = async (id) => {
  const response = await api.get(`/ofertas/${id}`)
  return response.data
}

export const cambiarEstado = async (id, estado) => {
  const response = await api.patch(`/ofertas/${id}/estado`, { estado })
  return response.data
}
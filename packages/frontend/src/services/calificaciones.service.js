import api from './api'

export const calificar = async (contratacionId, datos) => {
  const response = await api.post(`/calificaciones/${contratacionId}`, datos)
  return response.data
}

export const calificacionesUsuario = async (usuarioId) => {
  const response = await api.get(`/calificaciones/usuario/${usuarioId}`)
  return response.data
}
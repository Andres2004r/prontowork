import api from './api'

export const postularse = async (ofertaId, mensaje) => {
  const response = await api.post('/postulaciones', { ofertaId, mensaje })
  return response.data
}

export const misPostulaciones = async () => {
  const response = await api.get('/postulaciones/mis-postulaciones')
  return response.data
}

export const candidatosOferta = async (ofertaId) => {
  const response = await api.get(`/postulaciones/oferta/${ofertaId}`)
  return response.data
}

export const responderPostulacion = async (postulacionId, decision) => {
  const response = await api.patch(`/postulaciones/${postulacionId}/responder`, { decision })
  return response.data
}

export const eliminarPostulacion = async (id) => {
  const response = await api.delete(`/postulaciones/${id}`)
  return response.data
}
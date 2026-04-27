import api from './api'

export const misContrataciones = async () => {
  const response = await api.get('/contrataciones')
  return response.data
}

export const confirmarFinalizacion = async (contratacionId) => {
  const response = await api.patch(`/contrataciones/${contratacionId}/confirmar`, {})
  return response.data
}

export const registrarPago = async (contratacionId, datosPago) => {
  const response = await api.post(`/contrataciones/${contratacionId}/pago`, datosPago)
  return response.data
}
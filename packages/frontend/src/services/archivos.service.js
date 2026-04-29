import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
})

// Interceptor para agregar el token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const subirFotoPerfil = async (archivo) => {
  const formData = new FormData()
  formData.append('file', archivo)

  const response = await api.post('/archivos/foto-perfil', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return response.data
}

export const subirDocumentosKYC = async (cedulaFoto, selfie) => {
  const formData = new FormData()
  if (cedulaFoto) formData.append('cedula_foto', cedulaFoto)
  if (selfie) formData.append('selfie', selfie)

  const response = await api.post('/archivos/kyc', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return response.data
}
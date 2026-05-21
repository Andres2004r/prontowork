import api from './api'

// Todas las funciones que llaman a los endpoints de autenticación

export const registrar = async (datos) => {
  const response = await api.post('/auth/registro', datos)
  return response.data
}

export const login = async (identificador, password) => {
  const response = await api.post('/auth/login', { identificador, password })
  return response.data
}

export const solicitarRecuperacion = async (email) => {
  const response = await api.post('/auth/recuperar-password', { email })
  return response.data
}

export const resetearPassword = async (token, nuevaPassword) => {
  const response = await api.post('/auth/resetear-password', { token, nuevaPassword })
  return response.data
}

export const obtenerPerfil = async () => {
  const response = await api.get('/usuarios/perfil')
  return response.data
}

export const actualizarPerfil = async (datos) => {
  const response = await api.put('/usuarios/perfil', datos)
  return response.data
}

export const obtenerPerfilPublico = async (usuarioId) => {
  const response = await api.get(`/usuarios/${usuarioId}/perfil-publico`)
  return response.data
}
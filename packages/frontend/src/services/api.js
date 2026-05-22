import axios from 'axios'

// Creamos una instancia de axios con la URL base del backend
// Así no tenemos que escribir http://localhost:3000 en cada petición
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor de peticiones:
// Antes de enviar CUALQUIER petición, este código se ejecuta
// automáticamente y agrega el token JWT si existe.
// Así no tenemos que agregarlo manualmente en cada llamada.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de respuestas:
// Si el servidor responde con 401 (token expirado o inválido),
// cerramos la sesión automáticamente y redirigimos al login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
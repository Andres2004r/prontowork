import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import PublicarOferta from './pages/empleador/PublicarOferta'
// Páginas
import Login from './pages/Login'
import Registro from './pages/Registro'
import DashboardTrabajador from './pages/trabajador/Dashboard'
import DashboardEmpleador from './pages/empleador/Dashboard'
import Perfil from './pages/Perfil'
import MisPostulaciones from './pages/trabajador/MisPostulaciones'
import Candidatos from './pages/empleador/Candidatos'
import MisContrataciones from './pages/MisContrataciones'
import Verificacion from './pages/Verificacion'
import Consentimiento from './pages/Consentimiento'
import BannerConsentimiento from './components/common/BannerConsentimiento'
import Landing from './pages/Landing'
// Verifica que tienes estos dos imports
import LoginAdmin from './pages/admin/LoginAdmin'
import PanelAdmin from './pages/admin/PanelAdmin'
import RecuperarPassword from './pages/RecuperarPassword'
import ResetearPassword from './pages/ResetearPassword'
import EditarOferta from './pages/empleador/EditarOferta'

// Componente que protege rutas privadas.
// Si el usuario no está logueado, lo redirige al login.
// Ruta que requiere login normal
function RutaProtegida({ children }) {
  const { usuario, cargando } = useAuth()

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    )
  }

  // Primero verificar si hay sesión
  if (!usuario) return <Navigate to="/login" replace />

  // Luego verificar si es admin
  if (usuario.tipo === 'admin') {
    return <Navigate to="/admin" replace />
  }

  return children
}

// Ruta exclusiva para administradores
function RutaAdmin({ children }) {
  const { usuario, cargando } = useAuth()

  console.log('RutaAdmin - usuario:', usuario)
  console.log('RutaAdmin - cargando:', cargando)

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    )
  }

  if (!usuario) {
    console.log('RutaAdmin - sin usuario, redirigiendo a login')
    return <Navigate to="/admin/login" replace />
  }

  if (usuario.tipo !== 'admin') {
    console.log('RutaAdmin - no es admin, tipo:', usuario.tipo)
    setTimeout(() => {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
    }, 0)
    return <Navigate to="/admin/login" replace />
  }

  console.log('RutaAdmin - acceso permitido')
  return children
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/recuperar-password" element={<RecuperarPassword />} />
          <Route path="/resetear-password" element={<ResetearPassword />} />

          {/* Rutas privadas — requieren login */}
          <Route path="/perfil" element={
            <RutaProtegida><Perfil /></RutaProtegida>
          } />
          <Route path="/trabajador/dashboard" element={
            <RutaProtegida><DashboardTrabajador /></RutaProtegida>
          } />
          <Route path="/empleador/dashboard" element={
            <RutaProtegida><DashboardEmpleador /></RutaProtegida>
          } />

          {/* Ruta por defecto */}
         <Route path="/" element={<Landing />} />

          <Route path="/empleador/publicar-oferta" element={
            <RutaProtegida><PublicarOferta /></RutaProtegida>
          } />
          <Route path="/empleador/publicar-oferta" element={
            <RutaProtegida><PublicarOferta /></RutaProtegida>
          } />
          <Route path="/trabajador/mis-postulaciones" element={
            <RutaProtegida><MisPostulaciones /></RutaProtegida>
          } />
          <Route path="/empleador/candidatos/:ofertaId" element={
            <RutaProtegida><Candidatos /></RutaProtegida>
          } />
          <Route path="/mis-contrataciones" element={
            <RutaProtegida><MisContrataciones /></RutaProtegida>
          } />
          <Route path="/verificacion" element={
            <RutaProtegida><Verificacion /></RutaProtegida>
          } />
          <Route path="/privacidad" element={<Consentimiento />} />
          <Route path="/admin/login" element={<LoginAdmin />} />
          <Route path="/admin" element={
            <RutaAdmin><PanelAdmin /></RutaAdmin>
          } />
          <Route path="/empleador/editar-oferta/:id" element={
              <RutaProtegida><EditarOferta /></RutaProtegida>
            } />
          <Route path="/" element={<Landing />} />
        </Routes>
        <BannerConsentimiento />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
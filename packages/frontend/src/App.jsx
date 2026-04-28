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
import PanelAdmin from './pages/admin/PanelAdmin'
// Componente que protege rutas privadas.
// Si el usuario no está logueado, lo redirige al login.
function RutaProtegida({ children }) {
  const { usuario, cargando } = useAuth()

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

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
          <Route path="/" element={<Navigate to="/login" replace />} />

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
          <Route path="/admin" element={
            <RutaProtegida><PanelAdmin /></RutaProtegida>
          } />
        </Routes>
        <BannerConsentimiento />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
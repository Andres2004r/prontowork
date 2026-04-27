import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Consentimiento() {
  const navigate = useNavigate()
  const [aceptado, setAceptado] = useState(false)

  const handleAceptar = () => {
    localStorage.setItem('consentimiento_aceptado', 'true')
    localStorage.setItem('consentimiento_fecha', new Date().toISOString())
    navigate(-1)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-500">←</button>
          <h1 className="text-lg font-semibold text-gray-800">
            Política de privacidad
          </h1>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Tratamiento de datos personales
          </h2>
          <p className="text-sm text-gray-500">
            Ley 1581 de 2012 — Colombia
          </p>

          <div className="space-y-3 text-sm text-gray-700">
            <div className="border-l-4 border-primary-500 pl-4">
              <h3 className="font-medium mb-1">¿Qué datos recopilamos?</h3>
              <p className="text-gray-600">
                Nombre, teléfono, correo electrónico, ubicación geográfica,
                foto de perfil y documentos de identidad para verificación KYC.
              </p>
            </div>

            <div className="border-l-4 border-primary-500 pl-4">
              <h3 className="font-medium mb-1">¿Para qué los usamos?</h3>
              <p className="text-gray-600">
                Para conectar trabajadores con empleadores, verificar identidades,
                procesar pagos y generar calificaciones de confianza.
              </p>
            </div>

            <div className="border-l-4 border-primary-500 pl-4">
              <h3 className="font-medium mb-1">¿Con quién los compartimos?</h3>
              <p className="text-gray-600">
                Solo con las partes directamente involucradas en una contratación.
                Nunca vendemos datos a terceros ni los usamos para publicidad.
              </p>
            </div>

            <div className="border-l-4 border-primary-500 pl-4">
              <h3 className="font-medium mb-1">Tus derechos (Habeas Data)</h3>
              <p className="text-gray-600">
                Tienes derecho a conocer, actualizar, rectificar y suprimir
                tus datos personales. Escríbenos a{' '}
                <span className="text-primary-600">privacidad@prontowork.co</span>
              </p>
            </div>

            <div className="border-l-4 border-primary-500 pl-4">
              <h3 className="font-medium mb-1">Responsable del tratamiento</h3>
              <p className="text-gray-600">
                ProntoWork S.A.S — NIT: En trámite
                San Juan de Urabá, Antioquia, Colombia
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={aceptado}
                onChange={(e) => setAceptado(e.target.checked)}
                className="mt-1 w-4 h-4 accent-primary-600"
              />
              <span className="text-sm text-gray-700">
                He leído y acepto el tratamiento de mis datos personales
                según la Ley 1581 de 2012 y la política de privacidad de ProntoWork.
              </span>
            </label>
          </div>

          <button
            onClick={handleAceptar}
            disabled={!aceptado}
            className="btn-primary"
          >
            Aceptar y continuar
          </button>
        </div>

      </div>
    </div>
  )
}
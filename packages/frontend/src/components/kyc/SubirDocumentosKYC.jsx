import { useState, useRef } from 'react'
import { subirDocumentosKYC } from '../../services/archivos.service'

function SelectorArchivo({ label, descripcion, onSeleccionar, preview }) {
  const inputRef = useRef(null)

  const handleDrop = (e) => {
    e.preventDefault()
    const archivo = e.dataTransfer.files[0]
    if (archivo) onSeleccionar(archivo)
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div
        className={`border-2 border-dashed rounded-xl p-4 text-center
                   cursor-pointer transition-colors ${
          preview
            ? 'border-primary-300 bg-primary-50'
            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
        }`}
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        {preview ? (
          <div className="space-y-2">
            <img
              src={URL.createObjectURL(preview)}
              alt={label}
              className="w-full h-32 object-cover rounded-lg"
            />
            <p className="text-xs text-primary-600 font-medium">
              ✅ {preview.name}
            </p>
          </div>
        ) : (
          <div className="space-y-2 py-4">
            <p className="text-3xl">📷</p>
            <p className="text-sm text-gray-500">{descripcion}</p>
            <p className="text-xs text-gray-400">
              JPG, PNG o WebP · Máximo 10MB
            </p>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => onSeleccionar(e.target.files[0])}
        className="hidden"
      />
    </div>
  )
}

export default function SubirDocumentosKYC({ onExito }) {
  const [cedulaFoto, setCedulaFoto] = useState(null)
  const [selfie, setSelfie] = useState(null)
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState('')

 const handleSubir = async () => {
  if (!cedulaFoto) {
    return setError('La foto de la cédula es obligatoria')
  }

  setSubiendo(true)
  setError('')

  // Función de reintento automático
  const intentarSubir = async (intentos = 2) => {
    try {
      const datos = await subirDocumentosKYC(cedulaFoto, selfie)
      onExito && onExito(datos)
    } catch (err) {
      if (intentos > 1) {
        // Esperar 1 segundo y reintentar
        console.log('Reintentando subida...')
        await new Promise(resolve => setTimeout(resolve, 1000))
        return intentarSubir(intentos - 1)
      }
      setError(err.response?.data?.error || 'Error al subir los documentos')
    }
  }

  await intentarSubir()
  setSubiendo(false)
}
console.log('Estado cedulaFoto:', cedulaFoto)
console.log('Estado subiendo:', subiendo)
  return (
    <div className="space-y-4">
      <SelectorArchivo
        label="Foto de la cédula"
        descripcion="Sube una foto clara de tu cédula de ciudadanía"
        onSeleccionar={setCedulaFoto}
        preview={cedulaFoto}
      />

      <SelectorArchivo
        label="Selfie sosteniendo la cédula (opcional)"
        descripcion="Tómate una foto sosteniendo tu cédula junto a tu cara"
        onSeleccionar={setSelfie}
        preview={selfie}
      />

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

  <button
  onClick={handleSubir}
  style={{ cursor: 'pointer', opacity: 1 }}
  className="btn-primary"
>
  {subiendo ? 'Subiendo documentos...' : 'Subir documentos'}
</button>
    </div>
  )

  
}
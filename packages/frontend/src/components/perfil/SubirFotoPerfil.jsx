import { useState, useRef } from 'react'
import { subirFotoPerfil } from '../../services/archivos.service'

export default function SubirFotoPerfil({ fotoActual, onExito }) {
  const [preview, setPreview] = useState(fotoActual || null)
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const handleSeleccionar = (e) => {
    const archivo = e.target.files[0]
    if (!archivo) return

    // Validar tipo
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) {
      setError('Solo se permiten imágenes JPG, PNG o WebP')
      return
    }

    // Validar tamaño (5MB)
    if (archivo.size > 5 * 1024 * 1024) {
      setError('La imagen no puede superar 5MB')
      return
    }

    setError('')

    // Mostrar preview local antes de subir
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(archivo)

    // Subir automáticamente
    handleSubir(archivo)
  }

  const handleSubir = async (archivo) => {
    setSubiendo(true)
    setError('')
    try {
      const datos = await subirFotoPerfil(archivo)
      onExito && onExito(datos.url)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al subir la foto')
      setPreview(fotoActual)
    } finally {
      setSubiendo(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const archivo = e.dataTransfer.files[0]
    if (archivo) {
      const fakeEvent = { target: { files: [archivo] } }
      handleSeleccionar(fakeEvent)
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">

      {/* Foto actual o placeholder */}
      <div
        className="relative w-24 h-24 rounded-full overflow-hidden
                   border-4 border-white shadow-md cursor-pointer
                   hover:opacity-90 transition-opacity"
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        {preview ? (
          <img
            src={preview}
            alt="Foto de perfil"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-primary-100 flex items-center
                          justify-center text-4xl">
            👤
          </div>
        )}

        {/* Overlay de carga */}
        {subiendo && (
          <div className="absolute inset-0 bg-black bg-opacity-50
                          flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-white border-t-transparent
                            rounded-full animate-spin" />
          </div>
        )}

        {/* Botón de editar */}
        {!subiendo && (
          <div className="absolute bottom-0 right-0 bg-primary-600
                          rounded-full p-1 shadow">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                 fill="white" className="w-3 h-3">
              <path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
            </svg>
          </div>
        )}
      </div>

      {/* Input oculto */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleSeleccionar}
        className="hidden"
      />

      <p className="text-xs text-gray-400">
        {subiendo ? 'Subiendo...' : 'Clic o arrastra para cambiar la foto'}
      </p>

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

    </div>
  )
}
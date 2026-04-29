const cloudinary = require('cloudinary').v2
require('dotenv').config()

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

// Sube un archivo a Cloudinary y retorna la URL pública
async function subirArchivo(buffer, opciones = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: opciones.folder || 'prontowork',
        resource_type: 'image',
        transformation: opciones.transformation || [],
        public_id: opciones.public_id || undefined
      },
      (error, resultado) => {
        if (error) reject(error)
        else resolve(resultado)
      }
    )
    stream.end(buffer)
  })
}

// Elimina un archivo de Cloudinary por su public_id
async function eliminarArchivo(publicId) {
  return cloudinary.uploader.destroy(publicId)
}

module.exports = { subirArchivo, eliminarArchivo }
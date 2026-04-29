const { verificarToken } = require('../../middlewares/auth.middleware')
const { subirArchivo } = require('../../utils/cloudinary')
const pool = require('../../config/database')

async function archivosRoutes(fastify) {

  // POST /api/archivos/foto-perfil
  // Sube la foto de perfil del usuario
  fastify.post('/foto-perfil', {
    preHandler: [verificarToken]
  }, async (request, reply) => {
    try {
      const data = await request.file()

      if (!data) {
        return reply.code(400).send({ error: 'No se recibió ningún archivo' })
      }

      // Validar que sea una imagen
      const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp']
      if (!tiposPermitidos.includes(data.mimetype)) {
        return reply.code(400).send({
          error: 'Solo se permiten imágenes JPG, PNG o WebP'
        })
      }

      // Leer el buffer del archivo
      const chunks = []
      for await (const chunk of data.file) {
        chunks.push(chunk)
      }
      const buffer = Buffer.concat(chunks)

      // Verificar tamaño máximo (5MB)
      if (buffer.length > 5 * 1024 * 1024) {
        return reply.code(400).send({
          error: 'La imagen no puede superar 5MB'
        })
      }

      const { id: usuarioId, tipo } = request.user

      // Subir a Cloudinary con transformaciones
      const resultado = await subirArchivo(buffer, {
        folder: 'prontowork/fotos-perfil',
        public_id: `perfil_${usuarioId}`,
        transformation: [
          { width: 400, height: 400, crop: 'fill', gravity: 'face' },
          { quality: 'auto', fetch_format: 'auto' }
        ]
      })

      // Actualizar la URL en la base de datos
      if (tipo === 'trabajador') {
        await pool.query(
          'UPDATE perfiles_trabajador SET foto_url = $1 WHERE usuario_id = $2',
          [resultado.secure_url, usuarioId]
        )
      } else if (tipo === 'empleador') {
        await pool.query(
          'UPDATE perfiles_empleador SET foto_url = $1 WHERE usuario_id = $2',
          [resultado.secure_url, usuarioId]
        )
      }

      return reply.send({
        mensaje: 'Foto de perfil actualizada correctamente',
        url: resultado.secure_url
      })

    } catch (error) {
      console.error('Error subiendo foto de perfil:', error.message)
      return reply.code(500).send({ error: 'Error al subir la imagen' })
    }
  })

  // POST /api/archivos/kyc
  // Sube documentos de verificación de identidad
  fastify.post('/kyc', {
    preHandler: [verificarToken]
  }, async (request, reply) => {
    try {
      const parts = request.files()
      const archivosSubidos = {}
      const { id: usuarioId } = request.user

      for await (const part of parts) {
        // Validar tipo
        const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp']
        if (!tiposPermitidos.includes(part.mimetype)) continue

        const chunks = []
        for await (const chunk of part.file) {
          chunks.push(chunk)
        }
        const buffer = Buffer.concat(chunks)

        if (buffer.length > 10 * 1024 * 1024) continue // Max 10MB para KYC

        // El campo puede ser 'cedula_foto' o 'selfie'
        const carpeta = part.fieldname === 'cedula_foto'
          ? 'prontowork/kyc/cedulas'
          : 'prontowork/kyc/selfies'

        const resultado = await subirArchivo(buffer, {
          folder: carpeta,
          public_id: `${part.fieldname}_${usuarioId}_${Date.now()}`,
          transformation: [
            { quality: 'auto' }
          ]
        })

        archivosSubidos[`${part.fieldname}_url`] = resultado.secure_url
      }

      if (Object.keys(archivosSubidos).length === 0) {
        return reply.code(400).send({ error: 'No se subió ningún archivo válido' })
      }

      // Actualizar URLs en la base de datos
      const campos = Object.keys(archivosSubidos)
        .map((key, i) => `${key} = $${i + 1}`)
        .join(', ')

      const valores = [
        ...Object.values(archivosSubidos),
        usuarioId
      ]

      await pool.query(
        `UPDATE perfiles_trabajador SET ${campos} WHERE usuario_id = $${valores.length}`,
        valores
      )

      return reply.send({
        mensaje: 'Documentos subidos correctamente',
        archivos: archivosSubidos
      })

    } catch (error) {
      console.error('Error subiendo documentos KYC:', error.message)
      return reply.code(500).send({ error: 'Error al subir los documentos' })
    }
  })
}

module.exports = archivosRoutes
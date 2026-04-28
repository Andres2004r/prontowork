const pool = require('../../config/database')
const { verificarAdmin } = require('../../middlewares/auth.middleware')

async function adminRoutes(fastify) {

  // GET /api/admin/stats
  fastify.get('/stats', {
    preHandler: [verificarAdmin]
  }, async (request, reply) => {
    const stats = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM usuarios) AS total_usuarios,
        (SELECT COUNT(*) FROM usuarios WHERE tipo = 'trabajador') AS total_trabajadores,
        (SELECT COUNT(*) FROM usuarios WHERE tipo = 'empleador') AS total_empleadores,
        (SELECT COUNT(*) FROM ofertas_trabajo WHERE estado = 'publicada') AS ofertas_activas,
        (SELECT COUNT(*) FROM postulaciones) AS total_postulaciones,
        (SELECT COUNT(*) FROM contrataciones) AS total_contrataciones,
        (SELECT COUNT(*) FROM contrataciones WHERE estado = 'completada') AS trabajos_completados,
        (SELECT COUNT(*) FROM usuarios WHERE verificado = 'pendiente') AS verificados_pendientes
    `)
    return reply.send(stats.rows[0])
  })

  // GET /api/admin/usuarios
  fastify.get('/usuarios', {
    preHandler: [verificarAdmin]
  }, async (request, reply) => {
    const resultado = await pool.query(`
      SELECT id, nombre, email, telefono, tipo, verificado, activo, created_at
      FROM usuarios
      WHERE tipo != 'admin'
      ORDER BY created_at DESC
      LIMIT 100
    `)
    return reply.send({ usuarios: resultado.rows })
  })

  // GET /api/admin/ofertas
  fastify.get('/ofertas', {
    preHandler: [verificarAdmin]
  }, async (request, reply) => {
    const resultado = await pool.query(`
      SELECT
        o.id, o.titulo, o.estado, o.categoria, o.ciudad,
        o.created_at,
        u.nombre AS empleador_nombre,
        COUNT(p.id) AS total_postulaciones
      FROM ofertas_trabajo o
      JOIN usuarios u ON u.id = o.empleador_id
      LEFT JOIN postulaciones p ON p.oferta_id = o.id
      GROUP BY o.id, u.nombre
      ORDER BY o.created_at DESC
      LIMIT 100
    `)
    return reply.send({ ofertas: resultado.rows })
  })

  // GET /api/admin/kyc-pendientes — ver solicitudes pendientes con fotos
  fastify.get('/kyc-pendientes', {
    preHandler: [verificarAdmin]
  }, async (request, reply) => {
    const resultado = await pool.query(`
      SELECT
        u.id, u.nombre, u.email, u.telefono, u.verificado,
        pt.cedula_numero,
        pt.cedula_foto_url,
        pt.selfie_url,
        u.created_at
      FROM usuarios u
      JOIN perfiles_trabajador pt ON pt.usuario_id = u.id
      WHERE u.verificado = 'pendiente'
      ORDER BY u.created_at ASC
    `)
    return reply.send({ solicitudes: resultado.rows })
  })

  // PATCH /api/admin/usuarios/:id/estado — activar o desactivar usuario
  fastify.patch('/usuarios/:id/estado', {
    preHandler: [verificarAdmin]
  }, async (request, reply) => {
    const { id } = request.params
    const { activo } = request.body

    await pool.query(
      'UPDATE usuarios SET activo = $1 WHERE id = $2',
      [activo, id]
    )

    return reply.send({
      mensaje: `Usuario ${activo ? 'activado' : 'desactivado'} correctamente`
    })
  })
}

module.exports = adminRoutes
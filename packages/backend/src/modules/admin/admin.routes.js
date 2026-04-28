const pool = require('../../config/database')
const { verificarToken } = require('../../middlewares/auth.middleware')

async function adminRoutes(fastify) {

  // GET /api/admin/stats — estadísticas generales
  fastify.get('/stats', {
    preHandler: [verificarToken]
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

  // GET /api/admin/usuarios — lista de usuarios
  fastify.get('/usuarios', {
    preHandler: [verificarToken]
  }, async (request, reply) => {
    const resultado = await pool.query(`
      SELECT id, nombre, email, telefono, tipo, verificado, activo, created_at
      FROM usuarios
      ORDER BY created_at DESC
      LIMIT 100
    `)
    return reply.send({ usuarios: resultado.rows })
  })

  // GET /api/admin/ofertas — lista de ofertas
  fastify.get('/ofertas', {
    preHandler: [verificarToken]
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
}

module.exports = adminRoutes
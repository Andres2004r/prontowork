const { Pool } = require('pg')
require('dotenv').config()

let pool

// Railway provee DATABASE_URL como cadena de conexión completa
// En desarrollo usamos variables separadas del .env local
if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: false }
      : false
  })
} else {
  pool = new Pool({
    host:     process.env.DB_HOST,
    port:     process.env.DB_PORT,
    database: process.env.DB_NAME,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  })
}

pool.connect((error) => {
  if (error) {
    console.error('Error conectando a PostgreSQL:', error.message)
  } else {
    console.log('Conectado a PostgreSQL')
  }
})

module.exports = pool
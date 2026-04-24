// Importamos 'pg', la librería que permite conectar Node.js con PostgreSQL
const { Pool } = require('pg')

// Importamos dotenv para leer las variables del archivo .env
require('dotenv').config()

// Pool es un grupo de conexiones a la base de datos.
// En lugar de abrir y cerrar una conexión por cada consulta
// (lo cual es lento), Pool mantiene varias conexiones abiertas
// y las reutiliza. Es más eficiente.
const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
})

// Esta función verifica que la conexión funcione al iniciar el servidor.
// Si falla, muestra el error en la consola para que lo veamos de inmediato.
pool.connect((error) => {
  if (error) {
    console.error('Error conectando a PostgreSQL:', error.message)
  } else {
    console.log('Conectado a PostgreSQL — base de datos prontowork')
  }
})

// Exportamos pool para usarlo en cualquier parte del proyecto
module.exports = pool
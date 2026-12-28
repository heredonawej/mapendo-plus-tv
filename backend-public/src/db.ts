import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false,
})

pool.on('connect', () => {
  console.log('Connexion à PostgreSQL établie.')
})

pool.on('error', (error) => {
  console.error('Erreur PostgreSQL :', error)
})

export default pool
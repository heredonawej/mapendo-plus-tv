import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import pool from './db.js'
import actualitesRouter from './routes/actualites.js'
import authRouter from './routes/auth.js'
import actualitesAdminRouter from './routes/actualites-admin.js'
import podcastsRouter from './podcasts.js'
import podcastsAdminRouter from './routes/podcasts-admin.js'
import emissionsRouter from './emissions.js'
import emissionsAdminRouter from './emissions-admin.js'
import evenementsAdminRouter from './routes/evenements-admin.js'
import evenementsRouter from './routes/evenements.js'
import diffusionAdminRouter from './routes/diffusion-admin.js'
import diffusionRouter from './routes/diffusion.js'

const app = express()
const PORT = process.env.PORT || 5002

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://mapendo-public-site.onrender.com',
  ],
}))

app.use(express.json())
app.use('/api/auth', authRouter)
app.use('/api/actualites', actualitesRouter)
app.use('/api/admin/actualites', actualitesAdminRouter)
app.use('/api/podcasts', podcastsRouter)
app.use('/api/admin/podcasts', podcastsAdminRouter)
app.use('/api/emissions', emissionsRouter)
app.use('/api/admin/emissions', emissionsAdminRouter)
app.use('/api/admin/evenements', evenementsAdminRouter)
app.use('/api/evenements', evenementsRouter)
app.use('/api/admin/diffusion', diffusionAdminRouter)
app.use('/api/diffusion', diffusionRouter)

// Route principale
app.get('/', (_req, res) => {
  res.json({
    message: 'Bienvenue sur le serveur public MAPENDO+ TV 🚀',
  })
})

// Vérification du backend
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'OK',
    message: 'Backend public opérationnel.',
  })
})

// Vérification de PostgreSQL
app.get('/api/health/database', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS date_serveur')

    res.json({
      status: 'OK',
      message: 'Connexion à PostgreSQL réussie.',
      date: result.rows[0].date_serveur,
    })
  } catch (error) {
    console.error('Erreur PostgreSQL :', error)

    res.status(500).json({
      status: 'ERROR',
      message: 'Impossible de se connecter à PostgreSQL.',
    })
  }
})

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur public démarré sur le port ${PORT}`)
})
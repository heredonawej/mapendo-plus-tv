import { Router } from 'express'
import pool from './db.js'

const router = Router()

// Récupérer toutes les émissions publiées
router.get('/', async (_req, res) => {
  try {
    const resultat = await pool.query(
      `SELECT *
       FROM emissions
       WHERE statut = 'PUBLIE'
       ORDER BY date_publication DESC NULLS LAST`
    )

    res.json({
      success: true,
      emissions: resultat.rows,
    })
  } catch (error) {
    console.error('Erreur de récupération des émissions :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer les émissions.',
    })
  }
})

// Récupérer une émission par son slug
router.get('/:slug', async (req, res) => {
  try {
    const resultat = await pool.query(
      `SELECT *
       FROM emissions
       WHERE slug = $1 AND statut = 'PUBLIE'`,
      [req.params.slug]
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Émission introuvable.',
      })
    }

    res.json({
      success: true,
      emission: resultat.rows[0],
    })
  } catch (error) {
    console.error('Erreur de récupération de l’émission :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer cette émission.',
    })
  }
})

export default router
import { Router } from 'express'
import pool from './db.js'

const router = Router()

// AFFICHER TOUS LES PODCASTS PUBLIÉS
router.get('/', async (_req, res) => {
  try {
    const resultat = await pool.query(
      `SELECT *
       FROM podcasts
       WHERE statut = 'PUBLIE'
       ORDER BY date_publication DESC NULLS LAST`
    )

    res.json({
      success: true,
      podcasts: resultat.rows,
    })
  } catch (error) {
    console.error('Erreur récupération podcasts :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer les podcasts.',
    })
  }
})

// AFFICHER UN PODCAST PAR SON SLUG
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params

    const resultat = await pool.query(
      `SELECT *
       FROM podcasts
       WHERE slug = $1 AND statut = 'PUBLIE'`,
      [slug]
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Podcast introuvable.',
      })
    }

    res.json({
      success: true,
      podcast: resultat.rows[0],
    })
  } catch (error) {
    console.error('Erreur récupération podcast :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer ce podcast.',
    })
  }
})

export default router
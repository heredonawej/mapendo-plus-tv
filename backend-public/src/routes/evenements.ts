import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// Récupérer les événements publiés
router.get('/', async (_req, res) => {
  try {
    const resultat = await pool.query(`
      SELECT
        id,
        titre,
        slug,
        description,
        image_url,
        lieu,
        date_evenement,
        statut,
        categorie
      FROM evenements
      WHERE statut = 'PUBLIE'
      ORDER BY date_evenement ASC
    `)

    res.json({
      success: true,
      evenements: resultat.rows,
    })
  } catch (error) {
    console.error('Erreur récupération événements :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer les événements.',
    })
  }
})

// Récupérer un événement par son slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params

    const resultat = await pool.query(
      `SELECT *
       FROM evenements
       WHERE slug = $1 AND statut = 'PUBLIE'`,
      [slug]
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Événement introuvable.',
      })
    }

    res.json({
      success: true,
      evenement: resultat.rows[0],
    })
  } catch (error) {
    console.error('Erreur récupération événement :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer cet événement.',
    })
  }
})

export default router
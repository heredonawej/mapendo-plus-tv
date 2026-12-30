import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// Récupérer toutes les actualités publiées
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        titre,
        slug,
        resume,
        contenu,
        image_url,
        video_url,
        categorie,
        a_la_une,
        date_publication
      FROM actualites
      WHERE statut = 'PUBLIE'
      ORDER BY date_publication DESC NULLS LAST, created_at DESC
    `)

    res.json({
      success: true,
      actualites: result.rows,
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des actualités :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer les actualités.',
    })
  }
})

// Récupérer une actualité par son slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params

    const result = await pool.query(
      `SELECT *
       FROM actualites
       WHERE slug = $1 AND statut = 'PUBLIE'`,
      [slug]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Actualité introuvable.',
      })
    }

    res.json({
      success: true,
      actualite: result.rows[0],
    })
  } catch (error) {
    console.error('Erreur lors de la récupération de l’actualité :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer cette actualité.',
    })
  }
})

export default router
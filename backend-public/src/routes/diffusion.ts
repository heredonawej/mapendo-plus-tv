import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// RÉCUPÉRER LA DIFFUSION POUR LE SITE PUBLIC
router.get('/', async (_req, res) => {
  try {
    const resultat = await pool.query(
      `SELECT plateforme, lien_diffusion, actif
       FROM configuration_diffusion
       WHERE id = 1`
    )

    res.json({
      success: true,
      diffusion: resultat.rows[0] || null,
    })
  } catch (error) {
    console.error('Erreur récupération diffusion publique :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer la diffusion.',
    })
  }
})

export default router

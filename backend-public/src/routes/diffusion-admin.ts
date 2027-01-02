import { Router } from 'express'
import jwt from 'jsonwebtoken'
import pool from '../db.js'

const router = Router()

// Vérification de l'administrateur
async function verifierAdmin(req: any, res: any, next: any) {
  try {
    const authorization = req.headers.authorization

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise.',
      })
    }

    const token = authorization.split(' ')[1]
    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error('JWT_SECRET manquant.')
    }

    const decoded = jwt.verify(token, secret) as {
      id: number
      role: string
    }

    if (decoded.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé.',
      })
    }

    const resultat = await pool.query(
      'SELECT id FROM administrateurs WHERE id = $1 AND actif = TRUE',
      [decoded.id]
    )

    if (resultat.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Compte administrateur inactif.',
      })
    }

    req.adminId = decoded.id
    next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Session invalide ou expirée.',
    })
  }
}

// RÉCUPÉRER LA CONFIGURATION
router.get('/', verifierAdmin, async (_req, res) => {
  try {
    const resultat = await pool.query(
      'SELECT * FROM configuration_diffusion WHERE id = 1'
    )

    res.json({
      success: true,
      diffusion: resultat.rows[0] || null,
    })
  } catch (error) {
    console.error('Erreur récupération diffusion :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de récupérer la configuration.',
    })
  }
})

// MODIFIER LA CONFIGURATION
router.put('/', verifierAdmin, async (req, res) => {
  try {
    const { plateforme, lien_diffusion, actif } = req.body

    const plateformesAutorisees = [
      'YOUTUBE',
      'FACEBOOK',
      'VIMEO',
      'HLS',
    ]

    if (!plateformesAutorisees.includes(plateforme)) {
      return res.status(400).json({
        success: false,
        message: 'Plateforme non reconnue.',
      })
    }

    if (typeof lien_diffusion !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Lien de diffusion invalide.',
      })
    }

    if (typeof actif !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'État de diffusion invalide.',
      })
    }

    const resultat = await pool.query(
      `INSERT INTO configuration_diffusion
       (id, plateforme, lien_diffusion, actif, updated_at)
       VALUES (1, $1, $2, $3, CURRENT_TIMESTAMP)
       ON CONFLICT (id)
       DO UPDATE SET
         plateforme = EXCLUDED.plateforme,
         lien_diffusion = EXCLUDED.lien_diffusion,
         actif = EXCLUDED.actif,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [plateforme, lien_diffusion.trim(), actif]
    )

    res.json({
      success: true,
      message: 'Configuration de diffusion enregistrée.',
      diffusion: resultat.rows[0],
    })
  } catch (error) {
    console.error('Erreur modification diffusion :', error)

    res.status(500).json({
      success: false,
      message: 'Echec de sauvegarde de la configuration.',
    })
  }
})

export default router
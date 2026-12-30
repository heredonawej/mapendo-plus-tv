import { Router } from 'express'
import jwt from 'jsonwebtoken'
import pool from '../db.js'
import uploadAudio from '../middleware/upload-audio.js'

const router = Router()

// VÉRIFIER L'ADMINISTRATEUR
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

    next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Session invalide ou expirée.',
    })
  }
}

// LISTER TOUS LES PODCASTS
router.get('/', verifierAdmin, async (_req, res) => {
  try {
    const resultat = await pool.query(
      `SELECT * FROM podcasts
       WHERE type = 'AUDIO'
       ORDER BY created_at DESC`
    )

    res.json({
      success: true,
      podcasts: resultat.rows,
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Erreur de récupération des podcasts.',
    })
  }
})

// AJOUTER UN PODCAST AUDIO
router.post(
  '/',
  verifierAdmin,
  uploadAudio.single('audio'),
  async (req, res) => {
    try {
      const {
        titre,
        slug,
        description,
        categorie,
        statut,
      } = req.body

      if (!titre || !slug || !req.file) {
        return res.status(400).json({
          success: false,
          message: 'Le titre, le slug et le fichier MP3 sont obligatoires.',
        })
      }

      const mediaUrl = (req.file as any).path

      if (!mediaUrl) {
        return res.status(500).json({
          success: false,
          message: 'Impossible de récupérer le fichier audio.',
        })
      }

      const publication =
        statut === 'PUBLIE' ? new Date() : null

      const resultat = await pool.query(
        `INSERT INTO podcasts
        (titre, slug, description, type, media_url,
         image_url, categorie, statut, date_publication)
        VALUES ($1,$2,$3,'AUDIO',$4,NULL,$5,$6,$7)
        RETURNING *`,
        [
          titre,
          slug,
          description || null,
          mediaUrl,
          categorie || null,
          statut === 'PUBLIE' ? 'PUBLIE' : 'BROUILLON',
          publication,
        ]
      )

      res.status(201).json({
        success: true,
        message: 'Fichier audio enregistré avec succès.',
        podcast: resultat.rows[0],
      })
    } catch (error: any) {
      console.error('Erreur création podcast :', error)

      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Ce podcast existe déjà.',
        })
      }

      res.status(500).json({
        success: false,
        message: 'Impossible de créer ce podcast.',
      })
    }
  }
)

// MODIFIER UN PODCAST AUDIO
router.put(
  '/:id',
  verifierAdmin,
  uploadAudio.single('audio'),
  async (req, res) => {
    try {
      const id = Number(req.params.id)

      const {
        titre,
        slug,
        description,
        categorie,
      } = req.body

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Identifiant invalide.',
        })
      }

      if (!titre || !slug) {
        return res.status(400).json({
          success: false,
          message: 'Le titre et le slug sont obligatoires.',
        })
      }

      const ancien = await pool.query(
        `SELECT media_url, image_url
         FROM podcasts
         WHERE id = $1 AND type = 'AUDIO'`,
        [id]
      )

      if (ancien.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Podcast audio introuvable.',
        })
      }

      const mediaUrl = req.file
        ? (req.file as any).path
        : ancien.rows[0].media_url

      const resultat = await pool.query(
        `UPDATE podcasts
         SET titre = $1,
             slug = $2,
             description = $3,
             media_url = $4,
             categorie = $5,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $6
         RETURNING *`,
        [
          titre,
          slug,
          description || null,
          mediaUrl,
          categorie || null,
          id,
        ]
      )

      res.json({
        success: true,
        message: 'Podcast audio modifié avec succès.',
        podcast: resultat.rows[0],
      })
    } catch (error: any) {
      console.error('Erreur modification podcast :', error)

      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Ce slug est déjà utilisé.',
        })
      }

      res.status(500).json({
        success: false,
        message: 'Impossible de modifier ce podcast.',
      })
    }
  }
)

// SUPPRIMER UN PODCAST AUDIO
router.delete('/:id', verifierAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Identifiant invalide.',
      })
    }

    const resultat = await pool.query(
      `DELETE FROM podcasts
       WHERE id = $1 AND type = 'AUDIO'
       RETURNING id`,
      [id]
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Podcast audio introuvable.',
      })
    }

    res.json({
      success: true,
      message: 'Podcast audio supprimé avec succès.',
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Impossible de supprimer ce podcast.',
    })
  }
})

export default router
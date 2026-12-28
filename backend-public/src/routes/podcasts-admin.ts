import { Router } from 'express'
import jwt from 'jsonwebtoken'
import pool from '../db.js'
import upload from '../middleware/upload.js'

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
      'SELECT * FROM podcasts ORDER BY created_at DESC'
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

// CRÉER UN PODCAST
router.post(
  '/',
  verifierAdmin,
  upload.single('image'),
  async (req, res) => {
    try {
      const {
        titre,
        slug,
        description,
        type,
        media_url,
        categorie,
        statut,
      } = req.body

      if (!titre || !slug || !type || !media_url) {
        return res.status(400).json({
          success: false,
          message: 'Veuillez remplir les champs obligatoires.',
        })
      }

      if (!['AUDIO', 'VIDEO'].includes(type)) {
        return res.status(400).json({
          success: false,
          message: 'Type de podcast invalide.',
        })
      }

      const imageUrl = req.file
        ? (req.file as any).path
        : null

      const publication = statut === 'PUBLIE'
        ? new Date()
        : null

      const resultat = await pool.query(
        `INSERT INTO podcasts
        (titre, slug, description, type, media_url,
         image_url, categorie, statut, date_publication)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING *`,
        [
          titre,
          slug,
          description || null,
          type,
          media_url,
          imageUrl,
          categorie || null,
          statut === 'PUBLIE' ? 'PUBLIE' : 'BROUILLON',
          publication,
        ]
      )

      res.status(201).json({
        success: true,
        message: 'Podcast enregistré avec succès.',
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

// MODIFIER UN PODCAST
router.put(
  '/:id',
  verifierAdmin,
  upload.single('image'),
  async (req, res) => {
    try {
      const id = Number(req.params.id)

      const {
        titre,
        slug,
        description,
        type,
        media_url,
        categorie,
      } = req.body

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Identifiant invalide.',
        })
      }

      if (!titre || !slug || !type || !media_url) {
        return res.status(400).json({
          success: false,
          message: 'Veuillez remplir les champs obligatoires.',
        })
      }

      if (!['AUDIO', 'VIDEO'].includes(type)) {
        return res.status(400).json({
          success: false,
          message: 'Type de podcast invalide.',
        })
      }

      const ancien = await pool.query(
        'SELECT image_url FROM podcasts WHERE id = $1',
        [id]
      )

      if (ancien.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Podcast introuvable.',
        })
      }

      const imageUrl = req.file
        ? (req.file as any).path
        : ancien.rows[0].image_url

      const resultat = await pool.query(
        `UPDATE podcasts
         SET titre = $1,
             slug = $2,
             description = $3,
             type = $4,
             media_url = $5,
             image_url = $6,
             categorie = $7,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $8
         RETURNING *`,
        [
          titre,
          slug,
          description || null,
          type,
          media_url,
          imageUrl,
          categorie || null,
          id,
        ]
      )

      res.json({
        success: true,
        message: 'Podcast modifié avec succès.',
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

// SUPPRIMER UN PODCAST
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
      'DELETE FROM podcasts WHERE id = $1 RETURNING id',
      [id]
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Podcast introuvable.',
      })
    }

    res.json({
      success: true,
      message: 'Podcast supprimé avec succès.',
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
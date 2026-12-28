import { Router, Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import pool from './db.js'
import upload from './middleware/upload.js'

const router = Router()

interface TokenPayload {
  id: number
  role: string
}

interface AuthRequest extends Request {
  administrateurId?: number
}

const verifierAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const autorisation = req.headers.authorization

    if (!autorisation || !autorisation.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentification nécessaire.',
      })
    }

    const token = autorisation.split(' ')[1]
    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error('JWT_SECRET non configuré.')
    }

    const decoded = jwt.verify(token, secret) as TokenPayload

    if (decoded.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès réservé à l’administrateur.',
      })
    }

    const admin = await pool.query(
      'SELECT id FROM administrateurs WHERE id = $1 AND actif = TRUE',
      [decoded.id]
    )

    if (admin.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Compte administrateur introuvable ou désactivé.',
      })
    }

    req.administrateurId = decoded.id
    next()
  } catch (error) {
    console.error('Erreur authentification :', error)

    return res.status(401).json({
      success: false,
      message: 'Session invalide ou expirée.',
    })
  }
}

// Consulter toutes les émissions
router.get('/', verifierAdmin, async (_req, res) => {
  try {
    const resultat = await pool.query(
      'SELECT * FROM emissions ORDER BY created_at DESC'
    )

    res.json({
      success: true,
      emissions: resultat.rows,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du chargement des émissions.',
    })
  }
})

// Ajouter une émission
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
        video_url,
        categorie,
        statut,
      } = req.body

      if (!titre || !slug || !video_url) {
        return res.status(400).json({
          success: false,
          message: 'Le titre, le slug et le lien vidéo sont obligatoires.',
        })
      }

      const imageUrl = req.file?.path || null
      const statutFinal = statut === 'PUBLIE' ? 'PUBLIE' : 'BROUILLON'
      const datePublication =
        statutFinal === 'PUBLIE' ? new Date() : null

      const resultat = await pool.query(
        `INSERT INTO emissions
        (titre, slug, description, image_url, video_url, categorie, statut, date_publication)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`,
        [
          titre,
          slug,
          description || null,
          imageUrl,
          video_url,
          categorie || null,
          statutFinal,
          datePublication,
        ]
      )

      res.status(201).json({
        success: true,
        message: 'Émission enregistrée avec succès.',
        emission: resultat.rows[0],
      })
    } catch (error) {
      console.error('Erreur ajout émission :', error)
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l’enregistrement de l’émission.',
      })
    }
  }
)

// Modifier une émission
router.put(
  '/:id',
  verifierAdmin,
  upload.single('image'),
  async (req, res) => {
    try {
      const { id } = req.params

      const {
        titre,
        slug,
        description,
        video_url,
        categorie,
        statut,
      } = req.body

      const imageUrl = req.file?.path || null
      const statutFinal = statut === 'PUBLIE' ? 'PUBLIE' : 'BROUILLON'

      const resultat = await pool.query(
        `UPDATE emissions
         SET titre = $1,
             slug = $2,
             description = $3,
             image_url = COALESCE($4, image_url),
             video_url = $5,
             categorie = $6,
             statut = $7,
             date_publication = CASE
               WHEN $7::varchar = 'PUBLIE'
               THEN COALESCE(date_publication, CURRENT_TIMESTAMP)
               ELSE NULL
             END,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $8
         RETURNING *`,
        [
          titre,
          slug,
          description || null,
          imageUrl,
          video_url,
          categorie || null,
          statutFinal,
          Number(id),
        ]
      )

      if (resultat.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Émission introuvable.',
        })
      }

      res.json({
        success: true,
        message: 'Émission modifiée avec succès.',
        emission: resultat.rows[0],
      })
    } catch (error) {
      console.error('Erreur modification émission :', error)
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la modification.',
      })
    }
  }
)

// Supprimer une émission
router.delete('/:id', verifierAdmin, async (req, res) => {
  try {
    const resultat = await pool.query(
      'DELETE FROM emissions WHERE id = $1 RETURNING id',
      [Number(req.params.id)]
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Émission introuvable.',
      })
    }

    res.json({
      success: true,
      message: 'Émission supprimée avec succès.',
    })
  } catch (error) {
    console.error('Erreur suppression émission :', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression.',
    })
  }
})

export default router
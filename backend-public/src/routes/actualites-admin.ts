import { Router } from 'express'
import jwt from 'jsonwebtoken'
import pool from '../db.js'
import upload from '../middleware/upload.js'

const router = Router()

// Vérifier le token administrateur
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

// CRÉER UNE ACTUALITÉ
router.post(
  '/',
  verifierAdmin,
  upload.single('image'),
  async (req, res) => {
    try {
      const {
        titre,
        slug,
        resume,
        contenu,
        categorie,
        statut,
        a_la_une,
        video_url,
      } = req.body

      if (!titre || !slug || !contenu || !categorie) {
        return res.status(400).json({
          success: false,
          message: 'Veuillez remplir les champs obligatoires.',
        })
      }

      const imageUrl = req.file
        ? (req.file as any).path
        : null

      const publication = statut === 'PUBLIE'
        ? new Date()
        : null

      const resultat = await pool.query(
        `INSERT INTO actualites
        (titre, slug, resume, contenu, image_url,
         categorie, statut, a_la_une, date_publication, video_url)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        RETURNING *`,
        [
          titre,
          slug,
          resume || null,
          contenu,
          imageUrl,
          categorie,
          statut === 'PUBLIE' ? 'PUBLIE' : 'BROUILLON',
          a_la_une === 'true',
          publication,
          video_url || null,
        ]
      )

      res.status(201).json({
        success: true,
        message: 'Actualité enregistrée avec succès.',
        actualite: resultat.rows[0],
      })
    } catch (error) {
      console.error('Erreur création actualité :', error)

      res.status(500).json({
        success: false,
        message: 'Impossible de créer cette actualité.',
      })
    }
  }
)

// MODIFIER UNE ACTUALITÉ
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
        resume,
        contenu,
        categorie,
        a_la_une,
        video_url,
      } = req.body

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Identifiant invalide.',
        })
      }

      if (!titre || !slug || !contenu || !categorie) {
        return res.status(400).json({
          success: false,
          message: 'Veuillez remplir les champs obligatoires.',
        })
      }

      const imageActuelle = await pool.query(
        'SELECT image_url FROM actualites WHERE id = $1',
        [id]
      )

      if (imageActuelle.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Actualité introuvable.',
        })
      }

      const imageUrl = req.file
        ? (req.file as any).path
        : imageActuelle.rows[0].image_url

      const resultat = await pool.query(
        `UPDATE actualites
         SET titre = $1,
             slug = $2,
             resume = $3,
             contenu = $4,
             categorie = $5,
             image_url = $6,
             a_la_une = $7,
             video_url = $8,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $9
         RETURNING *`,
        [
          titre,
          slug,
          resume || null,
          contenu,
          categorie,
          imageUrl,
          a_la_une === 'true',
          video_url || null,
          id,
        ]
      )

      res.json({
        success: true,
        message: 'Actualité modifiée avec succès.',
        actualite: resultat.rows[0],
      })
    } catch (error: any) {
      console.error('Erreur modification actualité :', error)

      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Une actualité utilise déjà ce titre ou cet identifiant.',
        })
      }

      res.status(500).json({
        success: false,
        message: 'Impossible de modifier cette actualité.',
      })
    }
  }
)

// LISTER TOUTES LES ACTUALITÉS POUR L'ADMINISTRATION
router.get('/', verifierAdmin, async (_req, res) => {
  try {
    const resultat = await pool.query(
      'SELECT * FROM actualites ORDER BY created_at DESC'
    )

    res.json({
      success: true,
      actualites: resultat.rows,
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Erreur de récupération.',
    })
  }
})

// SUPPRIMER UNE ACTUALITÉ
router.delete('/:id', verifierAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Identifiant invalide.',
      })
    }

    const actualite = await pool.query(
      'SELECT id FROM actualites WHERE id = $1',
      [id]
    )

    if (actualite.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Actualité introuvable.',
      })
    }

    await pool.query(
      'DELETE FROM actualites WHERE id = $1',
      [id]
    )

    return res.json({
      success: true,
      message: 'Actualité supprimée avec succès.',
    })
  } catch (error) {
    console.error('Erreur suppression actualité :', error)

    return res.status(500).json({
      success: false,
      message: 'Impossible de supprimer cette actualité.',
    })
  }
})

export default router
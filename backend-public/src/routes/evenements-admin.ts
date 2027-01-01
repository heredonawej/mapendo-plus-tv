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

// CRÉER UN ÉVÉNEMENT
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
        lieu,
        date_evenement,
        statut,
        categorie,
      } = req.body

      if (!titre || !slug || !description || !date_evenement) {
        return res.status(400).json({
          success: false,
          message: 'Veuillez remplir les champs obligatoires.',
        })
      }

      const date = new Date(date_evenement)

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'La date de l’événement est invalide.',
        })
      }

      const imageUrl = req.file
        ? (req.file as any).path
        : null

      const resultat = await pool.query(
        `INSERT INTO evenements
        (titre, slug, description, image_url, lieu,
         date_evenement, statut, categorie)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        RETURNING *`,
        [
          titre,
          slug,
          description,
          imageUrl,
          lieu || null,
          date,
          statut === 'PUBLIE' ? 'PUBLIE' : 'BROUILLON',
          categorie || 'Autres',
        ]
      )

      res.status(201).json({
        success: true,
        message: 'Événement enregistré avec succès.',
        evenement: resultat.rows[0],
      })
    } catch (error: any) {
      console.error('Erreur création événement :', error)

      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Un événement utilise déjà cet identifiant.',
        })
      }

      res.status(500).json({
        success: false,
        message: 'Impossible de créer cet événement.',
      })
    }
  }
)

// MODIFIER UN ÉVÉNEMENT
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
        lieu,
        date_evenement,
        statut,
        categorie,
      } = req.body

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Identifiant invalide.',
        })
      }

      if (!titre || !slug || !description || !date_evenement) {
        return res.status(400).json({
          success: false,
          message: 'Veuillez remplir les champs obligatoires.',
        })
      }

      const date = new Date(date_evenement)

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'La date de l’événement est invalide.',
        })
      }

      const evenementExistant = await pool.query(
        'SELECT image_url FROM evenements WHERE id = $1',
        [id]
      )

      if (evenementExistant.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Événement introuvable.',
        })
      }

      const imageUrl = req.file
        ? (req.file as any).path
        : evenementExistant.rows[0].image_url

      const resultat = await pool.query(
        `UPDATE evenements
         SET titre = $1,
             slug = $2,
             description = $3,
             image_url = $4,
             lieu = $5,
             date_evenement = $6,
             statut = $7,
             categorie = $8,
             date_modification = CURRENT_TIMESTAMP
         WHERE id = $9
         RETURNING *`,
        [
          titre,
          slug,
          description,
          imageUrl,
          lieu || null,
          date,
          statut === 'PUBLIE' ? 'PUBLIE' : 'BROUILLON',
          categorie || 'Autres',
          id,
        ]
      )

      res.json({
        success: true,
        message: 'Événement modifié avec succès.',
        evenement: resultat.rows[0],
      })
    } catch (error: any) {
      console.error('Erreur modification événement :', error)

      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Un événement utilise déjà cet identifiant.',
        })
      }

      res.status(500).json({
        success: false,
        message: 'Impossible de modifier cet événement.',
      })
    }
  }
)

// LISTER TOUS LES ÉVÉNEMENTS POUR L'ADMINISTRATION
router.get('/', verifierAdmin, async (_req, res) => {
  try {
    const resultat = await pool.query(
      'SELECT * FROM evenements ORDER BY date_evenement DESC'
    )

    res.json({
      success: true,
      evenements: resultat.rows,
    })
  } catch (error) {
    console.error('Erreur récupération événements :', error)

    res.status(500).json({
      success: false,
      message: 'Erreur de récupération des événements.',
    })
  }
})

// SUPPRIMER UN ÉVÉNEMENT
router.delete('/:id', verifierAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Identifiant invalide.',
      })
    }

    const evenement = await pool.query(
      'SELECT id FROM evenements WHERE id = $1',
      [id]
    )

    if (evenement.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Événement introuvable.',
      })
    }

    await pool.query(
      'DELETE FROM evenements WHERE id = $1',
      [id]
    )

    res.json({
      success: true,
      message: 'Événement supprimé avec succès.',
    })
  } catch (error) {
    console.error('Erreur suppression événement :', error)

    res.status(500).json({
      success: false,
      message: 'Impossible de supprimer cet événement.',
    })
  }
})

export default router
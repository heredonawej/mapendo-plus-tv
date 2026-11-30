import { Router } from 'express'
import { pool } from '../config/database.js'
import { authentifierDepartement } from '../middlewares/authDepartement.js'
const router = Router()

router.post(
  '/',
  authentifierDepartement,
  async (req, res) => {
    try {
      const {
        departement,
        rapport_source_id,
        titre,
        periode,
        date_rapport,
        contenu,
      } = req.body

      if (
        !departement ||
        !rapport_source_id ||
        !titre ||
        !periode ||
        !date_rapport ||
        !contenu
      ) {
        return res.status(400).json({
          success: false,
          message: 'Tous les champs du rapport sont obligatoires.',
        })
      }

      const resultat = await pool.query(
        `INSERT INTO rapports_departements (
          departement,
          rapport_source_id,
          titre,
          periode,
          date_rapport,
          contenu
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (departement, rapport_source_id)
        DO NOTHING
        RETURNING *`,
        [
          departement,
          rapport_source_id,
          titre,
          periode,
          date_rapport,
          contenu,
        ],
      )

      if (resultat.rows.length === 0) {
        return res.status(409).json({
          success: false,
          message: 'Ce rapport a déjà été transmis.',
        })
      }

      return res.status(201).json({
        success: true,
        message: 'Rapport reçu avec succès par la Direction générale.',
        rapport: resultat.rows[0],
      })
    } catch (error) {
      console.error('Erreur réception rapport :', error)

      return res.status(500).json({
        success: false,
        message: 'Impossible de recevoir le rapport.',
      })
    }
  },
)

export default router
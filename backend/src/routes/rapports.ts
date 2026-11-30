import { Router } from 'express'
import { pool } from '../config/database.js'
import {
  authentifier,
  exigerDirecteurGeneral,
} from '../middlewares/authMiddleware.js'

const router = Router()

async function notifierDirectionProgrammes(
  rapport: any,
  statut: 'APPROUVE' | 'REJETE',
) {
  const url = process.env.DIRECTION_PROGRAMMES_API_URL
  const cleSecrete = process.env.DEPARTEMENTS_API_KEY

  if (!url || !cleSecrete) {
    throw new Error('Configuration de communication manquante.')
  }

  const reponse = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': cleSecrete,
    },
    body: JSON.stringify({
      rapport_source_id: rapport.rapport_source_id,
      statut,
      motif_rejet: rapport.motif_rejet,
    }),
    signal: AbortSignal.timeout(15000),
  })

  if (!reponse.ok) {
    const erreur = await reponse.json().catch(() => null)
    throw new Error(
      erreur?.message || 'Échec de la synchronisation.',
    )
  }
}

router.use(authentifier)
router.use(exigerDirecteurGeneral)

// 1. Récupérer les rapports reçus
router.get('/', async (req, res) => {
  try {
    const { statut, departement } = req.query

    const conditions: string[] = []
    const valeurs: unknown[] = []

    if (typeof statut === 'string') {
      valeurs.push(statut)
      conditions.push(`statut = $${valeurs.length}`)
    }

    if (typeof departement === 'string') {
      valeurs.push(departement)
      conditions.push(`departement = $${valeurs.length}`)
    }

    const where =
      conditions.length > 0
        ? `WHERE ${conditions.join(' AND ')}`
        : ''

    const resultat = await pool.query(
      `SELECT
        id,
        departement,
        rapport_source_id,
        titre,
        periode,
        TO_CHAR(date_rapport, 'YYYY-MM-DD') AS date_rapport,
        contenu,
        statut,
        motif_rejet,
        soumis_le,
        decision_le,
        directeur_id,
        created_at
       FROM rapports_departements
       ${where}
       ORDER BY soumis_le DESC`,
      valeurs,
    )

    return res.json({
      success: true,
      rapports: resultat.rows,
    })
  } catch (error) {
    console.error('Erreur récupération rapports DG :', error)

    return res.status(500).json({
      success: false,
      message: 'Impossible de récupérer les rapports.',
    })
  }
})

// 2. Consulter un rapport précis
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Identifiant invalide.',
      })
    }

    const resultat = await pool.query(
      `SELECT *
       FROM rapports_departements
       WHERE id = $1`,
      [id],
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rapport introuvable.',
      })
    }

    return res.json({
      success: true,
      rapport: resultat.rows[0],
    })
  } catch (error) {
    console.error('Erreur consultation rapport :', error)

    return res.status(500).json({
      success: false,
      message: 'Impossible de consulter ce rapport.',
    })
  }
})

// 3. Approuver un rapport
router.patch('/:id/approuver', async (req, res) => {
  try {
    const id = Number(req.params.id)
    const utilisateur = (req as any).utilisateur

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Identifiant invalide.',
      })
    }

    const resultat = await pool.query(
      `UPDATE rapports_departements
       SET statut = 'APPROUVE',
           directeur_id = $1,
           decision_le = CURRENT_TIMESTAMP,
           motif_rejet = NULL
       WHERE id = $2
       AND statut = 'EN_ATTENTE'
       RETURNING *`,
      [utilisateur.id, id],
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rapport introuvable ou déjà traité.',
      })
    }

    await pool.query(
      `INSERT INTO historique_actions (
        utilisateur_id,
        action,
        description
      )
      VALUES ($1, $2, $3)`,
      [
        utilisateur.id,
        'APPROBATION_RAPPORT',
        `Approbation du rapport : ${resultat.rows[0].titre}`,
      ],
    )

    let synchronisation = true

try {
  await notifierDirectionProgrammes(
    resultat.rows[0],
    'APPROUVE',
  )
} catch (error) {
  synchronisation = false
  console.error('Erreur synchronisation approbation :', error)
}

    return res.json({
      success: true,
      message: 'Rapport approuvé avec succès.',
      rapport: resultat.rows[0],
    })
  } catch (error) {
    console.error('Erreur approbation rapport :', error)

    return res.status(500).json({
      success: false,
      message: 'Impossible d’approuver ce rapport.',
    })
  }
})

// 4. Rejeter un rapport
router.patch('/:id/rejeter', async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { motif_rejet } = req.body
    const utilisateur = (req as any).utilisateur

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Identifiant invalide.',
      })
    }

    if (
      typeof motif_rejet !== 'string' ||
      !motif_rejet.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Le motif du rejet est obligatoire.',
      })
    }

    const resultat = await pool.query(
      `UPDATE rapports_departements
       SET statut = 'REJETE',
           motif_rejet = $1,
           directeur_id = $2,
           decision_le = CURRENT_TIMESTAMP
       WHERE id = $3
       AND statut = 'EN_ATTENTE'
       RETURNING *`,
      [motif_rejet.trim(), utilisateur.id, id],
    )

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rapport introuvable ou déjà traité.',
      })
    }

    await pool.query(
      `INSERT INTO historique_actions (
        utilisateur_id,
        action,
        description
      )
      VALUES ($1, $2, $3)`,
      [
        utilisateur.id,
        'REJET_RAPPORT',
        `Rejet du rapport : ${resultat.rows[0].titre}`,
      ],
    )

    let synchronisation = true

try {
  await notifierDirectionProgrammes(
    resultat.rows[0],
    'REJETE',
  )
} catch (error) {
  synchronisation = false
  console.error('Erreur synchronisation rejet :', error)
}

    return res.json({
      success: true,
      message: 'Rapport rejeté avec succès.',
      rapport: resultat.rows[0],
    })
  } catch (error) {
    console.error('Erreur rejet rapport :', error)

    return res.status(500).json({
      success: false,
      message: 'Impossible de rejeter ce rapport.',
    })
  }
})

export default router
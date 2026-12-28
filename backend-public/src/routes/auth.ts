import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../db.js'

const router = Router()

router.post('/connexion', async (req, res) => {
  try {
    const { identifiant, mot_de_passe } = req.body

    if (!identifiant || !mot_de_passe) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez remplir tous les champs.',
      })
    }

    const resultat = await pool.query(
      `SELECT id, nom_complet, identifiant, mot_de_passe, role
       FROM administrateurs
       WHERE identifiant = $1 AND actif = TRUE`,
      [identifiant]
    )

    if (resultat.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Identifiant ou mot de passe incorrect.',
      })
    }

    const administrateur = resultat.rows[0]

    const motDePasseValide = await bcrypt.compare(
      mot_de_passe,
      administrateur.mot_de_passe
    )

    if (!motDePasseValide) {
      return res.status(401).json({
        success: false,
        message: 'Identifiant ou mot de passe incorrect.',
      })
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error('JWT_SECRET est absent du fichier .env')
    }

    const token = jwt.sign(
      {
        id: administrateur.id,
        role: administrateur.role,
      },
      secret,
      { expiresIn: '8h' }
    )

    res.json({
      success: true,
      message: 'Connexion réussie.',
      token,
      administrateur: {
        id: administrateur.id,
        nom_complet: administrateur.nom_complet,
        identifiant: administrateur.identifiant,
        role: administrateur.role,
      },
    })
  } catch (error) {
    console.error('Erreur de connexion :', error)

    res.status(500).json({
      success: false,
      message: 'Une erreur est survenue lors de la connexion.',
    })
  }
})

export default router
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import pool from './db.js'

async function creerAdministrateur() {
  try {
    const nom = process.env.ADMIN_NOM
    const identifiant = process.env.ADMIN_IDENTIFIANT
    const motDePasse = process.env.ADMIN_PASSWORD

    if (!nom || !identifiant || !motDePasse) {
      throw new Error('Variables ADMIN manquantes dans le fichier .env')
    }

    const existant = await pool.query(
      'SELECT id FROM administrateurs WHERE identifiant = $1',
      [identifiant]
    )

    if (existant.rows.length > 0) {
      console.log('Cet administrateur existe déjà.')
      return
    }

    const hash = await bcrypt.hash(motDePasse, 12)

    await pool.query(
      `INSERT INTO administrateurs
       (nom_complet, identifiant, mot_de_passe, role)
       VALUES ($1, $2, $3, $4)`,
      [nom, identifiant, hash, 'ADMIN']
    )

    console.log('Administrateur créé avec succès !')
  } catch (error) {
    console.error('Erreur :', error)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

creerAdministrateur()
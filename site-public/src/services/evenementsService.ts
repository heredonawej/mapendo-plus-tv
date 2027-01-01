const API_URL = import.meta.env.VITE_API_URL

export interface Evenement {
  id: number
  titre: string
  slug: string
  description: string
  image_url: string | null
  lieu: string | null
  categorie: string
  date_evenement: string
  statut: 'PUBLIE' | 'BROUILLON'
  date_creation?: string
  date_modification?: string
}

function obtenirToken() {
  return localStorage.getItem('mapendo_admin_token')
}

async function requeteAPI(
  url: string,
  options: RequestInit = {}
) {
  const token = obtenirToken()

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { 'Content-Type': 'application/json' }),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

  const donnees = await response.json()

  if (!response.ok) {
    throw new Error(
      donnees.message || 'Une erreur est survenue.'
    )
  }

  return donnees
}

// Récupérer tous les événements pour l'administration
export async function obtenirTousLesEvenements(): Promise<Evenement[]> {
  const donnees = await requeteAPI('/admin/evenements')
  return donnees.evenements
}

// Créer un événement
export async function creerEvenement(formulaire: FormData) {
  return requeteAPI('/admin/evenements', {
    method: 'POST',
    body: formulaire,
  })
}

// Modifier un événement
export async function modifierEvenement(
  id: number,
  formulaire: FormData
) {
  return requeteAPI(`/admin/evenements/${id}`, {
    method: 'PUT',
    body: formulaire,
  })
}

// Supprimer un événement
export async function supprimerEvenement(id: number) {
  return requeteAPI(`/admin/evenements/${id}`, {
    method: 'DELETE',
  })
}

// Récupérer les événements publiés pour le site public
export async function obtenirEvenements(): Promise<Evenement[]> {
  const response = await fetch(`${API_URL}/evenements`)
  const donnees = await response.json()

  if (!response.ok) {
    throw new Error(
      donnees.message || 'Impossible de récupérer les événements.'
    )
  }

  return donnees.evenements
}

// Récupérer un événement publié par son slug
export async function obtenirEvenementParSlug(
  slug: string
): Promise<Evenement> {
  const response = await fetch(
    `${API_URL}/evenements/${encodeURIComponent(slug)}`
  )

  const donnees = await response.json()

  if (!response.ok) {
    throw new Error(
      donnees.message || 'Impossible de récupérer cet événement.'
    )
  }

  return donnees.evenement
}
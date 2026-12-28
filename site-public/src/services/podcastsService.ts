import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

export interface Podcast {
  id: number
  titre: string
  slug: string
  description: string | null
  type: 'AUDIO' | 'VIDEO'
  media_url: string
  image_url: string | null
  categorie: string | null
  statut: 'PUBLIE' | 'BROUILLON'
  date_publication: string | null
}

export async function obtenirPodcasts(): Promise<Podcast[]> {
  const response = await axios.get(`${API_URL}/podcasts`)
  return response.data.podcasts
}

export async function obtenirPodcastParSlug(
  slug: string
): Promise<Podcast> {
  const response = await axios.get(`${API_URL}/podcasts/${slug}`)
  return response.data.podcast
}
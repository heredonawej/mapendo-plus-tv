import {
  Newspaper,
  Video,
  Headphones,
  CalendarDays,
  LogOut,
  Settings,
  Tv,
} from 'lucide-react'

function AdminDashboard() {
  const administrateur = JSON.parse(
    localStorage.getItem('mapendo_admin') || '{}'
  )

  const deconnexion = () => {
    localStorage.removeItem('mapendo_admin_token')
    localStorage.removeItem('mapendo_admin')
    window.location.href = '/admin'
  }

  const sections = [
    {
      titre: 'Actualités',
      description: 'Publier et gérer les articles.',
      icone: Newspaper,
      couleur: 'bg-blue-600',
      lien: '/admin/actualites',
    },
    {
      titre: 'Vidéothèque',
      description: 'Gérer les vidéos de la chaîne.',
      icone: Video,
      couleur: 'bg-purple-600',
      lien: '/admin/videotheque',
    },
    {
      titre: 'Podcasts',
      description: 'Gérer les podcasts audio et vidéo.',
      icone: Headphones,
      couleur: 'bg-green-600',
      lien: '/admin/podcasts',
    },
    {
      titre: 'Émissions',
      description: 'Gérer les programmes télévisés.',
      icone: Tv,
      couleur: 'bg-orange-600',
      lien: '/admin/emissions',
    },
    {
      titre: 'Événements',
      description: 'Gérer les événements et activités.',
      icone: CalendarDays,
      couleur: 'bg-pink-600',
      lien: '/admin/evenements',
    },
    {
      titre: 'Paramètres',
      description: 'Configurer le site public.',
      icone: Settings,
      couleur: 'bg-gray-600',
      lien: '/admin/parametres',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-100">

      <header className="bg-gray-950 text-white px-8 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold">
            MAPENDO<span className="text-red-500">+</span> TV
          </h1>
          <p className="text-gray-400 text-sm">
            Administration du site public
          </p>
        </div>

        <button
          onClick={deconnexion}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
        >
          <LogOut size={18} />
          Déconnexion
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">

        <div className="mb-10">
          <p className="text-gray-500">Bienvenue,</p>

          <h2 className="text-3xl font-bold text-gray-900">
            {administrateur.nom_complet || 'Administrateur'}
          </h2>

          <p className="text-gray-500 mt-2">
            Gérez les contenus et les activités du site public MAPENDO+ TV.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {sections.map((section) => {
            const Icone = section.icone

            return (
              <div
                key={section.titre}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition"
              >
                <div className={`${section.couleur} w-14 h-14 rounded-xl flex items-center justify-center mb-5`}>
                  <Icone size={27} className="text-white" />
                </div>

                <h3 className="text-xl font-bold text-gray-900">
                  {section.titre}
                </h3>

                <p className="text-gray-500 mt-2 text-sm">
                  {section.description}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    window.location.href = section.lien
                  }}
                  className="mt-5 text-red-600 font-semibold text-sm"
                >
                  Gérer →
                </button>
              </div>
            )
          })}

        </div>

      </main>
    </div>
  )
}

export default AdminDashboard
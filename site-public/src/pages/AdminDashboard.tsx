import {
  Newspaper,
  Headphones,
  CalendarDays,
  LogOut,
  Settings,
  Tv,
  Radio,
  ArrowUpRight,
  LayoutDashboard,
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
      description: 'Publier, modifier et gérer les articles.',
      detail: 'Gestion de l’information',
      icone: Newspaper,
      couleur: 'from-blue-500 to-blue-700',
      lien: '/admin/actualites',
    },
    {
      titre: 'Podcasts',
      description: 'Gérer les contenus audio de la chaîne.',
      detail: 'Bibliothèque audio',
      icone: Headphones,
      couleur: 'from-green-500 to-emerald-700',
      lien: '/admin/podcasts',
    },
    {
      titre: 'Émissions',
      description: 'Gérer les programmes télévisés.',
      detail: 'Programmes TV',
      icone: Tv,
      couleur: 'from-orange-500 to-orange-700',
      lien: '/admin/emissions',
    },
    {
      titre: 'Événements',
      description: 'Organiser et publier les activités.',
      detail: 'Agenda de la chaîne',
      icone: CalendarDays,
      couleur: 'from-pink-500 to-rose-700',
      lien: '/admin/evenements',
    },
    {
  titre: 'Diffusion TV en direct',
  description: 'Configurer le lien de diffusion de la télévision.',
  detail: 'Gestion du direct',
  icone: Radio,
  couleur: 'from-red-500 to-red-800',
  lien: '/admin/diffusion',
},
    {
      titre: 'Paramètres',
      description: 'Configurer les informations du site public.',
      detail: 'Configuration',
      icone: Settings,
      couleur: 'from-gray-500 to-gray-700',
      lien: '/admin/parametres',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-20 border-b border-gray-800 bg-gray-950 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-600">
              <Tv size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                MAPENDO<span className="text-red-500">+</span> TV
              </h1>
              <p className="text-xs text-gray-400">
                Administration du site public
              </p>
            </div>
          </div>

          <button
            onClick={deconnexion}
            className="flex items-center justify-center gap-2 self-start rounded-xl bg-red-600 px-5 py-3 text-sm font-bold transition hover:bg-red-700 sm:self-auto"
          >
            <LogOut size={17} />
            Déconnexion
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <section className="mb-10 overflow-hidden rounded-3xl bg-gradient-to-r from-gray-950 via-gray-900 to-red-950 p-7 text-white shadow-xl sm:p-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                ESPACE ADMINISTRATEUR
              </div>

              <p className="mb-2 text-sm text-gray-400">
                Bienvenue dans votre espace,
              </p>

              <h2 className="text-2xl font-extrabold sm:text-3xl">
                {administrateur.nom_complet || 'Administrateur'}
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-gray-300">
                Gérez les actualités, les émissions, les podcasts et les
                activités de MAPENDO+ TV depuis un seul espace.
              </p>
            </div>

            <div className="hidden h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/5 sm:flex">
              <LayoutDashboard size={48} className="text-red-400" />
            </div>
          </div>
        </section>

        <div className="mb-7">
          <p className="text-sm font-semibold uppercase tracking-widest text-red-600">
            Gestion du site
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
            Tableau de bord
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Sélectionnez un espace pour commencer la gestion.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => {
            const Icone = section.icone

            return (
              <button
                key={section.titre}
                type="button"
                onClick={() => {
                  window.location.href = section.lien
                }}
                className="group rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${section.couleur} text-white shadow-lg`}
                  >
                    <Icone size={27} />
                  </div>

                  <ArrowUpRight
                    size={22}
                    className="text-gray-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-red-600"
                  />
                </div>

                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-600">
                  {section.detail}
                </p>

                <h3 className="text-xl font-extrabold text-gray-900">
                  {section.titre}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {section.description}
                </p>

                <div className="mt-6 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm font-bold text-gray-800 transition group-hover:text-red-600">
                  Accéder à la gestion
                  <span aria-hidden="true">→</span>
                </div>
              </button>
            )
          })}
        </div>

        <footer className="mt-12 border-t border-gray-200 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} MAPENDO+ TV — Administration du site public.
        </footer>
      </main>
    </div>
  )
}

export default AdminDashboard
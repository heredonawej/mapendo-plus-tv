import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import App from './App'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import ActualitesAdmin from './pages/ActualitesAdmin'
import ActualiteDetail from './pages/ActualiteDetail'
import PodcastsAdmin from './pages/PodcastsAdmin'
import EmissionsAdmin from './pages/EmissionsAdmin'
import EvenementsAdmin from './pages/EvenementsAdmin'
import EvenementDetail from './pages/EvenementDetail'
import Actualites from './pages/Actualites'
import DiffusionAdmin from './pages/DiffusionAdmin'

import './index.css'

const token = localStorage.getItem('mapendo_admin_token')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/actualites/:slug" element={<ActualiteDetail />} />
        <Route path="/evenements/:slug" element={<EvenementDetail />} />

        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={token ? <AdminDashboard /> : <AdminLogin />} />
        <Route path="/admin/actualites" element={token ? <ActualitesAdmin /> : <AdminLogin />} />
        <Route path="/admin/podcasts" element={token ? <PodcastsAdmin /> : <AdminLogin />} />
        <Route path="/admin/emissions" element={token ? <EmissionsAdmin /> : <AdminLogin />} />
        <Route path="/admin/evenements" element={token ? <EvenementsAdmin /> : <AdminLogin />} />
        <Route
  path="/admin/diffusion"
  element={token ? <DiffusionAdmin /> : <AdminLogin />}
/>
        <Route path="*" element={<App />} />
        <Route path="/actualites" element={<Actualites />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
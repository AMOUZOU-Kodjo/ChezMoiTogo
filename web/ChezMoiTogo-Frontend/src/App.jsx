// Importation des components et router

import { useState, useCallback, useEffect, Suspense, lazy } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar'
import Footer from './components/Footer'
import AnnonceDetail from './components/AnnonceDetail'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import { NotificationProvider } from './contexts/NotificationContext'
// Dans votre App.jsx ou routes.js
import { APITest } from './pages/APITest';
import * as api from './api'; // 👈 IMPORTANT

// Exposer l'API globalement pour les tests dans la console
window.api = api; // 👈 AJOUTEZ CETTE LIGNE



//Déclaration des constantes
const Accueil = lazy(() => import('./pages/Accueil'))
const Annonces = lazy(() => import('./pages/Annonces'))
const AnnoncesToutes = lazy(() => import('./pages/AnnoncesToutes'))
const Publier = lazy(() => import('./pages/Publier'))
const CommentCaMarche = lazy(() => import('./pages/CommentCaMarche'))
const Tarifs = lazy(() => import('./pages/Tarifs'))
const Connexion = lazy(() => import('./pages/Connexion'))
const Inscription = lazy(() => import('./pages/Inscription'))
const Favoris = lazy(() => import('./pages/Favoris'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Admin = lazy(() => import('./pages/Admin'))
const MentionsLegales = lazy(() => import('./pages/MentionsLegales'))
const PolitiqueConfidentialite = lazy(() => import('./pages/PolitiqueConfidentialite'))
const FAQ = lazy(() => import('./pages/FAQ'))
const APropos = lazy(() => import('./pages/APropos'))
const Compte = lazy(() => import('./pages/Compte'))
const Telechargement = lazy(() => import('./pages/Telechargement'))
const Contact = lazy(() => import('./pages/Contact'))
const Chat = lazy(() => import('./pages/Chat'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const Notifications = lazy(() => import('./pages/Notifications'))
const DepotAnnonce = lazy(() => import('./pages/DepotAnnonce'))


//Constante de leture de page stylisé
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <span className="loading loading-spinner loading-lg text-primary"></span>
  </div>
)


//Constante de Home 
const Home = () => {
  const [filters, setFilters] = useState({
    property_type_id: '',
    neighborhood_id: '',
    contract_type: '',
    budget_max: '',
  })
  const [selectedListing, setSelectedListing] = useState(null)

  const handleSearch = useCallback((newFilters) => setFilters({ ...newFilters }), [])

  return (
    <>
      <Accueil onSearch={handleSearch} />
      <Annonces filters={filters} onSelect={setSelectedListing} />
      <CommentCaMarche />
      <Tarifs />
      <Publier />
      <Footer />
      {selectedListing && (
        <AnnonceDetail listing={selectedListing} onClose={() => setSelectedListing(null)} />
      )}
    </>
  )
}


//Constante de Scrolling
const HashScroller = () => {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = hash.replace('#', '')
    const retry = (times) => {
      if (times <= 0) return
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        setTimeout(() => retry(times - 1), 150)
      }
    }
    retry(15)
  }, [hash])
  return null
}


//Fonction app
const App = () => {
  const { pathname } = useLocation()
  const isCompte = pathname === '/compte'

  useEffect(() => {
    localStorage.removeItem('favorites')
    localStorage.removeItem('fav_ids')
    import('./utils/favorites').then(m => m.getFavorites()).catch(() => {})
  }, [])

  return (
  <ErrorBoundary>
    <NotificationProvider>
      {!isCompte && <NavBar />}
      <HashScroller />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/test-api" element={<APITest />} />
        <Route path="/" element={<Home />} />
        <Route path="/annonces" element={<AnnoncesToutes />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/favoris" element={<Favoris />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/depot-annonce" element={<ProtectedRoute><DepotAnnonce /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute requireAdmin><Admin /></ProtectedRoute>} />
        <Route path="/mentions-legales" element={<MentionsLegales />} />
        <Route path="/confidentialite" element={<PolitiqueConfidentialite />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/a-propos" element={<APropos />} />
        <Route path="/compte" element={<ProtectedRoute><Compte /></ProtectedRoute>} />
        <Route path="/telechargement" element={<Telechargement />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      </Routes>
      </Suspense>
    </NotificationProvider>
  </ErrorBoundary>
  )
}

export default App

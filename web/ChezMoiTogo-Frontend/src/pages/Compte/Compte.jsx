// src/pages/Compte/Compte.jsx
// ============================================
// PAGE : COMPTE UTILISATEUR
// Version refactorisée et modulaire
// ============================================

import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Menu, X, Bell, Home } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useNotifications } from '../../contexts/NotificationContext';
import AnnonceDetail from '../../components/AnnonceDetail';
import Chat from '../../pages/Chat';

// Hooks personnalisés
import { useToast } from './hooks/useToast';
import { useFavorites } from './hooks/useFavorites';
import { useListings } from './hooks/useListings';
import { useProfile } from './hooks/useProfile';

// Composants
import { SidebarNav } from './components/SidebarNav';
import { ProfileSection } from './components/ProfileSection';
import { ProfileEdit } from './components/ProfileEdit';
import { FavoritesList } from './components/FavoritesList';
import { AlertsList } from './components/AlertsList';
import { MyListings } from './components/MyListings';

// Utilitaires
import { TABS } from './utils/constants';
import { toModal, getDisplayName } from './utils/helpers';

const Compte = () => {
  // ===== ROUTER =====
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialTab = searchParams.get('tab') || 'profil';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [pendingChatListing, setPendingChatListing] = useState(null);
  const { user, isAuthenticated, logout, updateUser } = useAuth();

  // ===== AUTH =====
  const { user, isAuthenticated, logout, updateUser } = useAuth();
  const { totalUnread } = useNotifications();

  // ===== TOAST =====
  const { toast, showToast } = useToast();

  // ===== PROFIL =====
  const profile = useProfile(user, updateUser);

  // ===== FAVORIS =====
  const favorites = useFavorites();

  // ===== ANNONCES =====
  const listings = useListings();

  // ===== ALERTES =====
  const [subscriptions, setSubscriptions] = useState([]);
  useEffect(() => {
    try {
      setSubscriptions(JSON.parse(localStorage.getItem('subscriptions') || '[]'));
    } catch {
      setSubscriptions([]);
    }
  }, []);

  const removeSub = (idx) => {
    const updated = subscriptions.filter((_, i) => i !== idx);
    setSubscriptions(updated);
    localStorage.setItem('subscriptions', JSON.stringify(updated));
    showToast('Alerte supprimée', 'error');
  };

  // ===== SYNC URL =====
  useEffect(() => {
    const currentTab = searchParams.get('tab') || 'profil';
    if (currentTab !== activeTab) {
      navigate(`/compte?tab=${activeTab}`, { replace: true });
    }
  }, [activeTab, navigate, searchParams]);

  // ===== COMPTES =====
  const counts = {
    favoris: favorites.favorites.length,
    alertes: subscriptions.length,
  };

  // ===== NAVIGATION =====
  const navProps = {
    activeTab,
    setActiveTab,
    counts,
    user,
    displayName: getDisplayName(user),
    profileScore: profile.profileScore,
    profilePhoto: profile.profile.photo,
    isAuthenticated,
    logout,
    onNavClick: () => setMobileMenuOpen(false),
  };

  const tabContent = () => {
    switch (activeTab) {
      case 'profil':
        return profile.editing ? (
          <ProfileEdit
            profile={profile}
            onCancel={() => profile.setEditing(false)}
          />
        ) : (
          <ProfileSection
            user={user}
            profile={profile.profile}
            onEdit={() => profile.setEditing(true)}
          />
        );

      case 'favoris':
        return (
          <div key="favoris" className="animate-[fadeUp_0.35s_ease_both]">
            <p className="text-sm text-gray-500 mb-5">
              <strong className="text-gray-900">{favorites.favorites.length}</strong> annonce{favorites.favorites.length !== 1 ? 's' : ''} sauvegardée{favorites.favorites.length !== 1 ? 's' : ''}
            </p>
            <FavoritesList
              favorites={favorites.favorites}
              removingIds={favorites.removingIds}
              onOpen={(item) => setSelectedListing(toModal(item))}
              onRemove={favorites.removeFav}
            />
          </div>
        );

      case 'alertes':
        return (
          <AlertsList
            subscriptions={subscriptions}
            onRemove={removeSub}
          />
        );

    //   case 'annonces':
    //     return (
    //       <MyListings
    //         listings={listings.listings}
    //         loading={listings.loading}
    //         onSelect={(item) => setSelectedListing(toModal(item))}
    //         onHide={async (id) => {
    //           const result = await listings.hideListingById(id);
    //           if (result.success) {
    //             showToast('Annonce masquée', 'success');
    //           } else {
    //             showToast(result.error || 'Erreur lors du masquage', 'error');
    //           }
    //         }}
    //       />
    //     );

    // Dans src/pages/Compte/Compte.jsx - Section favoris

case 'favoris':
  return (
    <div key="favoris" className="animate-[fadeUp_0.35s_ease_both]">
      <p className="text-sm text-gray-500 mb-5">
        <strong className="text-gray-900">{favorites.favorites.length}</strong> annonce{favorites.favorites.length !== 1 ? 's' : ''} sauvegardée{favorites.favorites.length !== 1 ? 's' : ''}
      </p>
      <FavoritesList
        favorites={favorites.favorites}
        removingIds={favorites.removingIds}
        onOpen={(item) => setSelectedListing(toModal(item))}
        onRemove={favorites.removeFav}
      />
    </div>
  );

      case 'chat':
        return (
          <div className="h-full w-full">
            <Chat embedded pendingListing={pendingChatListing} />
          </div>
        );

      default:
        return null;
    }
  };

  // ============================================
  // RENDU
  // ============================================
  return (
    <div className="min-h-screen bg-[#F4F6F5] font-['Inter',sans-serif] [&_*]:box-border">
      {/* Menu mobile */}
      <button
        className={`fixed top-14 right-4 z-[60] w-10 h-10 flex items-center justify-center rounded-xl bg-white shadow-lg border border-gray-100 text-gray-700 cursor-pointer lg:hidden hover:shadow-xl hover:scale-105 transition-all duration-300 ${
          activeTab === 'chat' ? 'hidden' : ''
        }`}
        onClick={() => setMobileMenuOpen(true)}
        aria-label="Ouvrir le menu"
      >
        <Menu size={20} />
      </button>

      {/* Drawer mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] bg-black/40 lg:hidden animate-[fadeIn_0.2s_ease]">
          <aside
            className="fixed top-0 left-0 bottom-0 w-[280px] z-[71] bg-white shadow-2xl flex flex-col animate-[slideRight_0.3s_ease_both]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <span className="text-sm font-bold text-gray-900">Menu</span>
              <button
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-transparent text-gray-500 border-none cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarNav {...navProps} />
            </div>
          </aside>
        </div>
      )}

      {/* Layout */}
      <div className="flex min-h-screen relative z-[1]">
        {/* Sidebar desktop */}
        <aside
          className="fixed top-0 left-0 bottom-0 w-[240px] z-50 hidden lg:flex flex-col pt-4"
          aria-label="Navigation du compte"
        >
          <div className="flex-1 flex flex-col bg-white border-r border-gray-100 shadow-[2px_0_16px_rgba(0,0,0,0.04)] overflow-hidden">
            <SidebarNav {...navProps} onNavClick={undefined} />
          </div>
        </aside>

        {/* Contenu principal */}
        <main
          className={`flex-1 lg:ml-[240px] flex flex-col ${
            activeTab === 'chat'
              ? 'h-screen overflow-hidden p-0'
              : 'min-h-screen overflow-y-auto p-4 sm:p-6 lg:p-8 xl:p-10 pt-16 sm:pt-8 pb-20 lg:pb-8'
          }`}
        >
          {/* En-tête */}
          {activeTab !== 'chat' && (
            <div className="mb-2 sm:mb-3 animate-[fadeUp_0.4s_ease] shrink-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4722A] mb-1">
                Espace personnel
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-1">
                {isAuthenticated ? (
                  <>
                    Bonjour,{' '}
                    <span className="bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] bg-clip-text text-transparent">
                      {user?.prenom || user?.name || user?.email || ''}
                    </span>{' '}
                    👋
                  </>
                ) : (
                  'Mon compte'
                )}
              </h1>
              <p className="text-sm text-gray-500">
                {isAuthenticated
                  ? getDisplayName(user)
                    ? `Connecté en tant que ${getDisplayName(user)}`
                    : user?.email
                    ? `Connecté en tant que ${user.email}`
                    : 'Gérez vos favoris et alertes email.'
                  : 'Connectez-vous pour gérer vos favoris et messages.'}
              </p>
            </div>
          )}

          {/* Contenu des onglets */}
          <div
            className={`${
              activeTab === 'chat' ? 'flex-1 min-h-0' : 'flex-1 min-h-0'
            }`}
          >
            {tabContent()}
          </div>
        </main>
      </div>

      {/* Toast */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-medium shadow-lg transition-all duration-300 pointer-events-none ${
          toast.show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        } ${toast.type === 'success' ? 'bg-green-900 text-white' : 'bg-red-900 text-white'}`}
        role="status"
        aria-live="polite"
      >
        {toast.type === 'success' ? '✅' : '❌'} {toast.msg}
      </div>

      {/* Barre de notification mobile */}
      {activeTab !== 'chat' && (
        <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-center shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
          <button
            onClick={() => {
              setActiveTab('alertes');
              setMobileMenuOpen(false);
            }}
            className="relative flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-gray-500 hover:text-[#1A6B4A] hover:bg-gray-50 border-none bg-transparent cursor-pointer transition-all duration-200 text-sm font-medium"
            aria-label="Notifications"
          >
            <Bell className="h-4.5 w-4.5" />
            <span>Notification</span>
            {totalUnread > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-tight shadow-sm">
                {totalUnread > 99 ? '99+' : totalUnread}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Modal annonce */}
      {selectedListing && (
        <AnnonceDetail
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onContact={(listing) => {
            setPendingChatListing(listing);
            setActiveTab('chat');
            setSelectedListing(null);
          }}
        />
      )}
    </div>
  );
};

export default Compte;
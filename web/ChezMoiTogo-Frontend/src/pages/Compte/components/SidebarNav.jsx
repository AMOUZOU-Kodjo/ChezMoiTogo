// src/pages/Compte/components/SidebarNav.jsx

import { Link } from 'react-router-dom';
import { Home, LogOut, User as UserIcon } from 'lucide-react';
import { TABS } from '../utils/constants';
import { RingProgress } from './RingProgress';

export const SidebarNav = ({
  activeTab,
  setActiveTab,
  counts,
  user,
  displayName,
  profileScore,
  profilePhoto,
  isAuthenticated,
  logout,
  onNavClick,
}) => {
  const navClick = (fn) => {
    fn();
    onNavClick?.();
  };

  // ✅ Fonction de déconnexion qui navigue vers l'accueil
  const handleLogout = async () => {
    await logout();
    // La navigation est gérée dans le hook useAuth
  };

  return (
    <>
      {isAuthenticated && (
        <div className="p-6 pb-4 text-center border-b border-gray-100">
          <div className="relative inline-flex mb-3">
            <RingProgress pct={profileScore} />
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1A6B4A] to-[#2E9E6B] flex items-center justify-center overflow-hidden">
              {profilePhoto ? (
                <img src={profilePhoto} alt="" className="w-full h-full object-cover" />
              ) : (
                <UserIcon size={20} className="text-white" />
              )}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full" />
          </div>
          <p className="font-semibold text-sm text-gray-900 truncate">{displayName}</p>
          {user?.email && <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>}
          <div className="flex justify-between text-[10px] text-gray-400 mt-3">
            <span>Profil complété</span>
            <span>{profileScore}%</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full mt-1">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] transition-all duration-700"
              style={{ width: `${profileScore}%` }}
            />
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto py-2">
        <p className="px-5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">Navigation</p>
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`w-full flex items-center gap-2.5 px-5 py-2.5 text-left text-sm font-medium bg-transparent border-none cursor-pointer transition-colors hover:bg-gray-50 hover:text-gray-900 ${
              activeTab === t.id
                ? 'bg-[#E6F2ED] text-[#1A6B4A] font-semibold'
                : 'text-gray-600'
            }`}
            onClick={() => navClick(() => setActiveTab(t.id))}
          >
            <t.icon
              className={`w-4 h-4 ${
                activeTab === t.id ? 'text-[#1A6B4A]' : 'text-gray-400'
              }`}
            />
            {t.label}
            {counts[t.id] > 0 && (
              <span className="ml-auto bg-[#1A6B4A] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-normal">
                {counts[t.id]}
              </span>
            )}
          </button>
        ))}
        <div className="h-px bg-gray-100 mx-4 my-2" />
        <Link
          to="/"
          className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-gray-600 no-underline transition-colors hover:bg-gray-50 hover:text-gray-900"
          onClick={() => onNavClick?.()}
        >
          <Home size={14} className="text-gray-400" /> Accueil
        </Link>
        {isAuthenticated && (
          <>
            <div className="h-px bg-gray-100 mx-4 my-2" />
            <button
              className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-gray-600 bg-transparent border-none w-full text-left cursor-pointer transition-colors hover:bg-gray-50 hover:text-gray-900"
              onClick={handleLogout}
            >
              <LogOut size={14} className="text-gray-400" /> Déconnexion
            </button>
          </>
        )}
        {!isAuthenticated && (
          <>
            <div className="h-px bg-gray-100 mx-4 my-2" />
            <Link
              to="/connexion"
              className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-[#1A6B4A] no-underline transition-colors hover:bg-gray-50"
              onClick={() => onNavClick?.()}
            >
              <UserIcon size={14} /> Se connecter
            </Link>
            <Link
              to="/inscription"
              className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-[#D4722A] no-underline transition-colors hover:bg-gray-50"
              onClick={() => onNavClick?.()}
            >
              <UserIcon size={14} /> Créer un compte
            </Link>
          </>
        )}
      </div>
    </>
  );
};
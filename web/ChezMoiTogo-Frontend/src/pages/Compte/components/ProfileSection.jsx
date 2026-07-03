// src/pages/Compte/components/ProfileSection.jsx

import { User, Settings, CheckCircle } from 'lucide-react';
import { getRoleLabel, getProfileScore } from '../utils/helpers';

export const ProfileSection = ({ user, profile, onEdit }) => {
  const displayName = [profile.prenom, profile.nom].filter(Boolean).join(' ') || user?.email || 'Utilisateur';
  const score = getProfileScore(user);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-7 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Mon profil</h2>
          <p className="text-sm text-gray-500">Vos informations personnelles.</p>
        </div>
        <button
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold border-none cursor-pointer hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
          onClick={onEdit}
        >
          <Settings size={15} /> Modifier
        </button>
      </div>

      <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1A6B4A] to-[#2E9E6B] flex items-center justify-center overflow-hidden shrink-0 shadow-md">
          {profile.photo
            ? <img src={profile.photo} alt="" className="w-full h-full object-cover" />
            : <User size={26} className="text-white" />}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{displayName}</p>
          <p className="text-sm text-gray-500">{user?.email || ''}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-green/10 text-brand-green">
              {getRoleLabel(user)}
            </span>
            <span className="text-xs text-gray-400">Profil <strong className="text-[#1A6B4A]">{score}%</strong></span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 max-w-lg">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Prénom</p>
          <p className="text-sm font-bold text-[#1A6B4A]">{profile.prenom || '—'}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Nom</p>
          <p className="text-sm font-bold text-[#1A6B4A]">{profile.nom || '—'}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Email</p>
          <p className="text-sm font-bold text-[#1A6B4A]">{user?.email || '—'}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Téléphone</p>
          <p className="text-sm font-bold text-[#1A6B4A]">{profile.phone || '—'}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Rôle</p>
          <p className="text-sm font-bold text-[#1A6B4A]">{getRoleLabel(user)}</p>
        </div>
      </div>
    </div>
  );
};
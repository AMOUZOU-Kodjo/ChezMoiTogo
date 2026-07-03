// src/pages/Compte/components/ProfileEdit.jsx

import { useState } from 'react';
import { ChevronLeft, Camera, CheckCircle, AlertCircle, Eye, EyeOff, User as UserIcon } from 'lucide-react';

export const ProfileEdit = ({ profile, onCancel }) => {
  const {
    profile: userProfile,
    setProfile,
    loading,
    error,
    setError,
    success,
    password,
    setPassword,
    passwordConfirm,
    setPasswordConfirm,
    showPassword,
    setShowPassword,
    showPasswordConfirm,
    setShowPasswordConfirm,
    handleSubmit,
    handlePhotoChange,
    roleLabel,
  } = profile;

  const [photoLoading, setPhotoLoading] = useState(false);

  const onPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLoading(true);
    const result = await handlePhotoChange(file);
    setPhotoLoading(false);
    if (result?.error) {
      setError(result.error);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-7 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Modifier mon profil</h2>
          <p className="text-sm text-gray-500">Mettez à jour vos informations personnelles.</p>
        </div>
        <button
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-700 border-none cursor-pointer hover:bg-gray-200 transition-all duration-200 hover:scale-105"
          onClick={onCancel}
        >
          <ChevronLeft size={15} /> Retour
        </button>
      </div>

      <form className="max-w-lg" onSubmit={handleSubmit}>
        {/* Photo */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1A6B4A] to-[#2E9E6B] flex items-center justify-center overflow-hidden shrink-0 shadow-md">
            {userProfile.photo ? (
              <img src={userProfile.photo} alt="" className="w-full h-full object-cover" />
            ) : (
              <UserIcon size={26} className="text-white" />
            )}
          </div>
          <div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-700 cursor-pointer transition-all duration-200 hover:bg-gray-200 hover:scale-105">
              <Camera size={15} />
              {userProfile.photo ? 'Changer la photo' : 'Ajouter une photo'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPhotoChange}
                disabled={photoLoading}
              />
            </label>
            {photoLoading && (
              <span className="block mt-1.5 text-xs text-gray-400">Téléchargement...</span>
            )}
            {userProfile.photo && (
              <button
                type="button"
                className="block mt-1.5 text-xs text-red-500 bg-transparent border-none cursor-pointer hover:underline transition-all duration-200"
                onClick={() => {
                  setProfile((prev) => ({ ...prev, photo: '' }));
                  window.dispatchEvent(new Event('profilePhotoChange'));
                }}
              >
                Supprimer la photo
              </button>
            )}
            <span className="inline-block mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-green/10 text-brand-green">
              {roleLabel}
            </span>
          </div>
        </div>

        {/* Prénom et Nom */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Prénom</label>
            <div className="relative">
              <input
                type="text"
                className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none ${
                  userProfile.prenom.length > 0
                    ? 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20'
                    : 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20'
                }`}
                value={userProfile.prenom}
                onChange={(e) => setProfile((prev) => ({ ...prev, prenom: e.target.value }))}
                placeholder="Votre prénom"
                required
              />
              {userProfile.prenom.length > 0 && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A6B4A]">
                  <CheckCircle size={15} />
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Nom</label>
            <div className="relative">
              <input
                type="text"
                className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none ${
                  userProfile.nom.length > 0
                    ? 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20'
                    : 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20'
                }`}
                value={userProfile.nom}
                onChange={(e) => setProfile((prev) => ({ ...prev, nom: e.target.value }))}
                placeholder="Votre nom"
                required
              />
              {userProfile.nom.length > 0 && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A6B4A]">
                  <CheckCircle size={15} />
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Téléphone */}
        <div className="flex flex-col gap-1 mb-4">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Téléphone</label>
          <input
            type="tel"
            className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white transition-all duration-200 outline-none focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20"
            value={userProfile.phone}
            onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="+228 XX XX XX XX"
          />
        </div>

        {/* Mot de passe */}
        <div className="flex flex-col gap-1 mb-4">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Mot de passe</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none pr-11 ${
                password.length === 0
                  ? 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20'
                  : password.length < 6
                  ? 'border-red-400 ring-2 ring-red-200'
                  : 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20'
              }`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 caractères"
              required
              minLength={6}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-transparent border-none text-gray-400 cursor-pointer hover:text-gray-600 transition-colors duration-200"
              onClick={() => setShowPassword((v) => !v)}
              tabIndex={-1}
              aria-label={showPassword ? 'Masquer' : 'Afficher'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Confirmation mot de passe */}
        <div className="flex flex-col gap-1 mb-4">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Confirmer le mot de passe</label>
          <div className="relative">
            <input
              type={showPasswordConfirm ? 'text' : 'password'}
              className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none ${
                !passwordConfirm
                  ? 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20'
                  : passwordConfirm !== password
                  ? 'border-red-400 ring-2 ring-red-200'
                  : 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20'
              }`}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              placeholder="Répétez le mot de passe"
              required
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-transparent border-none text-gray-400 cursor-pointer hover:text-gray-600 transition-colors duration-200"
              onClick={() => setShowPasswordConfirm((v) => !v)}
              tabIndex={-1}
              aria-label={showPasswordConfirm ? 'Masquer' : 'Afficher'}
            >
              {showPasswordConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-lg p-3 mb-4 animate-[fadeUp_0.3s_ease]">
            <AlertCircle size={15} className="shrink-0" /> {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg p-3 mb-4 animate-[fadeUp_0.3s_ease]">
            <CheckCircle size={15} className="shrink-0" /> Profil mis à jour avec succès !
          </div>
        )}

        <button
          type="submit"
          className="inline-flex px-6 py-2.5 rounded-lg text-sm font-semibold border-none cursor-pointer transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white hover:from-[#155d3f] hover:to-[#268a5c] hover:shadow-lg hover:scale-105 active:scale-95"
          disabled={
            loading ||
            !userProfile.nom ||
            !userProfile.prenom ||
            !password ||
            password !== passwordConfirm
          }
        >
          {loading ? 'Enregistrement…' : 'Enregistrer les modifications'}
        </button>
      </form>
    </div>
  );
};
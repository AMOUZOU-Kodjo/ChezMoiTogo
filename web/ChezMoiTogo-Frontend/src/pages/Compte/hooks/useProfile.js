// src/pages/Compte/hooks/useProfile.js

import { useState, useEffect } from 'react';
import { updateProfile, updateProfilePhoto } from '../../../api';
import { getDisplayName, getProfileScore, getRoleLabel } from '../utils/helpers';

export const useProfile = (user, updateUser) => {
  // État du profil
  const [profile, setProfile] = useState({
    nom: '',
    prenom: '',
    phone: '',
    photo: '',
  });
  
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  // Initialiser le profil
  useEffect(() => {
    if (user) {
      let prenom = user.prenom || '';
      let nom = user.nom || '';
      if (!prenom && !nom && user.name) {
        const excluded = ['propriétaire', 'proprietaire', 'offreur', 'agence', 'demandeur', 'particulier'];
        if (!excluded.includes(user.name.toLowerCase().trim())) {
          const parts = user.name.split(' ');
          prenom = parts[0] || '';
          nom = parts.slice(1).join(' ') || '';
        }
      }
      setProfile({
        nom,
        prenom,
        phone: user.phone_number || '',
        photo: user.photo_url || user.photo || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile.nom || !profile.prenom || !password) return;
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (password !== passwordConfirm) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    const result = await updateProfile({
      name: `${profile.prenom} ${profile.nom}`.trim(),
      nom: profile.nom,
      prenom: profile.prenom,
      email: user?.email || '',
      phone_number: profile.phone,
      role: user?.user_type || user?.type || user?.role || 'demandeur',
      password,
      password_confirmation: passwordConfirm,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    updateUser({
      name: `${profile.prenom} ${profile.nom}`.trim(),
      nom: profile.nom,
      prenom: profile.prenom,
      phone_number: profile.phone,
    });

    setSuccess(true);
    setPassword('');
    setPasswordConfirm('');
    setLoading(false);
    setTimeout(() => setSuccess(false), 4000);

    return result;
  };

  const handlePhotoChange = async (file) => {
    if (!file) return;
    
    setLoading(true);
    const result = await updateProfilePhoto(file, {
      name: `${profile.prenom} ${profile.nom}`.trim(),
      nom: profile.nom,
      prenom: profile.prenom,
      email: user?.email || '',
      phone_number: profile.phone,
      role: user?.user_type || user?.type || user?.role || 'demandeur',
    });
    setLoading(false);

    if (result.error) return { error: result.error };

    const url = result?.user?.photo_url || result?.photo_url || result?.photo || '';
    if (url) {
      setProfile(prev => ({ ...prev, photo: url }));
      window.dispatchEvent(new Event('profilePhotoChange'));
      return { success: true, url };
    }
    return { error: 'Aucune URL retournée' };
  };

  return {
    profile,
    setProfile,
    editing,
    setEditing,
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
    displayName: getDisplayName(user),
    roleLabel: getRoleLabel(user),
    profileScore: getProfileScore(user),
  };
};
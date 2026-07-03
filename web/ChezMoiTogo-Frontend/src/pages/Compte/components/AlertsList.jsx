// src/pages/Compte/components/AlertsList.jsx

import { Link } from 'react-router-dom';
import { Bell, Home } from 'lucide-react';
import { AlertCard } from './AlertCard';

export const AlertsList = ({ subscriptions, onRemove }) => {
  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-16 px-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-[#E6F2ED] flex items-center justify-center mx-auto mb-4 animate-[scaleIn_0.5s_ease]">
          <Bell size={30} className="text-[#1A6B4A]" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Aucune alerte configurée</h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
          Utilisez le formulaire dans le footer pour créer une alerte et ne rater aucune annonce.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold no-underline hover:shadow-lg hover:scale-105 transition-all duration-200"
        >
          <Home size={14} /> Retour à l'accueil
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {subscriptions.map((sub, idx) => (
        <AlertCard key={idx} sub={sub} delay={idx * 80} onDelete={() => onRemove(idx)} />
      ))}
    </div>
  );
};
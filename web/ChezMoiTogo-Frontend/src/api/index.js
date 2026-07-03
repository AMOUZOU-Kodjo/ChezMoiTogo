// //Mon nouveau fichier "api.js" qui regroupe tout

// /**
//  * Point d'entrée principal de l'API.
//  * Regroupe tous les modules découpés pour offrir une API unifiée aux composants React.
//  */

// // 1. Utilitaires et constantes globales
// export { 
//   API_BASE, 
//   PHOTO_BASE, 
//   getPhotoUrl, 
//   getListingPhoto, 
//   normalizeData,
//   // Note: getToken et apiFetch ne sont généralement pas exportés au global s'ils sont uniquement internes,
//   // mais tu peux les exporter si certains de tes composants les utilisent directement.
// } from './utils';

// // 2. Ressources (Villes, Types, Commodités...)
// export * from './resources';

// // 3. Annonces
// export * from './listings';

// // 4. Favoris
// export * from './favorites';

// // 5. Authentification et Profil
// export * from './auth';

// // 6. Messagerie
// export * from './messaging';

// // 7. Modération
// export * from './moderation';

// // 8. Divers (Notifications, Contacts)
// export * from './misc';


// // src/api/index.js - À MODIFIER

// // ... exports existants

// // Ajouter l'export du nouveau module
// export * from './agency';


// src/api/index.js
// ============================================
// POINT D'ENTRÉE PRINCIPAL DE L'API
// ============================================

// 1. Utilitaires et constantes globales
export { 
  API_BASE, 
  PHOTO_BASE, 
  getPhotoUrl, 
  getListingPhoto, 
  normalizeData,
  getToken,
  apiFetch,
} from './utils';

// 2. Ressources (Villes, Types, Commodités...)
export * from './resources';

// 3. Annonces
export * from './listings';

// 4. Favoris
export * from './favorites';

// 5. Authentification et Profil
export * from './auth';

// 6. Messagerie
export * from './messaging';

// 7. Modération
export * from './moderation';

// 8. Divers (Notifications, Contacts)
export * from './misc';

// 9. Agence (NOUVEAU)
export * from './agency';
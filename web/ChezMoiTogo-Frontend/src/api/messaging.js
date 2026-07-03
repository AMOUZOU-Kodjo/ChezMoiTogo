// //Messagerie (conversations, messages)

// /**
//  * Services liés à la messagerie (conversations et messages)
//  */
// import { API_BASE, normalizeData, getToken, apiFetch } from './utils';

// /**
//  * Envoie un message dans une conversation
//  * @param {number} conversationId - ID de la conversation
//  * @param {string} content - Contenu du message (pour 'texte')
//  * @param {File|null} file - Fichier joint (pour 'photo'/'audio')
//  * @param {string} type - 'texte', 'photo' ou 'audio'
//  * @param {number|null} replyToId - ID du message auquel répondre
//  * @returns {Promise<Object>} Message créé
//  */


// export const getConversations = async () => {
//   const token = getToken();
//   if (!token) return [];
//   const result = await apiFetch(`${API_BASE}/conversations`, {
//     headers: { Authorization: `Bearer ${token}` }
//   });
//   if (result.error) return [];
//   return normalizeData(result);
// };

// export const getConversation = async (id) => {
//   const token = getToken();
//   if (!token) throw new Error('non_connecte');
  
//   const res = await fetch(`${API_BASE}/conversations/${id}`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   if (!res.ok) throw new Error('Erreur');
//   const json = await res.json();
//   return json.data || json;
// };

// export const startConversation = async (listingId) => {
//   const token = getToken();
//   if (!token) throw new Error('non_connecte');
  
//   const res = await fetch(`${API_BASE}/listings/${listingId}/contact`, {
//     method: 'POST',
//     headers: { Authorization: `Bearer ${token}` },
//   });
  
//   if (!res.ok) {
//     const text = await res.text();
//     let msg = res.status === 500 
//       ? 'Le service de messagerie est momentanément indisponible. Réessayez plus tard.' 
//       : 'Erreur';
//     try { 
//       const body = JSON.parse(text); 
//       msg = body.message || body.error || msg;
//     } catch {}
//     throw new Error(msg);
//   }
  
//   const json = await res.json();
//   return json.data || json;
// };

// export const getMessages = async (conversationId) => {
//   const token = getToken();
//   if (!token) return [];
//   const result = await apiFetch(`${API_BASE}/conversations/${conversationId}/messages`, {
//     headers: { Authorization: `Bearer ${token}` }
//   });
//   if (result.error) return [];
//   return normalizeData(result);
// };


// export const sendMessage = async (conversationId, content, file = null, type = 'texte', replyToId = null) => {
//   const token = getToken();
//   if (!token) throw new Error('non_connecte');

//   const formData = new FormData();
//   formData.append('type', type);

//   // Construction dynamique du payload selon le type de message
//   if (type === 'texte') {
//     formData.append('contenu', content || '');
//   } else {
//     if (content && typeof content === 'string' && content.trim().length > 0) {
//       formData.append('contenu', content);
//     }
//     if (file) {
//       formData.append('fichier', file);
//     }
//   }

//   if (replyToId) {
//     formData.append('replied_message_id', replyToId);
//   }

//   try {
//     const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages`, {
//       method: 'POST',
//       headers: {
//         'Authorization': `Bearer ${token}`
//         // Important: NE PAS mettre 'Content-Type' ! Le navigateur génère le boundary pour le FormData
//       },
//       body: formData,
//     });

//     if (!res.ok) {
//       const errorData = await res.json().catch(() => ({}));
//       throw new Error(errorData.message || `Erreur ${res.status}`);
//     }

//     const json = await res.json();
//     return json.data || json;
//   } catch (error) {
//     console.error('Erreur sendMessage:', error);
//     throw error;
//   }
// };

// export const deleteMessage = async (conversationId, messageId) => {
//   const token = getToken();
//   if (!token) throw new Error('non_connecte');
  
//   const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages/${messageId}`, {
//     method: 'DELETE',
//     headers: { Authorization: `Bearer ${token}` },
//   });
//   if (!res.ok) throw new Error('Erreur');
//   return true;
// };

// export const deleteConversation = async (id) => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
//   return apiFetch(`${API_BASE}/conversations/${id}`, {
//     method: 'DELETE',
//     headers: { Authorization: `Bearer ${token}` }
//   });
// };

// export const markConversationRead = async (conversationId) => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
//   return apiFetch(`${API_BASE}/conversations/${conversationId}/read`, {
//     method: 'PUT',
//     headers: { Authorization: `Bearer ${token}` }
//   });
// };


// src/api/messaging.js

/**
 * Services liés à la messagerie (conversations et messages)
 */
import { API_BASE, normalizeData, getToken, apiFetch } from './utils';

export const getConversations = async () => {
  const token = getToken();
  if (!token) return [];
  const result = await apiFetch(`${API_BASE}/conversations`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (result.error) return [];
  return normalizeData(result);
};

export const getConversation = async (id) => {
  const token = getToken();
  if (!token) throw new Error('non_connecte');
  
  const res = await fetch(`${API_BASE}/conversations/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Erreur');
  const json = await res.json();
  return json.data || json;
};

export const startConversation = async (listingId) => {
  const token = getToken();
  if (!token) throw new Error('non_connecte');
  
  const res = await fetch(`${API_BASE}/listings/${listingId}/contact`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (!res.ok) {
    const text = await res.text();
    let msg = res.status === 500 
      ? 'Le service de messagerie est momentanément indisponible. Réessayez plus tard.' 
      : 'Erreur';
    try { 
      const body = JSON.parse(text); 
      msg = body.message || body.error || msg;
    } catch {}
    throw new Error(msg);
  }
  
  const json = await res.json();
  return json.data || json;
};

export const getMessages = async (conversationId) => {
  const token = getToken();
  if (!token) return [];
  const result = await apiFetch(`${API_BASE}/conversations/${conversationId}/messages`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (result.error) return [];
  return normalizeData(result);
};

/**
 * Envoie un message dans une conversation
 * @param {number} conversationId - ID de la conversation
 * @param {string} content - Contenu du message
 * @param {File|null} [file=null] - Fichier joint (pour 'photo'/'audio')
 * @param {string} [type='texte'] - Type de message: 'texte', 'photo' ou 'audio'
 * @param {number|null} [replyToId=null] - ID du message auquel répondre
 * @returns {Promise<Object>} Message créé
 * @throws {Error} Si l'utilisateur n'est pas connecté ou si l'API échoue
 * 
 * @example
 * // Envoyer un texte
 * await sendMessage(123, 'Bonjour !');
 * 
 * // Envoyer une photo avec réponse
 * await sendMessage(123, 'Voici la photo', photoFile, 'photo', 456);
 */
export const sendMessage = async (
  conversationId, 
  content, 
  file = null, 
  type = 'texte', 
  replyToId = null
) => {
  // Validation des paramètres
  if (!conversationId) throw new Error('conversationId requis');
  if (type === 'texte' && !content) throw new Error('Le contenu est requis pour un message texte');
  if ((type === 'photo' || type === 'audio') && !file) {
    throw new Error(`Un fichier est requis pour le type "${type}"`);
  }

  const token = getToken();
  if (!token) throw new Error('non_connecte');

  const formData = new FormData();
  formData.append('type', type);

  // Construction dynamique du payload selon le type de message
  if (type === 'texte') {
    formData.append('contenu', content || '');
  } else {
    if (content && typeof content === 'string' && content.trim().length > 0) {
      formData.append('contenu', content);
    }
    if (file) {
      formData.append('fichier', file);
    }
  }

  if (replyToId) {
    formData.append('replied_message_id', replyToId);
  }

  try {
    const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Important: NE PAS mettre 'Content-Type' ! Le navigateur génère le boundary pour le FormData
      },
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || `Erreur ${res.status}`);
    }

    const json = await res.json();
    return json.data || json;
  } catch (error) {
    console.error('Erreur sendMessage:', error);
    throw error;
  }
};

export const deleteMessage = async (conversationId, messageId) => {
  const token = getToken();
  if (!token) throw new Error('non_connecte');
  
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages/${messageId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Erreur');
  return true;
};

export const deleteConversation = async (id) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  return apiFetch(`${API_BASE}/conversations/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const markConversationRead = async (conversationId) => {
  // ⚠️ ATTENTION : Conflit de routes dans le backend
  // - ConversationController@markAsRead (colonne read_at)
  // - MessageController@markAsRead (colonne lu_at)
  // Vérifiez avec le backend quelle route est prioritaire
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  return apiFetch(`${API_BASE}/conversations/${conversationId}/read`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  });
};
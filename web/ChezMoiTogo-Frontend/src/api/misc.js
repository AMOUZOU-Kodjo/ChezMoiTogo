//Notifications push, alertes, contact


/**
 * Services divers (Notifications push, formulaires de contact, alertes)
 */
import { API_BASE, getToken, apiFetch } from './utils';

export const registerPushToken = async (pushToken, platform = 'web') => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const params = new URLSearchParams({ token: pushToken, platform });
  return apiFetch(`${API_BASE}/push-tokens`, {
    method: 'POST',
    headers: { 
      Authorization: `Bearer ${token}`, 
      'Content-Type': 'application/x-www-form-urlencoded' 
    },
    body: params,
  });
};

export const unregisterPushToken = async (pushToken) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const params = new URLSearchParams({ token: pushToken });
  return apiFetch(`${API_BASE}/push-tokens`, {
    method: 'DELETE',
    headers: { 
      Authorization: `Bearer ${token}`, 
      'Content-Type': 'application/x-www-form-urlencoded' 
    },
    body: params,
  });
};

export const subscribeToAlerts = async (data) => {
  const params = new URLSearchParams(data);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${API_BASE}/subscriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    // Fallback: sauvegarde locale si l'API échoue
    const storage = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    storage.push({ ...data, created_at: new Date().toISOString() });
    localStorage.setItem('subscriptions', JSON.stringify(storage));
    return { success: true, fallback: true };
  }
};

export const sendContactMessage = async (data) => {
  const params = new URLSearchParams(data);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    // Fallback: sauvegarde locale si l'API échoue
    const storage = JSON.parse(localStorage.getItem('contact_messages') || '[]');
    storage.push({ ...data, created_at: new Date().toISOString() });
    localStorage.setItem('contact_messages', JSON.stringify(storage));
    return { success: true, fallback: true };
  }
};
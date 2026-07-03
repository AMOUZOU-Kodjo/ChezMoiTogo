// src/pages/Compte/hooks/useToast.js

import { useState, useRef, useCallback } from 'react';

export const useToast = () => {
  const [toast, setToast] = useState({ msg: '', type: '', show: false });
  const timer = useRef(null);

  const showToast = useCallback((msg, type = 'success') => {
    clearTimeout(timer.current);
    setToast({ msg, type, show: true });
    timer.current = setTimeout(() => setToast(t => ({ ...t, show: false })), 3200);
  }, []);

  return { toast, showToast };
};
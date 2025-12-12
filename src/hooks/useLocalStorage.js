import { useEffect, useState } from 'react';

// hook to sync state with localStorage (auto-saves on change)
export function useLocalStorage(key, initialValue) {
  const [stored, setStored] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  // persist to localStorage whenever stored value changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(stored));
    } catch {
      /* ignore quota errors */
    }
  }, [key, stored]);

  return [stored, setStored];
}


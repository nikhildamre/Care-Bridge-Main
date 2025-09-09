import { useState, useEffect, useCallback } from 'react';

export function useTheme() {
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = useCallback(() => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem('carebridge-theme', newTheme ? 'dark' : 'light');
  }, [darkMode]);

  const initializeTheme = useCallback(() => {
    const savedTheme = localStorage.getItem('carebridge-theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  // Apply dark mode changes
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return {
    darkMode,
    toggleTheme,
    initializeTheme
  };
}
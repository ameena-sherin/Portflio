import React, { createContext, useContext, useEffect, useState } from 'react';

export type PortfolioTheme = 'galaxy' | 'christmas' | 'cyberpunk';

export const DEFAULT_THEME: PortfolioTheme = 'galaxy';
const STORAGE_KEY = 'ameena-portfolio-theme';

interface ThemeContextValue {
  theme: PortfolioTheme;
  setTheme: (theme: PortfolioTheme) => void;
  resetTheme: () => void;
  isDefaultTheme: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isValidTheme(value: string | null): value is PortfolioTheme {
  return value === 'galaxy' || value === 'christmas' || value === 'cyberpunk';
}

function getInitialTheme(): PortfolioTheme {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidTheme(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_THEME;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<PortfolioTheme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const setTheme = (nextTheme: PortfolioTheme) => {
    setThemeState(nextTheme);
  };

  const resetTheme = () => {
    setThemeState(DEFAULT_THEME);
    try {
      window.localStorage.setItem(STORAGE_KEY, DEFAULT_THEME);
    } catch {
      // Ignore storage write errors
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        resetTheme,
        isDefaultTheme: theme === DEFAULT_THEME,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

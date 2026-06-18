import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  resolvedTheme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      resolvedTheme: 'light',
      setTheme: (t) => {
        const resolved = t;
        if (t === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        set({ theme: t, resolvedTheme: resolved });
      },
      toggleTheme: () => {
        const { theme, setTheme } = get();
        setTheme(theme === 'dark' ? 'light' : 'dark');
      },
    }),
    { name: 'elderly-care-theme' },
  ),
);

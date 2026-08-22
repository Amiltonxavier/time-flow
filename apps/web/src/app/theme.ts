import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UiState {
  theme: 'light' | 'dark'
  setTheme: (theme: 'light' | 'dark') => void
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme })
    }),
    {
      name: 'tf-ui-prefs',
      partialize: (state) => ({ theme: state.theme })
    }
  )
)

export function applyTheme(theme: 'light' | 'dark'): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme
}

export function toggleTheme(): void {
  const next = useUi.getState().theme === 'dark' ? 'light' : 'dark'
  useUi.getState().setTheme(next)
  applyTheme(next)
}
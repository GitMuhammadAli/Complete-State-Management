import { create } from 'zustand'

const useThemeStore = create((set) => ({
  // State
  theme: 'light',

  // Actions
  toggleTheme: () => set((state) => ({ 
    theme: state.theme === 'light' ? 'dark' : 'light' 
  })),
  
  setTheme: (theme) => set({ theme })
}))

export default useThemeStore

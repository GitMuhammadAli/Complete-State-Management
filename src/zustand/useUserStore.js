import { create } from 'zustand'

const useUserStore = create((set) => ({
  // State
  name: 'Usama',
  email: 'usama@example.com',

  // Actions
  setName: (name) => set({ name }),
  
  setEmail: (email) => set({ email }),
  
  updateUser: (userData) => set({ 
    name: userData.name, 
    email: userData.email 
  })
}))

export default useUserStore

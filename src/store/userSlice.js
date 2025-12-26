import { createSlice } from '@reduxjs/toolkit'

const userSlice = createSlice({
  name: 'user',
  initialState: {
    name: 'Usama',
    email: 'usama@example.com'
  },
  reducers: {
    setName: (state, action) => {
      state.name = action.payload
    },
    setEmail: (state, action) => {
      state.email = action.payload
    },
    updateUser: (state, action) => {
      state.name = action.payload.name
      state.email = action.payload.email
    }
  }
})

export const { setName, setEmail, updateUser } = userSlice.actions
export default userSlice.reducer

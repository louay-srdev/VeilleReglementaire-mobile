import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { UserInfo } from '../types/api.types';

export interface AuthState {
  token: string | null;
  user: UserInfo | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  token: null,
  user: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; user: UserInfo }>,
    ) => {
      console.log('🔐 User Logged In:', {
        email: action.payload.user.email,
        role: action.payload.user.role,
        domain: action.payload.user.domain,
      });
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
    },
    updateUser: (state, action: PayloadAction<Partial<UserInfo>>) => {
      if (state.user) {
        console.log('👤 User Updated:', {
          userId: state.user.id,
          updates: action.payload,
        });
        state.user = { ...state.user, ...action.payload };
      }
    },
    logout: (state) => {
      console.log('🔓 User Logged Out');
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;

export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  state.auth.isAuthenticated;
export const selectClientId = (state: { auth: AuthState }) =>
  state.auth.user?.clientId ?? null;
export const selectDomain = (state: { auth: AuthState }) =>
  state.auth.user?.domain ?? null;

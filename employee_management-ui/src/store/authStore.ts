import { create } from 'zustand';

interface AuthState {
  token: string | null;
  fullName: string | null;
  isAuthenticated: boolean;
  setAuth: (token: string, fullName: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  fullName: localStorage.getItem('fullName'),
  isAuthenticated: !!localStorage.getItem('token'),
  setAuth: (token, fullName) => {
    localStorage.setItem('token', token);
    if (fullName) {
      localStorage.setItem('fullName', fullName);
    }
    set({ token, fullName, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('fullName');
    set({ token: null, fullName: null, isAuthenticated: false });
  },
}));

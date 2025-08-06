import { store } from '../app/store';

export const getAuthHeaders = (): Record<string, string> => {
  const state = store.getState();
  const token = state.auth.token;
  
  if (token) {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }
  
  return {
    'Content-Type': 'application/json',
  };
};

export const getAuthToken = (): string | null => {
  const state = store.getState();
  return state.auth.token;
};

export const isAuthenticated = (): boolean => {
  const state = store.getState();
  return state.auth.isAuthenticated;
}; 
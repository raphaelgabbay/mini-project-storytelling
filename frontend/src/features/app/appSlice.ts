/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AppState } from '../../../../types';

const initialState: AppState = {
  theme: 'light',
};

const setDocumentTheme = (theme: 'light' | 'dark'): void => {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const docElement = document.documentElement; // eslint-disable-line @typescript-eslint/no-unsafe-assignment
    if (docElement) {
      docElement.setAttribute('data-theme', theme);
    }
  }
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      const newTheme: 'light' | 'dark' = state.theme === 'light' ? 'dark' : 'light';
      state.theme = newTheme;
      setDocumentTheme(newTheme);
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
      setDocumentTheme(action.payload);
    },
  },
});

export const { toggleTheme, setTheme } = appSlice.actions;

export default appSlice.reducer; 
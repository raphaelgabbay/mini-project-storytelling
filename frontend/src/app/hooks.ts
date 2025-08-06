// This file serves as a central hub for re-exporting pre-typed Redux hooks.
// These imports are restricted elsewhere to ensure consistent
// usage of typed hooks throughout the application.
// We disable the ESLint rule here because this is the designated place
// for importing and re-exporting the typed versions of hooks.
/* eslint-disable no-restricted-imports */
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux"
import { createSelector } from "@reduxjs/toolkit"
import type { RootState, AppDispatch } from "./store"

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

// Memoized selectors to prevent unnecessary re-renders
const selectAuth = (state: RootState) => state.auth
const selectStories = (state: RootState) => state.stories
const selectApp = (state: RootState) => state.app

// Auth selectors
export const useAuth = () => useAppSelector(
  createSelector(
    [selectAuth],
    (auth) => auth || { user: null, isAuthenticated: false, token: null, refreshToken: null, isLoading: false, error: null }
  )
)

export const useUser = () => useAppSelector(
  createSelector(
    [selectAuth],
    (auth) => auth && auth.user ? auth.user : null
  )
)

export const useIsAuthenticated = () => useAppSelector(
  createSelector(
    [selectAuth],
    (auth) => auth && auth.isAuthenticated ? auth.isAuthenticated : false
  )
)

// Stories selectors
export const useStories = () => useAppSelector(
  createSelector(
    [selectStories],
    (stories) => stories || { stories: [], currentStory: null, isLoading: false, error: null, filters: { showMyStories: false, searchTerm: '' } }
  )
)

export const useCurrentStory = () => useAppSelector(
  createSelector(
    [selectStories],
    (stories) => stories && stories.currentStory ? stories.currentStory : null
  )
)

export const useStoriesList = () => useAppSelector(
  createSelector(
    [selectStories],
    (stories) => stories && stories.stories ? stories.stories : []
  )
)

// App selectors
export const useApp = () => useAppSelector(
  createSelector(
    [selectApp],
    (app) => app || { theme: 'light' }
  )
)

export const useTheme = () => useAppSelector(
  createSelector(
    [selectApp],
    (app) => app && app.theme ? app.theme : 'light'
  )
)

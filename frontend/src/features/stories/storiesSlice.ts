import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { StoriesState, Story } from '../../../../types';

const initialState: StoriesState = {
  stories: [],
  currentStory: null,
  isLoading: false,
  error: null,
  filters: {
    showMyStories: false,
    searchTerm: '',
  },
};

const storiesSlice = createSlice({
  name: 'stories',
  initialState,
  reducers: {
    fetchStoriesStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchStoriesSuccess: (state, action: PayloadAction<Story[]>) => {
      state.isLoading = false;
      state.stories = action.payload;
      state.error = null;
    },
    fetchStoriesFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setCurrentStory: (state, action: PayloadAction<Story | null>) => {
      state.currentStory = action.payload;
    },
    addStory: (state, action: PayloadAction<Story>) => {
      state.stories.unshift(action.payload);
    },
    updateStory: (state, action: PayloadAction<Story>) => {
      const index = state.stories.findIndex(story => story.id === action.payload.id);
      if (index !== -1) {
        state.stories[index] = action.payload;
      }
      if (state.currentStory && state.currentStory.id === action.payload.id) {
        state.currentStory = action.payload;
      }
    },
    deleteStory: (state, action: PayloadAction<number>) => {
      state.stories = state.stories.filter(story => story.id !== action.payload);
      if (state.currentStory && state.currentStory.id === action.payload) {
        state.currentStory = null;
      }
    },
    likeStory: (state, action: PayloadAction<number>) => {
      const story = state.stories.find(s => s.id === action.payload);
      if (story) {
        story.is_liked = true;
        story.likes_count = (story.likes_count || 0) + 1;
      }
      if (state.currentStory && state.currentStory.id === action.payload) {
        state.currentStory.is_liked = true;
        state.currentStory.likes_count = (state.currentStory.likes_count || 0) + 1;
      }
    },
    unlikeStory: (state, action: PayloadAction<number>) => {
      const story = state.stories.find(s => s.id === action.payload);
      if (story) {
        story.is_liked = false;
        story.likes_count = Math.max(0, (story.likes_count || 0) - 1);
      }
      if (state.currentStory && state.currentStory.id === action.payload) {
        state.currentStory.is_liked = false;
        state.currentStory.likes_count = Math.max(0, (state.currentStory.likes_count || 0) - 1);
      }
    },
    setFilter: (state, action: PayloadAction<{ showMyStories?: boolean; searchTerm?: string }>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        showMyStories: false,
        searchTerm: '',
      };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchStoriesStart,
  fetchStoriesSuccess,
  fetchStoriesFailure,
  setCurrentStory,
  addStory,
  updateStory,
  deleteStory,
  likeStory,
  unlikeStory,
  setFilter,
  clearFilters,
  clearError,
} = storiesSlice.actions;

export default storiesSlice.reducer; 
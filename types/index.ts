// User model
export interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
  role: string;
  created_at?: Date | string;
  updated_at?: Date | string;
  stories?: Story[];
}

// Story model
export interface Story {
  id: number;
  title: string;
  content: string;
  author: User;
  contributors?: User[];
  likes_count?: number;
  comments_count?: number;
  created_at?: string;
  updated_at?: string;
  is_liked?: boolean;
}

// Comment model
export interface Comment {
  id: number;
  content: string;
  author: User;
  story_id: number;
  created_at?: string;
  updated_at?: string;
}

// Database-specific interfaces for backend models
export interface StoryWithStats {
  id: number;
  title: string;
  content: string;
  author_id: number;
  created_at: Date | string;
  updated_at: Date | string;
  author_username: string;
  likes: number;
  comments: number;
}

export interface CommentWithAuthor {
  id: number;
  content: string;
  author_id: number;
  story_id: number;
  created_at: Date | string;
  updated_at: Date | string;
  author_username: string;
}

export interface CommentWithStory extends CommentWithAuthor {
  story_title: string;
}

// Authentication state (for frontend Redux)
export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Stories state (for frontend Redux)
export interface StoriesState {
  stories: Story[];
  currentStory: Story | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    showMyStories: boolean;
    searchTerm: string;
  };
}

// App state (for frontend Redux)
export interface AppState {
  theme: 'light' | 'dark';
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface StoriesResponse {
  stories: Story[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface StoryResponse {
  story: Story;
}

export interface CommentsResponse {
  comments: Comment[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface CommentResponse {
  comment: Comment;
}

// Request types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface CreateStoryRequest {
  title: string;
  content: string;
}

export interface UpdateStoryRequest {
  title?: string;
  content?: string;
}

export interface CreateCommentRequest {
  content: string;
}

export interface UpdateCommentRequest {
  content: string;
} 
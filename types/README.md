# Shared Types

This folder contains TypeScript type definitions that are shared between the frontend and backend of the storytelling platform.

## Structure

- `index.ts` - Main types file containing all shared interfaces
- `package.json` - Package configuration for the types
- `tsconfig.json` - TypeScript configuration

## Usage

### Frontend
Import types in your frontend components:
```typescript
import type { User, Story, Comment } from '../../../types';
```

### Backend
Import types in your backend controllers and models:
```typescript
import type { User, Story, Comment, DbUser, DbStory } from '../../types';
```

## Available Types

### Core Models
- `User` - User model with id, username, email, etc.
- `Story` - Story model with title, content, author, etc.
- `Comment` - Comment model with content, author, story_id, etc.

### Frontend State Types
- `AuthState` - Redux state for authentication
- `StoriesState` - Redux state for stories management
- `AppState` - Redux state for app-wide settings

### API Types
- `ApiResponse<T>` - Generic API response wrapper
- `AuthResponse` - Authentication response
- `StoriesResponse` - Stories list response
- `StoryResponse` - Single story response
- `CommentsResponse` - Comments list response
- `CommentResponse` - Single comment response

### Request Types
- `LoginRequest` - Login request payload
- `RegisterRequest` - Registration request payload
- `CreateStoryRequest` - Create story request payload
- `UpdateStoryRequest` - Update story request payload
- `CreateCommentRequest` - Create comment request payload
- `UpdateCommentRequest` - Update comment request payload

### Database Types
- `DbUser` - Database user model
- `DbStory` - Database story model
- `DbComment` - Database comment model
- `DbStoryLike` - Database story like model

## Building

To build the types for distribution:
```bash
pnpm build
```

This will generate compiled JavaScript and type declaration files in the `dist/` folder. 
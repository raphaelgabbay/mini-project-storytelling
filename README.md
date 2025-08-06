# Storytelling Platform

A full-stack storytelling platform built with React, Express, and TypeScript, featuring shared types between frontend and backend.

## 🏗️ Project Structure

```
mini-project-storytelling/
├── frontend/          # React + Vite + TypeScript frontend
├── backend/           # Express + TypeScript backend
├── types/             # Shared TypeScript types
├── package.json       # Root workspace configuration
└── pnpm-workspace.yaml # pnpm workspace configuration
```

## 🚀 Features

### Frontend
- **React 19** with TypeScript
- **Redux Toolkit** for state management
- **DaisyUI** + Tailwind CSS for styling
- **React Router** for navigation
- **Responsive design** with dark/light theme
- **Authentication** with JWT tokens

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** database
- **JWT authentication** with refresh tokens
- **RESTful API** design
- **Input validation** and error handling
- **Rate limiting** and security headers

### Shared Types
- **TypeScript interfaces** shared between frontend and backend
- **API request/response types**
- **Database model types**
- **Redux state types**

## 📦 Installation

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Set up environment variables:**
   ```bash
   # Copy backend environment template
   cp backend/env.example backend/.env
   # Edit backend/.env with your database credentials
   ```

3. **Set up the database:**
   ```bash
   # Create PostgreSQL database
   createdb storytelling_db
   
   # Run the schema (when backend is ready)
   psql storytelling_db < backend/src/db/schema.sql
   ```

## 🛠️ Development

### Start all services:
```bash
pnpm dev
```

### Start individual services:
```bash
# Frontend only
pnpm --filter frontend dev

# Backend only
pnpm --filter backend dev

# Types build
pnpm --filter types build
```

### Build for production:
```bash
pnpm build
```

## 📁 Shared Types

The `types/` folder contains TypeScript interfaces shared between frontend and backend:

### Usage in Frontend:
```typescript
import type { User, Story, Comment } from '../../../types';
```

### Usage in Backend:
```typescript
import type { User, Story, Comment, DbUser, DbStory } from '../../types';
```

### Available Types:
- **Core Models**: `User`, `Story`, `Comment`
- **Frontend State**: `AuthState`, `StoriesState`, `AppState`
- **API Types**: `ApiResponse`, `AuthResponse`, `StoriesResponse`
- **Request Types**: `LoginRequest`, `RegisterRequest`, `CreateStoryRequest`
- **Database Types**: `DbUser`, `DbStory`, `DbComment`, `DbStoryLike`

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Stories
- `GET /api/stories` - Get all stories
- `GET /api/stories/:id` - Get story by ID
- `POST /api/stories` - Create new story
- `PUT /api/stories/:id` - Update story
- `DELETE /api/stories/:id` - Delete story
- `POST /api/stories/:id/like` - Like story
- `DELETE /api/stories/:id/like` - Unlike story

### Comments
- `GET /api/stories/:id/comments` - Get story comments
- `POST /api/stories/:id/comments` - Add comment

### Users
- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/:id/stories` - Get user's stories

## 🎨 Frontend Pages

- **Homepage** (`/`) - Browse and search stories
- **Login** (`/login`) - User authentication
- **Signup** (`/signup`) - User registration
- **Story Viewer** (`/story/:id`) - Read stories and comments

## 🔐 Authentication

The platform uses JWT tokens for authentication:
- **Access Token**: Short-lived (15 minutes)
- **Refresh Token**: Long-lived (7 days)
- **Automatic refresh**: Handled by the frontend
- **Secure storage**: Tokens stored in localStorage

## 🎯 Key Features

### Frontend
- ✅ Responsive design (mobile & desktop)
- ✅ Dark/light theme switching
- ✅ Real-time search and filtering
- ✅ Story likes and comments
- ✅ User authentication flow
- ✅ Redux DevTools integration

### Backend
- ✅ RESTful API design
- ✅ JWT authentication
- ✅ Database connection pooling
- ✅ Input validation
- ✅ Error handling middleware
- ✅ Rate limiting
- ✅ Security headers

### Shared Types
- ✅ Type-safe API communication
- ✅ Consistent data models
- ✅ Single source of truth
- ✅ Easy maintenance

## 🚀 Deployment

### Frontend
```bash
cd frontend
pnpm build
# Deploy dist/ folder to your hosting service
```

### Backend
```bash
cd backend
pnpm build
# Deploy dist/ folder to your server
```

## 📝 Environment Variables

### Backend (.env)
```env
PORT=3001
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=storytelling_db
DB_USER=postgres
DB_PASSWORD=password
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
FRONTEND_URL=http://localhost:3000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Update types if needed
5. Test frontend and backend
6. Submit a pull request

## 📄 License

ISC License 
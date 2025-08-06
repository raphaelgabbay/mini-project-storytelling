# Storytelling Backend API

A RESTful API for a storytelling platform built with Express.js, PostgreSQL, and JWT authentication.

## Features

- **User Authentication**: JWT-based authentication with refresh tokens
- **User Management**: CRUD operations for users with role-based authorization
- **Story Management**: Create, read, update, delete stories with likes and comments
- **Comment System**: Add comments to stories
- **Like System**: Like/unlike stories
- **Database**: PostgreSQL with connection pooling
- **Security**: Rate limiting, CORS, input validation
- **Error Handling**: Comprehensive error handling middleware

## Project Structure

```
backend/
├── src/
│   ├── routes/           # API route definitions
│   ├── controllers/      # Request handlers
│   ├── models/          # Database operations
│   ├── db/             # Database connection
│   ├── middleware/      # Custom middleware
│   ├── helpers/         # Utility functions
│   └── app.js          # Main application file
├── package.json
├── env.example         # Environment variables template
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- pnpm (or npm)

### Installation

1. **Clone the repository and navigate to backend**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   Edit `.env` with your database and JWT configuration.

4. **Set up the database**
   ```bash
   # Create database
   createdb storytelling_db
   
   # Run schema (using psql)
   psql -d storytelling_db -f src/db/schema.sql
   ```

5. **Start the server**
   ```bash
   pnpm start
   ```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/refresh` - Refresh access token

### Users

- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/:id/stories` - Get user's stories

### Stories

- `GET /api/stories` - Get all stories
- `GET /api/stories/:id` - Get story by ID
- `POST /api/stories` - Create new story
- `PUT /api/stories/:id` - Update story
- `DELETE /api/stories/:id` - Delete story
- `POST /api/stories/:id/like` - Like a story
- `DELETE /api/stories/:id/like` - Unlike a story
- `GET /api/stories/:id/comments` - Get story comments
- `POST /api/stories/:id/comments` - Add comment to story

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment | development |
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_NAME` | Database name | storytelling_db |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | password |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_REFRESH_SECRET` | JWT refresh secret | - |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 |

## Database Schema

### Users Table
- `id` (SERIAL PRIMARY KEY)
- `username` (VARCHAR(30) UNIQUE)
- `email` (VARCHAR(255) UNIQUE)
- `password` (VARCHAR(255))
- `role` (VARCHAR(20) DEFAULT 'user')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Stories Table
- `id` (SERIAL PRIMARY KEY)
- `title` (VARCHAR(200))
- `content` (TEXT)
- `author_id` (INTEGER REFERENCES users(id))
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Comments Table
- `id` (SERIAL PRIMARY KEY)
- `content` (TEXT)
- `story_id` (INTEGER REFERENCES stories(id))
- `author_id` (INTEGER REFERENCES users(id))
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Story Likes Table
- `id` (SERIAL PRIMARY KEY)
- `story_id` (INTEGER REFERENCES stories(id))
- `user_id` (INTEGER REFERENCES users(id))
- `created_at` (TIMESTAMP)
- UNIQUE(story_id, user_id)

## Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Register/Login**: Returns access token and refresh token
2. **Protected Routes**: Include `Authorization: Bearer <token>` header
3. **Token Refresh**: Use refresh token to get new access token

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message",
  "status": 400,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/stories",
  "method": "POST"
}
```

## Development

### Scripts

- `pnpm start` - Start the server
- `pnpm dev` - Start with nodemon (if available)
- `pnpm test` - Run tests

### Adding New Features

1. **Routes**: Add to `src/routes/`
2. **Controllers**: Add to `src/controllers/`
3. **Models**: Add to `src/models/`
4. **Middleware**: Add to `src/middleware/`

## Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Input validation and sanitization
- SQL injection prevention with parameterized queries
- Security headers

## Production Considerations

1. **Environment Variables**: Use strong, unique secrets
2. **Database**: Use connection pooling and proper indexing
3. **Logging**: Implement proper logging
4. **Monitoring**: Add health checks and monitoring
5. **HTTPS**: Use HTTPS in production
6. **Rate Limiting**: Adjust based on your needs 
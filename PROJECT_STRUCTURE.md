# BlogSpace Project Structure

## 📁 Complete Project Organization

```
blogspace/
├── 📁 frontend/                    # React Frontend (Vite + React)
│   ├── 📁 public/                  # Static assets
│   │   ├── 📄 manifest.json        # PWA manifest
│   │   ├── 📄 sw.js               # Service worker
│   │   ├── 📄 robots.txt          # SEO robots file
│   │   ├── 📄 sitemap.xml         # SEO sitemap
│   │   └── 📄 favicon.ico         # Site favicon
│   │
│   ├── 📁 src/                     # Source code
│   │   ├── 📁 components/          # Reusable components
│   │   │   ├── 📁 ui/             # Base UI components
│   │   │   │   ├── 📄 button.jsx
│   │   │   │   ├── 📄 input.jsx
│   │   │   │   ├── 📄 card.jsx
│   │   │   │   ├── 📄 badge.jsx
│   │   │   │   ├── 📄 avatar.jsx
│   │   │   │   ├── 📄 dropdown-menu.jsx
│   │   │   │   ├── 📄 tabs.jsx
│   │   │   │   ├── 📄 textarea.jsx
│   │   │   │   ├── 📄 label.jsx
│   │   │   │   └── 📄 skeleton.jsx
│   │   │   ├── 📄 ReadingProgress.jsx
│   │   │   ├── 📄 BackToTop.jsx
│   │   │   └── 📄 ThemeProvider.jsx
│   │   │
│   │   ├── 📁 entities/            # Data models & API calls
│   │   │   ├── 📄 User.js
│   │   │   ├── 📄 BlogPost.js
│   │   │   ├── 📄 UserProfile.js
│   │   │   ├── 📄 UserInteraction.js
│   │   │   └── 📄 Comment.js
│   │   │
│   │   ├── 📁 integrations/        # External services
│   │   │   └── 📄 Core.js
│   │   │
│   │   ├── 📁 lib/                 # Utility functions
│   │   │   └── 📄 utils.js
│   │   │
│   │   ├── 📁 Pages/               # Page components
│   │   │   ├── 📄 Home
│   │   │   ├── 📄 CreatePost
│   │   │   ├── 📄 PostDetail
│   │   │   └── 📄 Profile
│   │   │
│   │   ├── 📁 components/blog/     # Blog-specific components
│   │   │   ├── 📄 PostCard
│   │   │   ├── 📄 FeaturedPost
│   │   │   ├── 📄 PersonalizedFeed
│   │   │   ├── 📄 PostInteractions
│   │   │   ├── 📄 CommentsSection
│   │   │   └── 📄 RelatedPosts
│   │   │
│   │   ├── 📄 App.jsx              # Main app component
│   │   ├── 📄 Layout.jsx           # Layout wrapper
│   │   ├── 📄 main.jsx             # Entry point
│   │   ├── 📄 index.css            # Global styles
│   │   └── 📄 utils.js             # Utility functions
│   │
│   ├── 📄 package.json             # Frontend dependencies
│   ├── 📄 vite.config.js           # Vite configuration
│   ├── 📄 tailwind.config.js       # Tailwind configuration
│   ├── 📄 postcss.config.js        # PostCSS configuration
│   └── 📄 index.html               # HTML template
│
├── 📁 backend/                     # Node.js Backend (Express + MongoDB)
│   ├── 📁 config/                  # Configuration files
│   │   └── 📄 database.js          # MongoDB connection
│   │
│   ├── 📁 middleware/              # Custom middleware
│   │   └── 📄 auth.js              # JWT authentication
│   │
│   ├── 📁 models/                  # MongoDB models
│   │   ├── 📄 User.js              # User model
│   │   ├── 📄 Post.js              # Blog post model
│   │   └── 📄 Comment.js           # Comment model
│   │
│   ├── 📁 routes/                  # API routes
│   │   ├── 📄 auth.js              # Authentication routes
│   │   ├── 📄 users.js             # User management routes
│   │   ├── 📄 posts.js             # Blog post routes
│   │   ├── 📄 comments.js          # Comment routes
│   │   └── 📄 upload.js            # File upload routes
│   │
│   ├── 📁 controllers/             # Route controllers
│   │   ├── 📄 authController.js
│   │   ├── 📄 userController.js
│   │   ├── 📄 postController.js
│   │   └── 📄 commentController.js
│   │
│   ├── 📁 utils/                   # Backend utilities
│   │   ├── 📄 validation.js
│   │   ├── 📄 email.js
│   │   └── 📄 upload.js
│   │
│   ├── 📄 server.js                # Main server file
│   ├── 📄 package.json             # Backend dependencies
│   └── 📄 env.example              # Environment variables template
│
├── 📁 docs/                        # Documentation
│   ├── 📄 API.md                   # API documentation
│   ├── 📄 DEPLOYMENT.md            # Deployment guide
│   └── 📄 CONTRIBUTING.md          # Contribution guidelines
│
├── 📁 scripts/                     # Utility scripts
│   ├── 📄 setup.js                 # Project setup script
│   ├── 📄 seed.js                  # Database seeding
│   └── 📄 deploy.js                # Deployment script
│
├── 📄 README.md                    # Main documentation
├── 📄 PROJECT_STRUCTURE.md         # This file
├── 📄 docker-compose.yml           # Docker configuration
└── 📄 .gitignore                   # Git ignore rules
```

## 🚀 Quick Start Guide

### 1. **Frontend Setup** (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

### 2. **Backend Setup** (Node.js + Express)
```bash
cd backend
npm install
cp env.example .env
# Edit .env with your configuration
npm run dev
```

### 3. **Database Setup** (MongoDB)
```bash
# Install MongoDB locally or use MongoDB Atlas
# Update MONGODB_URI in backend/.env
```

## 📋 File Placement Guide

### **Frontend Files Location:**
- ✅ **Layout.jsx** → `src/Layout.jsx` (already created)
- ✅ **index.html** → `index.html` (root level)
- ✅ **postcss.config.js** → `postcss.config.js` (root level)
- ✅ **tailwind.config.js** → `tailwind.config.js` (root level)
- ✅ **vite.config.js** → `vite.config.js` (root level)

### **Backend Files Location:**
- ✅ **server.js** → `backend/server.js`
- ✅ **package.json** → `backend/package.json`
- ✅ **Models** → `backend/models/`
- ✅ **Routes** → `backend/routes/`
- ✅ **Middleware** → `backend/middleware/`

## 🔧 Configuration Files

### **Root Level (Frontend):**
- `package.json` - Frontend dependencies
- `vite.config.js` - Vite build configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration
- `index.html` - HTML template

### **Backend Level:**
- `backend/package.json` - Backend dependencies
- `backend/server.js` - Express server
- `backend/env.example` - Environment variables template

## 🌐 API Integration

The frontend entities (`src/entities/`) are designed to work with the backend API:

- **User.js** → `/api/auth/*` endpoints
- **BlogPost.js** → `/api/posts/*` endpoints
- **Comment.js** → `/api/comments/*` endpoints
- **UserProfile.js** → `/api/users/*` endpoints

## 📱 PWA Features

- **manifest.json** → `public/manifest.json`
- **Service Worker** → `public/sw.js`
- **SEO Files** → `public/robots.txt`, `public/sitemap.xml`

## 🐳 Docker Support

Create `docker-compose.yml` in the root for easy deployment:

```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
  
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/blogspace
  
  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
```

This structure provides a clean separation between frontend and backend while maintaining easy development and deployment workflows.

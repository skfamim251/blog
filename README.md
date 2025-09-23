# BlogSpace - Modern Blog Platform

A beautiful, feature-rich blog platform built with React, Vite, and Tailwind CSS, designed to work seamlessly with base44.

## ✨ Features

### 🎨 Modern Design
- **Dark/Light Mode** - Toggle between themes with system preference detection
- **Responsive Design** - Optimized for all devices (mobile, tablet, desktop)
- **Beautiful UI** - Clean, modern interface with smooth animations
- **Accessibility** - WCAG compliant with keyboard navigation support

### 📝 Content Management
- **Rich Text Editor** - Powered by ReactQuill with formatting options
- **Image Upload** - Drag & drop image uploads with preview
- **Draft System** - Save posts as drafts and publish when ready
- **Reading Time** - Automatic calculation and display
- **Tags & Categories** - Organize content with flexible tagging

### 👥 User Features
- **User Authentication** - Secure login/logout with base44 integration
- **User Profiles** - Customizable profiles with avatars and bios
- **Personalized Feed** - AI-powered content recommendations
- **Bookmarks** - Save posts for later reading
- **Comments System** - Nested comments with real-time updates
- **Notifications** - Stay updated with activity notifications

### 🔍 Discovery & Search
- **Advanced Search** - Search posts, authors, and tags
- **Filtering** - Filter by categories, tags, and date ranges
- **Related Posts** - Smart recommendations based on content similarity
- **Trending Content** - Discover popular posts and topics

### ⚡ Performance
- **Fast Loading** - Optimized bundle size and lazy loading
- **SEO Optimized** - Meta tags, structured data, and sitemap
- **PWA Ready** - Progressive Web App capabilities
- **Caching** - Smart caching for better performance

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- base44 account (for backend integration)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/blogspace.git
   cd blogspace
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure base44**
   - Create a `.env` file in the root directory
   - Add your base44 configuration:
   ```env
   VITE_BASE44_API_URL=your_base44_api_url
   VITE_BASE44_API_KEY=your_api_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
# or
yarn build
```

The built files will be in the `dist` directory.

## 🏗️ Project Structure

```
blogspace/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   └── ui/            # Base UI components (Button, Input, etc.)
│   ├── entities/          # Data models and API calls
│   ├── integrations/      # External service integrations
│   ├── lib/               # Utility functions
│   ├── Pages/             # Page components
│   │   ├── Home/          # Homepage
│   │   ├── CreatePost/    # Post creation
│   │   ├── PostDetail/    # Post viewing
│   │   └── Profile/       # User profile
│   ├── App.jsx            # Main app component
│   ├── Layout.js          # Layout wrapper
│   └── main.jsx           # Entry point
├── package.json
├── tailwind.config.js     # Tailwind configuration
├── vite.config.js         # Vite configuration
└── README.md
```

## 🎨 Customization

### Theming
The app uses Tailwind CSS with a custom design system. You can customize:

- **Colors**: Edit `tailwind.config.js` to change the color palette
- **Fonts**: Update font families in the config
- **Spacing**: Modify spacing scale and breakpoints
- **Components**: Customize UI components in `src/components/ui/`

### Branding
- **Logo**: Replace the logo in `Layout.js`
- **Favicon**: Update `public/vite.svg` and `index.html`
- **Meta Tags**: Modify SEO tags in `index.html`

## 🔧 Configuration

### Environment Variables
Create a `.env` file with the following variables:

```env
# base44 Configuration
VITE_BASE44_API_URL=https://your-app.base44.com
VITE_BASE44_API_KEY=your_api_key

# App Configuration
VITE_APP_NAME=BlogSpace
VITE_APP_URL=https://your-domain.com

# Analytics (Optional)
VITE_GA_TRACKING_ID=your_google_analytics_id
```

### base44 Integration
The app is designed to work with base44 for backend services. Update the entity files in `src/entities/` to connect to your base44 instance:

- `User.js` - User authentication and management
- `BlogPost.js` - Blog post CRUD operations
- `UserProfile.js` - User profile management
- `UserInteraction.js` - Likes, bookmarks, and interactions
- `Comment.js` - Comment system

## 📱 PWA Features

The app includes Progressive Web App capabilities:

- **Offline Support** - Basic offline functionality
- **Install Prompt** - Users can install the app
- **Push Notifications** - Real-time notifications (coming soon)
- **Background Sync** - Sync data when connection is restored

## 🔍 SEO Features

- **Meta Tags** - Dynamic meta tags for each page
- **Open Graph** - Social media sharing optimization
- **Structured Data** - JSON-LD for search engines
- **Sitemap** - Automatic sitemap generation
- **Robots.txt** - Search engine crawling instructions

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📦 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Netlify
1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set environment variables in Netlify dashboard

### Docker
```bash
# Build Docker image
docker build -t blogspace .

# Run container
docker run -p 3000:3000 blogspace
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - UI library
- [Vite](https://vitejs.dev/) - Build tool
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Lucide React](https://lucide.dev/) - Icons
- [Framer Motion](https://www.framer.com/motion/) - Animations
- [ReactQuill](https://github.com/zenoamaro/react-quill) - Rich text editor
- [base44](https://base44.com/) - Backend platform

## 📞 Support

- **Documentation**: [docs.blogspace.com](https://docs.blogspace.com)
- **Issues**: [GitHub Issues](https://github.com/your-username/blogspace/issues)
- **Discord**: [Join our community](https://discord.gg/blogspace)
- **Email**: support@blogspace.com

---

Made with ❤️ by the BlogSpace team

#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up BlogSpace...\n');

// Create necessary directories
const directories = [
  'backend/routes',
  'backend/controllers',
  'backend/utils',
  'docs',
  'scripts'
];

directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// Create backend .env file if it doesn't exist
const envPath = 'backend/.env';
if (!fs.existsSync(envPath)) {
  const envContent = `# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/blogspace

# JWT Secret
JWT_SECRET=${generateRandomString(64)}

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created backend/.env file');
}

// Create frontend .env file if it doesn't exist
const frontendEnvPath = '.env';
if (!fs.existsSync(frontendEnvPath)) {
  const frontendEnvContent = `# API Configuration
VITE_API_URL=http://localhost:5000/api

# App Configuration
VITE_APP_NAME=BlogSpace
VITE_APP_URL=http://localhost:3000

# Analytics (Optional)
VITE_GA_TRACKING_ID=your_google_analytics_id
`;

  fs.writeFileSync(frontendEnvPath, frontendEnvContent);
  console.log('✅ Created frontend .env file');
}

// Install dependencies
console.log('\n📦 Installing dependencies...\n');

try {
  console.log('Installing frontend dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Frontend dependencies installed');
} catch (error) {
  console.error('❌ Error installing frontend dependencies:', error.message);
}

try {
  console.log('Installing backend dependencies...');
  execSync('cd backend && npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed');
} catch (error) {
  console.error('❌ Error installing backend dependencies:', error.message);
}

console.log('\n🎉 Setup complete!');
console.log('\n📋 Next steps:');
console.log('1. Start MongoDB (local or Atlas)');
console.log('2. Update backend/.env with your database URL');
console.log('3. Run backend: cd backend && npm run dev');
console.log('4. Run frontend: npm run dev');
console.log('5. Open http://localhost:3000');

function generateRandomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');

const router = express.Router();

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads');
const avatarDir = path.join(uploadDir, 'avatars');
const postsDir = path.join(uploadDir, 'posts');

// Create directories if they don't exist
[uploadDir, avatarDir, postsDir].forEach(dir => {
	if (!fs.existsSync(dir)) {
		fs.mkdirSync(dir, { recursive: true });
	}
});

// Configure multer for file uploads
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		let uploadPath = uploadDir;
		
		// Determine upload path based on file type
		if (req.path.includes('/avatar')) {
			uploadPath = avatarDir;
		} else if (req.path.includes('/post')) {
			uploadPath = postsDir;
		}
		
		cb(null, uploadPath);
	},
	filename: (req, file, cb) => {
		// Generate unique filename
		const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
		const fileExtension = path.extname(file.originalname);
		const fileName = file.fieldname + '-' + uniqueSuffix + fileExtension;
		cb(null, fileName);
	}
});

// File filter function
const fileFilter = (req, file, cb) => {
	// Check file type
	const allowedTypes = /jpeg|jpg|png|gif|webp/;
	const extName = allowedTypes.test(path.extname(file.originalname).toLowerCase());
	const mimeType = allowedTypes.test(file.mimetype);

	if (mimeType && extName) {
		return cb(null, true);
	} else {
		cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
	}
};

// Configure multer
const upload = multer({
	storage: storage,
	limits: {
		fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
	},
	fileFilter: fileFilter
});

// @route   POST /api/upload/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', auth, upload.single('avatar'), async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ message: 'No file uploaded' });
		}

		// Generate file URL
		const fileUrl = `/uploads/avatars/${req.file.filename}`;
		
		// Update user avatar in database
		const User = require('../models/User');
		const user = await User.findById(req.userId);
		
		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}

		// Delete old avatar file if it exists
		if (user.avatar && user.avatar.startsWith('/uploads/avatars/')) {
			const oldAvatarPath = path.join(__dirname, '../../', user.avatar);
			if (fs.existsSync(oldAvatarPath)) {
				fs.unlinkSync(oldAvatarPath);
			}
		}

		// Update user avatar
		user.avatar = fileUrl;
		await user.save();

		res.json({
			message: 'Avatar uploaded successfully',
			avatar: fileUrl,
			file: {
				filename: req.file.filename,
				originalname: req.file.originalname,
				size: req.file.size
			}
		});
	} catch (error) {
		console.error('Avatar upload error:', error);
		
		// Clean up uploaded file if there was an error
		if (req.file) {
			const filePath = req.file.path;
			if (fs.existsSync(filePath)) {
				fs.unlinkSync(filePath);
			}
		}
		
		if (error.code === 'LIMIT_FILE_SIZE') {
			return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
		}
		
		res.status(500).json({ 
			message: 'Avatar upload failed',
			error: error.message 
		});
	}
});

// @route   POST /api/upload/post-image
// @desc    Upload image for blog post
// @access  Private
router.post('/post-image', auth, upload.single('image'), async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ message: 'No file uploaded' });
		}

		// Generate file URL
		const fileUrl = `/uploads/posts/${req.file.filename}`;

		res.json({
			message: 'Image uploaded successfully',
			image: fileUrl,
			file: {
				filename: req.file.filename,
				originalname: req.file.originalname,
				size: req.file.size
			}
		});
	} catch (error) {
		console.error('Post image upload error:', error);
		
		// Clean up uploaded file if there was an error
		if (req.file) {
			const filePath = req.file.path;
			if (fs.existsSync(filePath)) {
				fs.unlinkSync(filePath);
			}
		}
		
		if (error.code === 'LIMIT_FILE_SIZE') {
			return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
		}
		
		res.status(500).json({ 
			message: 'Image upload failed',
			error: error.message 
		});
	}
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple images
// @access  Private
router.post('/multiple', auth, upload.array('images', 5), async (req, res) => {
	try {
		if (!req.files || req.files.length === 0) {
			return res.status(400).json({ message: 'No files uploaded' });
		}

		const uploadedFiles = req.files.map(file => ({
			url: `/uploads/posts/${file.filename}`,
			filename: file.filename,
			originalname: file.originalname,
			size: file.size
		}));

		res.json({
			message: 'Images uploaded successfully',
			images: uploadedFiles
		});
	} catch (error) {
		console.error('Multiple upload error:', error);
		
		// Clean up uploaded files if there was an error
		if (req.files) {
			req.files.forEach(file => {
				if (fs.existsSync(file.path)) {
					fs.unlinkSync(file.path);
				}
			});
		}
		
		if (error.code === 'LIMIT_FILE_SIZE') {
			return res.status(400).json({ message: 'One or more files are too large. Maximum size is 10MB per file.' });
		}
		
		res.status(500).json({ 
			message: 'Upload failed',
			error: error.message 
		});
	}
});

// @route   DELETE /api/upload/:filename
// @desc    Delete uploaded file
// @access  Private
router.delete('/:filename', auth, async (req, res) => {
	try {
		const { filename } = req.params;
		
		// Security check - ensure filename doesn't contain path traversal
		if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
			return res.status(400).json({ message: 'Invalid filename' });
		}

		// Check in both avatar and posts directories
		const possiblePaths = [
			path.join(avatarDir, filename),
			path.join(postsDir, filename)
		];

		let fileDeleted = false;
		
		for (const filePath of possiblePaths) {
			if (fs.existsSync(filePath)) {
				fs.unlinkSync(filePath);
				fileDeleted = true;
				break;
			}
		}

		if (!fileDeleted) {
			return res.status(404).json({ message: 'File not found' });
		}

		res.json({ message: 'File deleted successfully' });
	} catch (error) {
		console.error('File deletion error:', error);
		res.status(500).json({ 
			message: 'File deletion failed',
			error: error.message 
		});
	}
});

// @route   GET /api/upload/user-files
// @desc    Get list of files uploaded by current user
// @access  Private
router.get('/user-files', auth, async (req, res) => {
	try {
		const files = [];
		
		// Get avatar files
		if (fs.existsSync(avatarDir)) {
			const avatarFiles = fs.readdirSync(avatarDir);
			avatarFiles.forEach(filename => {
				const filePath = path.join(avatarDir, filename);
				const stats = fs.statSync(filePath);
				files.push({
					filename,
					type: 'avatar',
					url: `/uploads/avatars/${filename}`,
					size: stats.size,
					uploadedAt: stats.birthtime
				});
			});
		}

		// Get post files
		if (fs.existsSync(postsDir)) {
			const postFiles = fs.readdirSync(postsDir);
			postFiles.forEach(filename => {
				const filePath = path.join(postsDir, filename);
				const stats = fs.statSync(filePath);
				files.push({
					filename,
					type: 'post',
					url: `/uploads/posts/${filename}`,
					size: stats.size,
					uploadedAt: stats.birthtime
				});
			});
		}

		// Sort by upload date (newest first)
		files.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

		res.json({
			files,
			total: files.length
		});
	} catch (error) {
		console.error('Get user files error:', error);
		res.status(500).json({ message: 'Server error' });
	}
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
	if (error instanceof require('multer').MulterError) {
		if (error.code === 'LIMIT_FILE_SIZE') {
			return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
		}
		if (error.code === 'LIMIT_FILE_COUNT') {
			return res.status(400).json({ message: 'Too many files. Maximum is 5 files.' });
		}
		if (error.code === 'LIMIT_UNEXPECTED_FILE') {
			return res.status(400).json({ message: 'Unexpected file field.' });
		}
	}
	
	if (error.message && error.message.includes('Only image files are allowed')) {
		return res.status(400).json({ message: error.message });
	}
	
	next(error);
});

module.exports = router;
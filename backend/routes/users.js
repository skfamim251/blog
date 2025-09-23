const express = require('express');
const { body, validationResult, query } = require('express-validator');
const User = require('../models/User');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/:id
// @desc    Get user profile by ID
// @access  Public
router.get('/:id', async (req, res) => {
	try {
		const user = await User.findById(req.params.id).select('-password');
		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}
		res.json(user);
	} catch (error) {
		if (error.name === 'CastError') {
			return res.status(404).json({ message: 'User not found' });
		}
		res.status(500).json({ message: 'Server error' });
	}
});

// @route   GET /api/users/:id/posts
// @desc    Get published posts by user
// @access  Public
router.get('/:id/posts', [
	query('page').optional().isInt({ min: 1 }),
	query('limit').optional().isInt({ min: 1, max: 50 })
], async (req, res) => {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ errors: errors.array() });
		}

		const { id } = req.params;
		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 10;
		const skip = (page - 1) * limit;

		const posts = await Post.find({ author: id, status: 'published' })
			.populate('author', 'name avatar')
			.sort({ publishedAt: -1 })
			.skip(skip)
			.limit(limit)
			.select('-content');

		const total = await Post.countDocuments({ author: id, status: 'published' });

		return res.json({
			posts,
			pagination: {
				currentPage: page,
				totalPages: Math.ceil(total / limit),
				totalPosts: total
			}
		});
	} catch (error) {
		res.status(500).json({ message: 'Server error' });
	}
});

// @route   PUT /api/users/me
// @desc    Update current user profile
// @access  Private
router.put('/me', auth, [
	body('name').optional().trim().isLength({ min: 2, max: 50 }),
	body('bio').optional().trim().isLength({ max: 500 }),
	body('interests').optional().isArray(),
	body('socialLinks').optional().isObject()
], async (req, res) => {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ errors: errors.array() });
		}

		const { name, bio, interests, socialLinks, avatar } = req.body;
		const user = await User.findById(req.userId);
		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}

		if (name !== undefined) user.name = name;
		if (bio !== undefined) user.bio = bio;
		if (avatar !== undefined) user.avatar = avatar;
		if (interests !== undefined) user.interests = Array.isArray(interests) ? interests : [];
		if (socialLinks !== undefined) user.socialLinks = socialLinks;

		await user.save();
		return res.json({ message: 'Profile updated successfully', user: user.toJSON() });
	} catch (error) {
		res.status(500).json({ message: 'Server error' });
	}
});

// @route   POST /api/users/:id/follow
// @desc    Follow or unfollow a user
// @access  Private
router.post('/:id/follow', auth, async (req, res) => {
	try {
		const targetId = req.params.id;
		if (targetId === req.userId.toString()) {
			return res.status(400).json({ message: 'You cannot follow yourself' });
		}

		const target = await User.findById(targetId);
		const current = await User.findById(req.userId);
		if (!target || !current) {
			return res.status(404).json({ message: 'User not found' });
		}

		const isFollowing = current.following.some(id => id.toString() === targetId.toString());
		if (isFollowing) {
			current.following = current.following.filter(id => id.toString() !== targetId.toString());
			target.followers = target.followers.filter(id => id.toString() !== req.userId.toString());
		} else {
			current.following.push(target._id);
			target.followers.push(current._id);
		}

		await current.save();
		await target.save();

		return res.json({
			message: isFollowing ? 'Unfollowed user' : 'Followed user',
			isFollowing: !isFollowing,
			followers: target.followers.length
		});
	} catch (error) {
		res.status(500).json({ message: 'Server error' });
	}
});

// @route   GET /api/users
// @desc    List users (basic directory)
// @access  Public
router.get('/', [
	query('page').optional().isInt({ min: 1 }),
	query('limit').optional().isInt({ min: 1, max: 50 }),
	query('search').optional().trim()
], async (req, res) => {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ errors: errors.array() });
		}

		const page = parseInt(req.query.page) || 1;
		const limit = parseInt(req.query.limit) || 10;
		const skip = (page - 1) * limit;
		const search = req.query.search;

		const filter = {};
		if (search) {
			filter.$or = [
				{ name: { $regex: search, $options: 'i' } },
				{ email: { $regex: search, $options: 'i' } }
			];
		}

		const [users, total] = await Promise.all([
			User.find(filter)
				.select('name email avatar bio followers following createdAt')
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(limit),
			User.countDocuments(filter)
		]);

		return res.json({
			users,
			pagination: {
				currentPage: page,
				totalPages: Math.ceil(total / limit),
				totalUsers: total
			}
		});
	} catch (error) {
		res.status(500).json({ message: 'Server error' });
	}
});

module.exports = router;

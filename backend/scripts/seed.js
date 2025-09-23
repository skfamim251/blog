require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');

async function seed() {
	try {
		if (!process.env.MONGODB_URI) {
			throw new Error('MONGODB_URI is not set');
		}

		await mongoose.connect(process.env.MONGODB_URI);
		console.log('Connected to MongoDB');

		await User.deleteMany({});
		await Post.deleteMany({});

		const user = new User({
			name: 'Demo User',
			email: 'demo@example.com',
			password: 'password123',
			bio: 'This is a demo user.'
		});
		await user.save();

		const post = new Post({
			title: 'Welcome to BlogSpace',
			content: 'This is your first post. Edit or delete it, then start blogging!',
			excerpt: 'This is your first post on BlogSpace',
			author: user._id,
			tags: ['welcome', 'blogspace'],
			status: 'published',
			isFeatured: true
		});
		await post.save();

		console.log('Seeding complete');
		process.exit(0);
	} catch (err) {
		console.error(err);
		process.exit(1);
	}
}

seed();

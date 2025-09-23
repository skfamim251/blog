db = db.getSiblingDB('blogspace');

db.createUser({
	user: 'admin',
	pwd: 'password123',
	roles: [
		{ role: 'readWrite', db: 'blogspace' },
		{ role: 'dbAdmin', db: 'blogspace' }
	]
});

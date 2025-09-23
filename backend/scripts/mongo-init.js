db = db.getSiblingDB('blogspace');

db.createUser({
	user: 'appuser',
	pwd: 'apppassword',
	roles: [
		{ role: 'readWrite', db: 'blogspace' }
	]
});

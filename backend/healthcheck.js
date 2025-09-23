const http = require('http');

const PORT = process.env.PORT || 5000;
const HOST = '127.0.0.1';

const options = {
	host: HOST,
	port: PORT,
	path: '/api/health',
	method: 'GET',
	timeout: 2000
};

const req = http.request(options, (res) => {
	if (res.statusCode === 200) {
		process.exit(0);
	} else {
		process.exit(1);
	}
});

req.on('error', () => process.exit(1));
req.on('timeout', () => {
	req.destroy();
	process.exit(1);
});

req.end();

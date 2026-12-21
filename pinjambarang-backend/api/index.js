const vercelEntry = require('../dist/vercel');

const handler = vercelEntry.default || vercelEntry;

module.exports = handler;

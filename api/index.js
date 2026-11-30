// Vercel Serverless Entry Point
// Vercel auto-detects files in /api and serves them as serverless functions.
// All /api/* requests are rewritten here (via vercel.json rewrites),
// and Express handles the sub-routing internally.
const app = require('../backend/server');
module.exports = app;

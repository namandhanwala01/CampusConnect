// Vercel Serverless Entry Point
// This file is auto-detected by Vercel as a serverless function at /api/*
// All /api/:path* requests are rewritten here (via vercel.json rewrites)
// and Express handles all sub-routing internally.

// Ensure dotenv is loaded from the correct location
require('dotenv').config({ path: require('path').join(__dirname, '../backend/.env') });

const app = require('../backend/server');
module.exports = app;

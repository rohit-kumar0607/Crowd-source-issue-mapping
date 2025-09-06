const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/database');
const issueRoutes=require('../Backend/src/routes/issues')
const WhatsappRoutes=require('../Backend/src/routes/whatsapp')
require('dotenv').config();


const app = express();
connectDB();

// Basic middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));


// Simple test route
app.get('/', (req, res) => {
  res.json({
    message: 'Civic Issues Backend API is running!',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Server is healthy',
    port: process.env.PORT || 5001
  });
});
//routes are here
app.use('/api/issues',issueRoutes);
app.use('/api/whatsapp',WhatsappRoutes);

module.exports = app;
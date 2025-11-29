const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { createClient } = require('redis');
const { nanoid } = require('nanoid');
require('dotenv').config();

const Paste = require('./models/paste');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Redis client setup
let redisClient;

async function initRedis() {
  redisClient = createClient({
    socket: {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379
    }
  });

  redisClient.on('error', (err) => console.log('Redis Client Error', err));
  redisClient.on('connect', () => console.log('Redis Client Connected'));

  await redisClient.connect();
}

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log('MongoDB Connection Error:', err));

// POST /content - Create new paste
app.post('/content', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'Content is required' });
    }

    // Generate unique ID (8 characters)
    const uniqueId = nanoid(8);

    // Save to MongoDB
    const paste = new Paste({
      uniqueId,
      content
    });

    await paste.save();

    // Cache in Redis (expire after 1 hour)
    await redisClient.setEx(
      `paste:${uniqueId}`,
      3600, // 1 hour in seconds
      content
    );

    // Generate short link
    const shortLink = `${process.env.BASE_URL}/${uniqueId}`;

    res.status(201).json({
      success: true,
      uniqueId,
      shortLink
    });

  } catch (error) {
    console.error('Error creating paste:', error);
    res.status(500).json({ error: 'Failed to create paste' });
  }
});

// GET /content/:id - Get paste by ID
app.get('/content/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Try to get from Redis cache first
    let content = await redisClient.get(`paste:${id}`);

    if (content) {
      console.log('Cache hit');
      return res.json({
        success: true,
        content,
        source: 'cache'
      });
    }

    // If not in cache, get from MongoDB
    console.log('Cache miss, fetching from DB');
    const paste = await Paste.findOne({ uniqueId: id });

    if (!paste) {
      return res.status(404).json({ error: 'Paste not found' });
    }

    // Cache the result in Redis
    await redisClient.setEx(
      `paste:${id}`,
      3600,
      paste.content
    );

    res.json({
      success: true,
      content: paste.content,
      source: 'database'
    });

  } catch (error) {
    console.error('Error fetching paste:', error);
    res.status(500).json({ error: 'Failed to fetch paste' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    redis: redisClient.isOpen ? 'connected' : 'disconnected'
  });
});

// Start server
async function startServer() {
  try {
    await initRedis();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
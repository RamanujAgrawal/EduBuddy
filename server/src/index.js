import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import express from 'express';
import { connectDB } from './config/db.js';
import { applyClerkAuth, isClerkConfigured } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { seedDatabase } from './seeds/seedCourses.js';

const app = express();
const PORT = process.env.PORT || 5000;

const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = [...new Set([...configuredOrigins, 'http://localhost:5173'])];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(applyClerkAuth());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'EduBuddy API',
    clerkConfigured: isClerkConfigured(),
    groqConfigured: Boolean(
      process.env.GROQ_API_KEY && !process.env.GROQ_API_KEY.includes('your_groq_api_key')
    ),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/ai', aiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB();
    // Auto-seed sample courses if collection is empty so platform works out of the box
    const seedResult = await seedDatabase({ force: false });
    if (seedResult.seeded) {
      console.log(seedResult.message);
    }

    app.listen(PORT, () => {
      console.log(`EduBuddy server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start EduBuddy server:', err);
    process.exit(1);
  }
}

startServer();

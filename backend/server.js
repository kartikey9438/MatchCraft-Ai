import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { initDb } from './db.js';
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobs.js';
import resumeRoutes from './routes/resumes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware: Helmet sets security-related headers
app.use(helmet());

// Cross-Origin Resource Sharing (allow local dev + production frontend URL)
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL,        // e.g. https://matchcraft-ai.vercel.app
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, curl)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
);

// Body parsing middleware
app.use(express.json());

// Global Rate Limiter: Prevent abuse & DoS
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again later.' }
});
app.use(globalLimiter);

// Stricter Rate Limiter for Authentication and Uploads (brute-force protection)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50, // limit each IP to 50 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'High traffic detected. Please wait a few minutes before trying again.' }
});
app.use('/api/auth/login', apiLimiter);
app.use('/api/auth/register', apiLimiter);
app.use('/api/resumes/upload', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/resumes', resumeRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Fallback Route for Undefined Enpoints (Security: Avoid revealing server files)
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global Error Handler (Security: Hide stack traces in production)
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  res.status(500).json({
    error: 'An internal server error occurred.'
  });
});

// Initialize DB and start server
const startServer = async () => {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`[Server] Secure backend running at http://localhost:${PORT}`);
    });
  } catch (dbErr) {
    console.error('Failed to initialize database:', dbErr.message);
    process.exit(1);
  }
};

startServer();

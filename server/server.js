import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import leagueRoutes from './routes/leagues.js';
import teamRoutes from './routes/teams.js';
import matchRoutes from './routes/matches.js';
import playerRoutes from './routes/players.js';
import standingRoutes from './routes/standings.js';
import subscriptionRoutes from './routes/subscription.js';
import videoRoutes from './routes/videos.js';
import liveStandingsRoutes from './routes/liveStandings.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

connectDB().catch((err) => {
  console.error('DB connection failed:', err.message);
});

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));
app.use(express.json({ limit: '10kb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Troppi tentativi, riprova tra 15 minuti' },
});

app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({ status: 'ok', db: states[mongoose.connection.readyState] });
});
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/leagues', leagueRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/standings', standingRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/live', liveStandingsRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

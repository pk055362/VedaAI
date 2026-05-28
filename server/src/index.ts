import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';
import { setIO } from './lib/socketIO';
import { setupSocketHandlers } from './sockets/socketHandler';
import { startWorker } from './workers/assessmentWorker';
import assignmentRoutes from './routes/assignments';
import paperRoutes from './routes/papers';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

const io = new SocketIOServer(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

setIO(io);
setupSocketHandlers(io);

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/assignments', assignmentRoutes);
app.use('/api/papers', paperRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

const PORT = parseInt(process.env.PORT || '5000', 10);
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/vedaai';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');

    // Start worker only after DB connection is ready
    startWorker();

    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err: Error) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

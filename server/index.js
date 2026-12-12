// === ENVIRONMENT SETUP === //
import dotenv from 'dotenv';
dotenv.config(); // must come before anything else using process.env

// === IMPORTS === //
import express from 'express';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import saveLocation from './routes/saveLocation.js';   // << added route here

import { handleChatMessage } from './controllers/chatController.js';

// === INITIALIZE EXPRESS + HTTP SERVER === //
const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

const io = new SocketServer(server, {
  cors: {
    origin: CLIENT_URL,
  },
});

// === MIDDLEWARE === //
app.use(express.json({ limit: '100kb' }));
app.use(cors({ origin: CLIENT_URL })); // only the app itself may call the API
app.use(helmet());
app.use(morgan('dev'));

// === DATABASE === //
connectDB();

// === ROUTES === //
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/save-location', saveLocation);   // << added in correct place

// === SOCKET.IO CHAT HANDLING === //
io.on('connection', (socket) => {
  console.log(`🟢 User connected: ${socket.id}`);

  socket.on('message', async (data = {}) => {
    try {
      // Socket clients send { userMessage, chatHistory, language }
      const { userMessage, chatHistory = [], language = 'en' } = data;
      const { body } = await handleChatMessage({
        message: userMessage,
        history: chatHistory,
        language,
      });
      // Socket clients read the reply from `text`
      socket.emit('response', { ...body, text: body.message ?? body.error });
    } catch (error) {
      console.error('❌ Socket message error:', error?.message);
      socket.emit('response', {
        success: false,
        text: "I'm here to listen. You can tell me more about what's on your mind.",
        model: 'fallback',
      });
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔴 User disconnected: ${socket.id}`);
  });
});

// === ERROR HANDLER === //
app.use((err, req, res, next) => {
  console.error('❌ Express Error:', err);
  const status = err.status || 500;
  // Don't leak internal error details to the client in production
  const message = status < 500 || process.env.NODE_ENV !== 'production'
    ? (err.message || 'Internal Server Error')
    : 'Internal Server Error';
  res.status(status).json({ message });
});

// === START SERVER === //
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});

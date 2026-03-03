import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

// Import routes
import authRoutes from './routes/auth';
import clientRoutes from './routes/clients';
import caseRoutes from './routes/cases';
import userRoutes from './routes/users';
import dashboardRoutes from './routes/dashboard';
import executionRoutes from './routes/executions';
import notificationRoutes from './routes/notifications';
import consultationRoutes from './routes/consultations';
import taskRoutes from './routes/tasks';
import cashTransactionRoutes from './routes/cash-transactions';
import documentTemplateRoutes from './routes/document-templates';
import calendarEventRoutes from './routes/calendar-events';
import calculationRoutes from './routes/calculations';
import archiveEntryRoutes from './routes/archive-entries';
import forumTopicRoutes from './routes/forum-topics';
import knowledgeEntryRoutes from './routes/knowledge-entries';
import yargitayRoutes from './routes/yargitay';


// Load environment variables
config();

// Create Express app
const app = express();
const server = createServer(app);

// Define allowed origins for CORS
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5001', // Add backend port for health checks
  process.env.FRONTEND_URL
].filter(Boolean); // Remove any undefined values

const io = new SocketIOServer(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  }
});

// Port configuration
const PORT = process.env.PORT || 5000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(morgan('combined')); // Logging
app.use(limiter); // Rate limiting
app.use(express.json({ limit: '50mb' })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true, limit: '50mb' })); // Parse URL-encoded bodies

// MongoDB connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lawoffice';

    // MongoDB kurulu değilse connection'ı skip et
    if (mongoURI.includes('localhost') && process.env.SKIP_LOCAL_MONGO === 'true') {
      console.log('⚠️  MongoDB kurulu değil - geliştirme modunda çalışıyor (veritabanı olmadan)');
      console.log('📝 MongoDB kurmak için: https://www.mongodb.com/try/download/community');
      return;
    }

    // Disable buffering globally so requests fail/fallback immediately if DB is down
    mongoose.set('bufferCommands', false);

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    console.log('⚠️  Veritabanı bağlantısı başarısız - geliştirme modunda devam ediliyor');
    // Geliştirme ortamında crash etme
    if (process.env.NODE_ENV !== 'production') {
      console.log('🔧 Sistem veritabanı olmadan çalışmaya devam ediyor...');
    } else {
      process.exit(1);
    }
  }
};

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id);

  // Join user to their role-based room
  socket.on('join-role-room', (userRole: string) => {
    socket.join(userRole);
    console.log(`User ${socket.id} joined room: ${userRole}`);
  });

  // Join user to case-specific room
  socket.on('join-case-room', (caseId: string) => {
    socket.join(`case-${caseId}`);
    console.log(`User ${socket.id} joined case room: case-${caseId}`);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('👋 User disconnected:', socket.id);
  });
});

// Make io available to routes
app.set('io', io);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/cash-transactions', cashTransactionRoutes);
app.use('/api/document-templates', documentTemplateRoutes);
app.use('/api/calendar-events', calendarEventRoutes);
app.use('/api/calculations', calculationRoutes);
app.use('/api/archive-entries', archiveEntryRoutes);
app.use('/api/forum-topics', forumTopicRoutes);
app.use('/api/knowledge-entries', knowledgeEntryRoutes);
app.use('/api/yargitay', yargitayRoutes);


// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Legal Case Management API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Error:', err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📖 API Documentation: http://localhost:${PORT}/api/health`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('💤 Process terminated');
  });
});

startServer();

export default app;
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import http from 'http';
import os from 'os';
import { Server } from 'socket.io';
import busRoutes from './routes/busRoutes.js';
import { manuallyUpdateCrowd } from './controllers/busController.js';
import Bus from './models/Bus.js';

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/api/buses', busRoutes);

// Additional endpoint to strictly match the requested POST /api/crowd-update
app.post('/api/crowd-update', manuallyUpdateCrowd);

app.set('io', io);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
  })
  .catch((err) => console.error('❌ MongoDB error:', err.message));



io.on('connection', (socket) => {
  console.log('📱 Mobile Client Connected:', socket.id);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  const ip = Object.values(os.networkInterfaces())
    .flat()
    .find(i => i.family === 'IPv4' && !i.internal)?.address || 'localhost';
  console.log(`🚀 Server running on http://${ip}:${PORT}`);
});
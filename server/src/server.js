import express from 'express';
import http from 'http';
import cors from 'cors';
import { PORT } from './config/env.js';
import { setupCallWebSocket } from './websocket/callHandler.js';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
setupCallWebSocket(server);

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🎙️ WebSocket listening at ws://localhost:${PORT}`);
});
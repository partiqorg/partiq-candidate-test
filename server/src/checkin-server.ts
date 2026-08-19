import express, { Request, Response } from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';

import { PARTY } from './data/party';
import { ticketHolders, getTicketHolderById } from './data/ticket-holders';
import {
  generateCheckIn,
  getRecentCheckIns,
  getCheckInStats,
  searchTicketHolders,
  getAllCheckIns,
  checkInTicketHolderById,
} from './data/generator';
import { WebSocketMessage } from './types';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Store connected WebSocket clients
const clients: Set<WebSocket> = new Set();

// Broadcast to all connected clients
function broadcast(message: WebSocketMessage) {
  const data = JSON.stringify(message);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

// WebSocket connection handler
wss.on('connection', (ws: WebSocket) => {
  console.log('Client connected');
  clients.add(ws);

  // Send initial stats on connection
  ws.send(
    JSON.stringify({
      type: 'stats-update',
      data: getCheckInStats(),
    })
  );

  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

// ============================================
// REST API Endpoints
// ============================================

// GET /api/party - Get party details
app.get('/api/party', (_req: Request, res: Response) => {
  res.json(PARTY);
});

// GET /api/stats - Get check-in statistics
app.get('/api/stats', (_req: Request, res: Response) => {
  // Simulate occasional API failures (5% chance)
  if (Math.random() < 0.05) {
    res.status(500).json({ error: 'Internal server error. Please try again.' });
    return;
  }

  res.json(getCheckInStats());
});

// GET /api/check-ins - Get recent check-ins
app.get('/api/check-ins', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 20;
  const checkIns = getRecentCheckIns(Math.min(limit, 100));
  res.json({ checkIns });
});

// GET /api/check-ins/all - Get all check-ins (for initial load)
app.get('/api/check-ins/all', (_req: Request, res: Response) => {
  res.json({ checkIns: getAllCheckIns() });
});

// POST /api/check-ins/:ticketHolderId - Check in a specific ticket holder
app.post('/api/check-ins/:ticketHolderId', (req: Request, res: Response) => {
  const rawTicketHolderId = req.params.ticketHolderId;
  const ticketHolderId = Array.isArray(rawTicketHolderId)
    ? rawTicketHolderId[0]
    : rawTicketHolderId;

  const holder = getTicketHolderById(ticketHolderId);
  if (!holder) {
    res.status(404).json({ error: 'Ticket holder not found' });
    return;
  }

  if (holder.checkedIn) {
    res.status(409).json({
      error: 'Already checked in',
      checkInTime: holder.checkInTime,
    });
    return;
  }

  const event = checkInTicketHolderById(ticketHolderId);
  if (!event) {
    // Safety net for unexpected state drift after pre-checks.
    res.status(409).json({
      error: 'Already checked in',
      checkInTime: holder.checkInTime,
    });
    return;
  }

  broadcast({
    type: 'check-in',
    data: event,
  });

  broadcast({
    type: 'stats-update',
    data: getCheckInStats(),
  });

  res.json(event);
});

// GET /api/ticket-holders - Search ticket holders
app.get('/api/ticket-holders', (req: Request, res: Response) => {
  const query = (req.query.q as string) || '';
  const ticketTypeId = req.query.ticketType as string | undefined;
  const checkedInFilter = req.query.checkedIn as string | undefined;

  let results = searchTicketHolders(query, ticketTypeId);

  // Filter by checked-in status
  if (checkedInFilter === 'true') {
    results = results.filter((h) => h.checkedIn);
  } else if (checkedInFilter === 'false') {
    results = results.filter((h) => !h.checkedIn);
  }

  // Limit results
  const limit = parseInt(req.query.limit as string) || 50;
  results = results.slice(0, limit);

  res.json({ ticketHolders: results });
});

// GET /api/ticket-types - Get all ticket types
app.get('/api/ticket-types', (_req: Request, res: Response) => {
  res.json({ ticketTypes: PARTY.ticketTypes });
});

// ============================================
// Auto-generate check-ins
// ============================================

let checkInInterval: NodeJS.Timeout | null = null;

function startAutoCheckIn() {
  // Generate a check-in every 2-5 seconds
  const scheduleNext = () => {
    const delay = 2000 + Math.random() * 3000; // 2-5 seconds
    checkInInterval = setTimeout(() => {
      const event = generateCheckIn();
      if (event) {
        console.log(`Check-in: ${event.ticketHolderName} (${event.ticketTypeName})`);

        // Broadcast the check-in event
        broadcast({
          type: 'check-in',
          data: event,
        });

        // Broadcast updated stats
        broadcast({
          type: 'stats-update',
          data: getCheckInStats(),
        });
      }
      scheduleNext();
    }, delay);
  };

  scheduleNext();
}

// ============================================
// Start server
// ============================================

server.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║                                                              ║');
  console.log('║   🎉 Partiq Check-in Server                                  ║');
  console.log('║                                                              ║');
  console.log(`║   REST API:    http://localhost:${PORT}/api                     ║`);
  console.log(`║   WebSocket:   ws://localhost:${PORT}                           ║`);
  console.log('║                                                              ║');
  console.log('║   Endpoints:                                                 ║');
  console.log('║   • GET /api/party          - Party details                  ║');
  console.log('║   • GET /api/stats          - Check-in statistics            ║');
  console.log('║   • GET /api/check-ins      - Recent check-ins               ║');
  console.log('║   • GET /api/ticket-holders - Search ticket holders          ║');
  console.log('║   • GET /api/ticket-types   - Available ticket types         ║');
  console.log('║                                                              ║');
  console.log(`║   Party: ${PARTY.name.substring(0, 40).padEnd(40)}     ║`);
  console.log(`║   Total Tickets: ${ticketHolders.length}                                       ║`);
  console.log('║                                                              ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('Auto check-ins will start in 3 seconds...');
  console.log('');

  // Start auto check-ins after 3 seconds
  setTimeout(() => {
    console.log('Starting auto check-ins (every 2-5 seconds)...');
    console.log('');
    startAutoCheckIn();
  }, 3000);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down...');
  if (checkInInterval) clearTimeout(checkInInterval);
  wss.close();
  server.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Shutting down...');
  if (checkInInterval) clearTimeout(checkInInterval);
  wss.close();
  server.close();
  process.exit(0);
});

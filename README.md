# partiq Candidate Exercise: Live Check-in Dashboard

Welcome to the partiq R&D candidate exercise!

## How to work on this exercise

**Do not push branches to this repository.** Work on your own fork so your solution stays private from other candidates.

1. **Fork** this repo to your GitHub account (Fork button, top right).
2. **Clone your fork** (not the partiqorg repo):
   ```bash
   git clone https://github.com/YOUR-USERNAME/partiq-candidate-test.git
   cd partiq-candidate-test
   ```
3. **Create a branch** on your fork, e.g. `your-name-solution`.
4. **Push to your fork** and open a pull request to `partiqorg/partiq-candidate-test` → `main` when you are ready to submit.

You will only see `main` here plus the branches on **your** fork. Other candidates' work lives on their own forks and is not visible in this repo.

## Background

partiq is a party management platform for community-driven event organizers. One of our core features is **live check-in tracking** — as guests arrive at a venue, their tickets are scanned, and organizers can see real-time stats on a dashboard.

## Getting Started

### Start the Mock Server

```bash
cd server
npm install
npm run dev
```

The server will start on `http://localhost:3001` and begin simulating check-ins every 2-5 seconds.

---

## The Exercise

### Step 1: Display Check-in Stats

Build a component that displays the current check-in statistics.

**Requirements:**
1. Fetch data from `GET /api/stats`
2. Display total tickets, checked in, and remaining
3. Show a breakdown by ticket type (use the colors provided)
4. The stats should update when the page is refreshed

> Note: The server has some quirks — observe and handle appropriately.

### Step 2: Real-time Check-in Feed

Add a real-time feed showing guests as they check in.

**Requirements:**
1. Connect to the WebSocket at `ws://localhost:3001`
2. Display new check-ins as they arrive (name, ticket type, time)
3. Use the ticket type colors for visual distinction
4. Decide how many check-ins to show and be ready to explain your choice

**Bonus:** Also update the stats in real-time using WebSocket data.

### Step 3: Scanner App

Now let's build partiq's Scanner App — a separate mobile application used by door staff to check in guests at the venue entrance.

In production, this app uses the device camera to scan QR codes on tickets. For this exercise, we'll build a simplified version:

**Requirements:**
1. Fetch and display guests who haven't checked in yet
2. Allow filtering by ticket type or searching by name
3. When staff taps a guest, mark them as checked in

Use the existing server at `localhost:3001`. Check the API reference below for available endpoints.

You can use AI tools, look things up, whatever you need. The goal is to see how you approach building something in an unfamiliar environment.

### Step 4: Design Discussion

No coding — just thinking and conversation.

1. **Backend scaling** — Right now the server keeps all ticket holders in memory and broadcasts to all connected WebSocket clients. Imagine 50 simultaneous parties, each with 1,000 guests and 20 dashboard viewers. How would you architect the backend to handle this scale?

2. **Offline scanner** — Imagine partiq's mobile scanner app running on Android tablets at venue entrances. During rush hour — 500 guests arriving in 30 minutes — the tablet loses WiFi connectivity. How would you design the scanner app to handle that scenario?

---

## API Reference

| Endpoint | Description |
|----------|-------------|
| `GET /api/party` | Party details (name, venue, ticket types) |
| `GET /api/stats` | Current check-in statistics |
| `GET /api/check-ins` | Recent check-ins (supports `?limit=N`) |
| `GET /api/ticket-holders` | Search guests (supports `?q=`, `?ticketType=`, `?checkedIn=`) |
| `GET /api/ticket-types` | List of ticket types |

## WebSocket

Connect to `ws://localhost:3001` to receive real-time events:

```typescript
// Message types you'll receive:
{
  type: 'check-in',
  data: {
    id: string,
    ticketHolderName: string,
    ticketTypeName: string,
    ticketTypeColor: string,
    timestamp: string
  }
}

{
  type: 'stats-update',
  data: {
    totalTickets: number,
    checkedIn: number,
    remaining: number,
    byTicketType: [...]
  }
}
```

## Data Models

### Stats Response
```typescript
{
  totalTickets: number,
  checkedIn: number,
  remaining: number,
  byTicketType: [{
    ticketTypeId: string,
    ticketTypeName: string,
    ticketTypeColor: string,
    total: number,
    checkedIn: number,
    remaining: number
  }]
}
```

### Check-in Event
```typescript
{
  id: string,
  ticketHolderId: string,
  ticketHolderName: string,
  ticketTypeId: string,
  ticketTypeName: string,
  ticketTypeColor: string,
  timestamp: string
}
```

### Ticket Holder
```typescript
{
  id: string,
  name: string,
  email: string,
  ticketTypeId: string,
  ticketTypeName: string,
  ticketTypeColor: string,
  checkedIn: boolean,
  checkInTime: string | null,
  ticketCode: string
}
```

## Ticket Types

| Type | Color | Count |
|------|-------|-------|
| VIP | Gold (#FFD700) | 50 |
| Early Bird | Green (#4CAF50) | 150 |
| Regular | Blue (#2196F3) | 250 |
| Student | Purple (#9C27B0) | 100 |

**Total capacity: 550 guests**

## Tips

- The server simulates real check-ins every 2-5 seconds
- WebSocket connection provides real-time updates
- The server has some quirks — observe the behavior and handle appropriately
- Use the ticket type colors for visual distinction
- You can use AI tools, look things up, whatever helps you work
- During the interview, you'll be asked to explain your design decisions

## Questions?

Ask your interviewer if anything is unclear. Good luck!

# Draft Sync POC

Real-time draft synchronization across web and mobile apps using Socket.IO and Redis.

## Overview

This proof-of-concept demonstrates multi-device draft syncing where:
- Users can compose messages across multiple conversations
- Drafts persist when switching conversations
- Drafts sync in real-time across all connected devices
- Drafts are stored in Redis with 24-hour TTL

```
┌─────────────┐     Socket.IO     ┌─────────────┐     Redis     ┌─────────────┐
│   Next.js   │◄─────────────────►│   Server    │◄─────────────►│   Upstash   │
│   Web App   │                   │  (Node.js)  │               │   Redis     │
└─────────────┘                   └─────────────┘               └─────────────┘
                                        ▲
┌─────────────┐     Socket.IO           │
│    Expo     │◄────────────────────────┘
│  Mobile App │
└─────────────┘
```

## Project Structure

```
draft-sync-poc/
├── server/          # Socket.IO backend
│   ├── index.js     # Express + Socket.IO server
│   ├── socket.js    # Socket event handlers
│   ├── drafts.js    # Draft CRUD operations
│   └── redis.js     # Upstash Redis client
├── web/             # Next.js 16 frontend
│   ├── app/         # App Router pages
│   ├── hooks/       # useSocket, useDrafts
│   ├── components/  # UI components
│   └── lib/         # Socket singleton
└── mobile/          # Expo SDK 54 app
    ├── app/         # Expo Router screens
    ├── hooks/       # useSocket, useDrafts
    └── lib/         # Socket singleton
```

## Quick Start

### Prerequisites

- Node.js 20+
- Redis instance (Upstash recommended)
- Expo Go app (for mobile testing)

### 1. Server Setup

```bash
cd server
npm install
```

Create `.env` file:
```env
UPSTASH_REDIS_REST_URL=your_url_here
UPSTASH_REDIS_REST_TOKEN=your_token_here
```

Start the server:
```bash
npm start
# Server runs on http://localhost:3001
```

### 2. Web App Setup

```bash
cd web
npm install
npm run dev
# Opens at http://localhost:3000
```

### 3. Mobile App Setup

```bash
cd mobile
npm install
npx expo start
```

> **Important:** Update `mobile/lib/socket.ts` with your machine's IP for physical device testing:
> ```ts
> const SOCKET_URL = "http://YOUR_IP:3001";
> ```

## Socket Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `draft:bootstrap` | Server → Client | `{ [conversationId]: { text, updatedAt } }` | All drafts on connect |
| `draft:update` | Client → Server | `{ conversationId, text }` | Save/update a draft |
| `draft:sync` | Server → Client | `{ conversationId, text }` | Sync to other devices |
| `draft:clear` | Client → Server | `{ conversationId }` | Delete a draft |
| `draft:reconcile` | Client → Server | `{ drafts: { [id]: { text, updatedAt } } }` | Reconcile local drafts on reconnect |
| `draft:reconciled` | Server → Client | `{ [conversationId]: { text, updatedAt } }` | Resolved drafts after reconciliation |

## Draft Lifecycle

```
1. User types in conversation
   └─► Local state updates immediately
   └─► Debounce (500ms) then emit draft:update

2. Server receives draft:update
   └─► Compare timestamps for conflict resolution
   └─► Save to Redis with 24h TTL
   └─► Broadcast draft:sync to other devices

3. Other devices receive draft:sync
   └─► Update if remote is newer than local

4. User sends message
   └─► Emit draft:clear
   └─► Server deletes from Redis
   └─► Broadcast empty sync to other devices

5. User reconnects (offline support)
   └─► Client sends draft:reconcile with local drafts
   └─► Server compares timestamps, keeps newest
   └─► Server responds with draft:reconciled
```

## Key Features

- **Debounced Updates**: 500ms debounce prevents excessive server calls
- **Conflict Resolution**: Timestamps ensure newer drafts win
- **Multi-Device Sync**: Changes sync across all connected devices
- **Offline Support**: Local state persists, syncs on reconnect
- **TTL Expiration**: Drafts auto-expire after 24 hours

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express, Socket.IO |
| Database | Upstash Redis |
| Web Frontend | Next.js 16, React 19, Tailwind CSS, shadcn/ui |
| Mobile | Expo SDK 54, React Native |

## Testing Multi-Device Sync

1. Start the server
2. Open web app in two browser tabs
3. Type in one tab → watch it sync to the other
4. Open mobile app → drafts sync there too

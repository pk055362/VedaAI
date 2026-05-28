# VedaAI — AI Assessment Creator

A production-ready full-stack application that generates professional question papers from uploaded study material using Google Gemini AI.

---

## Features

- Upload PDF, DOCX, or TXT study material
- Configure question types, counts, and marks
- AI-powered question generation via Gemini 1.5 Flash
- Real-time generation progress via Socket.IO
- Beautiful exam-paper layout with sections and difficulty badges
- Print / Download PDF
- Assignment history dashboard

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Zustand, React Hook Form + Zod |
| Backend | Express.js, TypeScript, MongoDB, BullMQ, Socket.IO |
| AI | Google Gemini 1.5 Flash |
| Queue | BullMQ + Redis |

---

## Project Structure

```
VedaAI4/
├── client/          # Next.js frontend
└── server/          # Express backend
```

---

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Redis (local or Upstash)
- Google Gemini API key → https://aistudio.google.com/app/apikey

---

### 1. Clone & install

```bash
# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

---

### 2. Configure environment variables

**Server:**
```bash
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vedaai
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=your_key_here
CLIENT_URL=http://localhost:3000
```

**Client:**
```bash
cp client/.env.example client/.env.local
```

`client/.env.local` (defaults work for local):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

### 3. Start services

**MongoDB** (if local):
```bash
mongod
```

**Redis** (if local):
```bash
redis-server
```

**Backend:**
```bash
cd server && npm run dev
```

**Frontend:**
```bash
cd client && npm run dev
```

Open http://localhost:3000

---

## Application Flow

```
Upload File (PDF/DOCX/TXT)
  → Extract Text (pdf-parse / mammoth)
  → Clean & Truncate Text
  → Create Assignment in MongoDB
  → Add BullMQ Job
  → Worker Calls Gemini 1.5 Flash
  → Parse Structured JSON
  → Store GeneratedPaper in MongoDB
  → Socket.IO Progress Events → Frontend
  → Auto-redirect to Paper Page
  → Render Exam Paper UI
```

---

## Socket.IO Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `join:assignment` | Client → Server | `assignmentId` |
| `generation:progress` | Server → Client | `{ progress, message }` |
| `generation:completed` | Server → Client | `{ paperId, assignmentId }` |
| `generation:failed` | Server → Client | `{ error, assignmentId }` |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/assignments` | Upload file + create assignment + queue job |
| `GET` | `/api/assignments` | List all assignments |
| `GET` | `/api/assignments/:id` | Get assignment details |
| `GET` | `/api/papers/:id` | Get generated paper |
| `GET` | `/api/papers/assignment/:id` | Get paper by assignment ID |

---

## Deployment

### Frontend → Vercel

```bash
cd client
vercel deploy
```

Set environment variables in Vercel dashboard:
- `NEXT_PUBLIC_API_URL=https://your-api.render.com/api`
- `NEXT_PUBLIC_SOCKET_URL=https://your-api.render.com`

### Backend → Render / Railway

Set environment variables:
- `MONGODB_URI` → MongoDB Atlas connection string
- `REDIS_URL` → Upstash Redis URL
- `GEMINI_API_KEY` → Your Gemini API key
- `CLIENT_URL` → Your Vercel frontend URL
- `PORT` → 5000

### Database → MongoDB Atlas

Free tier M0 works fine. Get connection string from Atlas dashboard.

### Redis → Upstash

Free tier works. Use the Redis REST URL in `REDIS_URL`.

---

## Gemini Integration

The worker builds a structured prompt containing:
1. Extracted text from the uploaded file
2. Question configuration (types, counts, marks)
3. Additional instructions from the teacher

Gemini is instructed to return **strict JSON only** with `responseMimeType: 'application/json'`.

The JSON is validated, stored in MongoDB, and rendered as a polished exam paper.

---

## License

MIT

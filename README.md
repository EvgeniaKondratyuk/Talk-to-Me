# Talk to Me — Backend

**Talk to Me** is a small, friendly mobile app for emotional first aid: a safe, warm, multilingual space where people can write about what they feel (anonymously if they wish), get gentle support in real time, and find calming exercises and helplines.

> *"It's okay. You are not alone. Let's take a breath and find your ground again."*

⚠️ **Talk to Me is not therapy** and not a replacement for professional help or emergency services.

This repository contains the **backend** of the project: the API server that powers the chat, plus a minimal React client used to test it. The full mobile front end is developed separately.

---

## Status

Work in progress.

| Part | Status |
|------|--------|
| Express server + Socket.io real-time chat | ✅ Working |
| AI replies via Claude API (empathetic system prompt) | ✅ Working |
| Crisis / distress / off-topic detection | ✅ Working (English keywords) |
| Save location endpoint (for local helplines) | ✅ Basic (not yet stored in DB) |
| MongoDB connection + User / Chat models | ✅ Set up |
| Test client (Location, Home, Chat screens) | ✅ Working |
| Authentication (register / login with JWT) | 🔧 Placeholder |
| Journal, Resources, Crisis, Parental, Admin routes | 🔧 Empty files, to be built |
| Payments (Stripe), SMS (Twilio), Email | 🔧 Not implemented |
| Rate limiting | 🔧 Not implemented |
| Multilingual keyword detection | 🔧 English only |

---

## Project structure

```
Talk-to-Me/
├── server/                 # Backend API (Node.js, Express, Socket.io, MongoDB)
│   ├── index.js            # Entry point: Express app + Socket.io chat
│   ├── config/             # Database, Stripe, Twilio clients
│   ├── controllers/        # Request handlers (chatController = chat logic)
│   ├── middleware/         # contentFilter (crisis/sensitive detection), auth (JWT)
│   ├── models/             # Mongoose schemas (User, Chat, ...)
│   ├── routes/             # /api/auth, /api/chat, /api/save-location
│   ├── services/           # aiService (Claude API), testAI
│   ├── utils/              # Password hashing, validators, logger
│   └── .env.example        # Template for server environment variables
└── client/                 # Minimal React test client (Create React App)
    ├── src/screens/        # Location, Home, Chat screens
    └── .env.example        # Template for client environment variables
```

---

## Getting started

### Requirements
- Node.js 18 or newer
- A MongoDB database (local or MongoDB Atlas)
- An Anthropic API key (Claude)

### 1. Server

```bash
cd server
npm install
cp .env.example .env      # then fill in your own values
npm run dev               # or: npm start
```

The server runs on `http://localhost:5001` by default.

To check that the Claude API key works:

```bash
node services/testAI.js
```

### 2. Client (test front end)

```bash
cd client
npm install
cp .env.example .env      # set REACT_APP_SERVER_URL if the server isn't on localhost:5001
npm start
```

Opens at `http://localhost:3000`.

---

## Environment variables

Real values go in `.env` files, which are **git-ignored and must never be committed**. See `server/.env.example` and `client/.env.example`.

**Server**

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | yes | MongoDB connection string |
| `ANTHROPIC_API_KEY` | yes | Claude API key |
| `CLIENT_URL` | yes | Front-end URL allowed to call the API (default `http://localhost:3000`) |
| `PORT` | no | Server port (default `5001`) |
| `JWT_SECRET` | for auth | Secret used to sign login tokens |
| `AI_MODEL_PRIMARY` | no | Claude model (default `claude-haiku-4-5`) |
| `AI_MAX_TOKENS` | no | Max reply length (default `500`) |
| `TWILIO_*`, `STRIPE_*`, `EMAIL_*` | no | For future SMS, payment and email features |

**Client**

| Variable | Description |
|----------|-------------|
| `REACT_APP_SERVER_URL` | Backend URL (default `http://localhost:5001`) |
| `REACT_APP_GOOGLE_MAPS_API_KEY` | Optional. Built into public JavaScript: restrict it to your domains |

---

## API

### REST

**`POST /api/chat`**

```json
{ "message": "I feel really alone today", "history": [], "language": "en" }
```

`history` is a list of earlier messages, as `{ "sender": "user" | "bot", "text": "..." }` or `{ "role": "user" | "assistant", "content": "..." }`.

Response:

```json
{ "success": true, "message": "That sounds really hard...", "filtered": false, "matchedTopics": [] }
```

If a crisis is detected, the response has `"type": "crisis"` and a fixed safety message (the AI is not called).

**`POST /api/save-location`**

```json
{ "location": { "lat": 59.33, "lng": 18.06 } }
```

Used to show local helplines. The server does not log the user's IP address or coordinates.

**`POST /api/auth/register`, `POST /api/auth/login`** — placeholders for now.

### Socket.io

The client emits `message`:

```js
socket.emit('message', { userMessage: 'Hi', chatHistory: [...], language: 'en' });
```

and receives `response`, with the reply in `text`:

```js
socket.on('response', (data) => console.log(data.text));
```

---

## How the safety filter works

Every message passes through `server/middleware/contentFilter.js` before it reaches the AI. Matching is on whole words and phrases.

1. **Crisis** (clear signs of suicide or self-harm): the user immediately gets a fixed message urging them to contact emergency services or a crisis line. The AI is not called.
2. **Distress** (for example "hopeless", "can't take it"): the AI replies with extra warmth and gently mentions talking to someone they trust or a helpline.
3. **Off-topic / sensitive** (coding, news, explicit content and so on): the AI stays in "safe mode" and only responds to the person's feelings.
4. **Everything else**: a normal, empathetic reply.

The AI is instructed to listen, validate and reflect: short replies, no diagnoses, no medical advice.

---

## Security and privacy

- No API keys or personal data are stored in this repository. Keep all secrets in `.env`.
- CORS and Socket.io accept requests only from `CLIENT_URL`.
- Messages are limited in length. In production, internal error details are hidden.
- If a key is ever exposed, rotate it immediately in the provider's dashboard.

---

## Tech stack

Node.js · Express 5 · Socket.io · MongoDB / Mongoose · Anthropic Claude API · React 18 (test client)

---

*Talk to Me offers emotional first aid, not therapy. If you are in danger, contact your local emergency number.*

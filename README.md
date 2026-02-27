# Real-Time Chat Application

A full-stack, real-time one-on-one chat application built with **Next.js**, **Convex**, **Clerk**, and **Tailwind CSS / shadcn/ui**.

> Built for the **Tars Full Stack Engineer Internship Coding Challenge 2026**.

---

## Features

| # | Feature | Description |
|---|---------|-------------|
| 1 | **User Authentication** | Sign up / sign in via Clerk (email, Google, GitHub, etc.) |
| 2 | **User Discovery & Search** | Search registered users by name to start a conversation |
| 3 | **One-on-One Messaging** | Send and receive text messages in real time |
| 4 | **Real-Time Updates** | Messages, typing indicators, and online status update instantly via Convex reactive queries — no polling or manual WebSocket code |
| 5 | **Typing Indicators** | Animated "..." indicator appears when the other user is typing (auto-clears after 2 s of inactivity) |
| 6 | **Online/Offline Status** | Green dot = online, gray dot = offline; powered by a heartbeat that runs every 30 s |
| 7 | **Unread Message Counts** | Badge on each conversation showing the number of unread messages |
| 8 | **Smart Auto-Scroll** | Automatically scrolls to new messages only when the user is already at the bottom; shows a "New messages ↓" button otherwise |
| 9 | **Message Deletion** | Soft-delete your own messages (shows "This message was deleted" to both sides) |
| 10 | **Conversation List** | Sidebar sorted by most-recent message, with last-message preview, timestamps, and unread badges |
| 11 | **Responsive Design** | Mobile-first layout — sidebar and chat area toggle on small screens |
| 12 | **Loading & Empty States** | Skeleton loaders during data fetch; contextual empty-state illustrations |
| 13 | **Error Handling** | Optimistic UI with error display and retry capability on failed sends |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, React 19, TypeScript) |
| **Backend & Database** | [Convex](https://convex.dev/) — serverless functions + real-time document database |
| **Authentication** | [Clerk](https://clerk.com/) — managed auth with JWT integration into Convex |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) component library |
| **Icons** | [Lucide React](https://lucide.dev/) |

---

## Project Structure

```
chat-app/
├── convex/                          # Convex backend
│   ├── schema.ts                    # Database schema (5 tables)
│   ├── users.ts                     # User queries & mutations
│   ├── conversations.ts            # Conversation queries & mutations
│   ├── messages.ts                  # Message, typing, read-status functions
│   ├── auth.config.ts               # Clerk ↔ Convex auth config
│   └── _generated/                  # Auto-generated types & API bindings
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Root layout (providers)
│   │   ├── page.tsx                 # Main chat page
│   │   ├── sign-in/[[...sign-in]]/ # Clerk sign-in
│   │   └── sign-up/[[...sign-up]]/ # Clerk sign-up
│   ├── components/chat/
│   │   ├── chat-layout.tsx          # Top-level layout (sidebar + chat)
│   │   ├── sidebar.tsx              # Conversation list & user search
│   │   ├── chat-area.tsx            # Active conversation view
│   │   ├── message-list.tsx         # Real-time message stream
│   │   ├── message-bubble.tsx       # Single message (own/other styling, delete)
│   │   ├── message-input.tsx        # Text input with typing trigger
│   │   ├── user-search.tsx          # Search users to start chat
│   │   ├── conversation-item.tsx    # Sidebar conversation row
│   │   ├── typing-indicator.tsx     # Animated dots
│   │   ├── online-indicator.tsx     # Green/gray status dot
│   │   └── empty-state.tsx          # Placeholder states
│   ├── hooks/
│   │   └── use-auto-scroll.ts       # Smart scroll hook
│   ├── lib/
│   │   └── format-time.ts           # Timestamp helpers
│   ├── providers/
│   │   └── convex-client-provider.tsx  # Convex + Clerk provider
│   └── middleware.ts                # Clerk route protection
├── .env.local                       # Environment variables
├── package.json
└── tsconfig.json
```

---

## Database Schema (Convex)

| Table | Key Fields | Purpose |
|-------|-----------|---------|
| `users` | clerkId, name, email, imageUrl, isOnline, lastSeen | Synced from Clerk on login |
| `conversations` | participantOne, participantTwo, lastMessageTime | One-on-one chat threads |
| `messages` | conversationId, senderId, content, isDeleted, createdAt | Chat messages (soft-delete) |
| `typingIndicators` | conversationId, userId, isTyping, lastTyped | Real-time typing status |
| `readStatus` | conversationId, userId, lastReadTime | Tracks last-read time per user per conversation |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- A [Convex](https://convex.dev/) account (free tier)
- A [Clerk](https://clerk.com/) account (free tier)

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/chat-app.git
cd chat-app
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```env
# Convex
NEXT_PUBLIC_CONVEX_URL=<your-convex-deployment-url>
CONVEX_DEPLOYMENT=<your-convex-deployment-name>

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>
CLERK_SECRET_KEY=<your-clerk-secret-key>
CLERK_JWT_ISSUER_DOMAIN=<your-clerk-issuer-domain>

# Clerk routes
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

### 3. Configure Clerk in Convex

In `convex/auth.config.ts`, set your Clerk domain:

```ts
const authConfig = {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
};
export default authConfig;
```

Then set the `CLERK_JWT_ISSUER_DOMAIN` environment variable in your **Convex dashboard** → Settings → Environment Variables.

### 4. Run the development servers

```bash
npm run dev
```

This starts **Next.js** and **Convex dev** in parallel. Open [http://localhost:3000](http://localhost:3000).

---

## Deployment

### Backend — Convex (hosted)

Convex is a fully managed backend. Deploy with:

```bash
npx convex deploy
```

Set the same environment variables (`CLERK_JWT_ISSUER_DOMAIN`) in your Convex production deployment via the [Convex Dashboard](https://dashboard.convex.dev/).

### Frontend — Vercel

1. Push your code to GitHub.
2. Go to [vercel.com](https://vercel.com/) → **Add New Project** → import the repo.
3. Set **Framework Preset** to **Next.js**.
4. Add these environment variables in Vercel:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_CONVEX_URL` | Your Convex **production** URL |
| `CONVEX_DEPLOYMENT` | Your Convex production deployment name |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |

5. Click **Deploy**.
6. In your [Clerk Dashboard](https://dashboard.clerk.com/), add the Vercel production URL to **Allowed Origins**.

> **Note:** There is no Express/Node server to deploy on Render. Convex hosts the entire backend (database + serverless functions + real-time subscriptions).

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js + Convex dev servers in parallel |
| `npm run dev:next` | Start only the Next.js dev server |
| `npm run dev:convex` | Start only the Convex dev watcher |
| `npm run build` | Production build (Next.js) |
| `npm run lint` | Run ESLint |
| `npx convex deploy` | Deploy Convex functions & schema to production |

---

## How Convex Works (vs Express + MongoDB)

| | Convex | Express + MongoDB |
|---|---|---|
| **Database** | Built-in document DB with typed schema | Separate MongoDB Atlas cluster |
| **API** | Write `query` / `mutation` / `action` functions → auto-exposed | Manually define routes, controllers, middleware |
| **Real-time** | Automatic — `useQuery()` re-renders on data change | Build WebSockets / Socket.io yourself |
| **Auth** | Plug-in Clerk/Auth0 via config file | Manual JWT middleware |
| **Types** | End-to-end (schema → functions → client) | Separate type definitions |
| **Deploy** | `npx convex deploy` (fully managed) | Deploy server to Render/Railway + manage DB |

---

## License

MIT

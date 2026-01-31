# Authentication & Security Documentation

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup Guide](#setup-guide)
4. [Database Schema](#database-schema)
5. [Backend Implementation](#backend-implementation)
6. [Frontend Implementation](#frontend-implementation)
7. [API Reference](#api-reference)
8. [Security Considerations](#security-considerations)
9. [Testing Guide](#testing-guide)
10. [Troubleshooting](#troubleshooting)

---

## Overview

Jarvis uses **Supabase Auth** for user authentication, providing:

- **Email/Password authentication** with email verification
- **OAuth providers** (Google, GitHub)
- **JWT-based session management**
- **Row Level Security (RLS)** for data isolation
- **Audit logging** for security compliance

### Key Features

| Feature | Description |
|---------|-------------|
| User Registration | Email/password + OAuth (Google, GitHub) |
| Session Management | JWT tokens with automatic refresh |
| Data Isolation | RLS policies ensure users only access their own data |
| Socket Authentication | WebSocket connections require valid JWT |
| Audit Logging | All sensitive actions are logged |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Frontend (Next.js)                          │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │ Auth Pages   │  │ Auth Store   │  │ Auth Provider│  │  Middleware  │ │
│  │ /login       │  │ (Zustand)    │  │ (React)      │  │ (Next.js)    │ │
│  │ /register    │  │              │  │              │  │              │ │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘ │
│         │                 │                 │                 │         │
│         └─────────────────┴─────────────────┴─────────────────┘         │
│                                    │                                     │
│                         ┌──────────▼──────────┐                         │
│                         │  Supabase Client    │                         │
│                         │  (Browser/Server)   │                         │
│                         └──────────┬──────────┘                         │
└────────────────────────────────────┼────────────────────────────────────┘
                                     │
                              JWT Token
                                     │
┌────────────────────────────────────┼────────────────────────────────────┐
│                          Backend (Express + Socket.io)                   │
├────────────────────────────────────┼────────────────────────────────────┤
│                         ┌──────────▼──────────┐                         │
│                         │   Auth Middleware   │                         │
│                         │  (JWT Verification) │                         │
│                         └──────────┬──────────┘                         │
│                                    │                                     │
│    ┌───────────────────────────────┼───────────────────────────────┐    │
│    │                               │                               │    │
│    ▼                               ▼                               ▼    │
│ ┌──────────────┐          ┌──────────────┐          ┌──────────────┐   │
│ │ REST Routes  │          │  Socket.io   │          │   Services   │   │
│ │ (Protected)  │          │  (Auth'd)    │          │ (User-aware) │   │
│ └──────────────┘          └──────────────┘          └──────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Supabase (PostgreSQL)                          │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  auth.users  │  │ user_profiles│  │  embeddings  │  │  audit_logs  │ │
│  │  (Supabase)  │  │    (RLS)     │  │    (RLS)     │  │    (RLS)     │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### Authentication Flow

```
1. User visits /login or /register
2. User authenticates via email/password or OAuth
3. Supabase returns JWT access token + refresh token
4. Frontend stores session in cookies (via @supabase/ssr)
5. Auth Provider updates Zustand auth store
6. Socket.io connects with JWT in handshake
7. Backend verifies JWT and attaches user to socket/request
8. All subsequent requests include user context
```

---

## Setup Guide

### Prerequisites

- Supabase project with Auth enabled
- Node.js 20.x LTS
- npm or yarn

### 1. Supabase Configuration

#### Get Your Credentials

1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **API**
3. Copy the following values:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_KEY`
4. Navigate to **Settings** → **API** → **JWT Settings**
5. Copy the `JWT Secret` → `SUPABASE_JWT_SECRET`

#### Enable OAuth Providers (Optional)

1. Go to **Authentication** → **Providers**
2. Enable Google and/or GitHub
3. Configure OAuth credentials from respective platforms

### 2. Run Database Migrations

Execute these migrations in order in the **Supabase SQL Editor**:

```bash
# Located in backend/migrations/
1. 002_add_user_auth_and_rls.sql
2. 003_create_user_profiles.sql
3. 004_create_audit_logs.sql
```

### 3. Backend Environment Variables

Create/update `backend/.env`:

```env
# Existing variables...

# Supabase (pgvector & Auth)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=eyJ...your-service-key...
SUPABASE_ANON_KEY=eyJ...your-anon-key...
SUPABASE_JWT_SECRET=your-jwt-secret-from-dashboard
```

### 4. Frontend Environment Variables

Create/update `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001

# Supabase Auth
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your-anon-key...
```

### 5. Install Dependencies

```bash
# Backend (already installed)
cd backend && npm install jsonwebtoken
npm install -D @types/jsonwebtoken

# Frontend (already installed)
cd frontend && npm install @supabase/supabase-js @supabase/ssr
```

### 6. Start the Application

```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

### 7. Verify Setup

1. Navigate to `http://localhost:3000`
2. You should be redirected to `/login`
3. Create an account or sign in
4. After login, you should be redirected to `/`
5. Check browser console for "Socket connected" message

---

## Database Schema

### Tables Overview

```sql
-- Supabase managed
auth.users              -- User accounts (managed by Supabase Auth)

-- Application tables
public.user_profiles    -- Extended user data
public.embeddings       -- RAG vector embeddings (user-scoped)
public.audit_logs       -- Security audit trail
```

### Migration 1: User Auth & RLS for Embeddings

**File:** `backend/migrations/002_add_user_auth_and_rls.sql`

```sql
-- Add user_id to embeddings
ALTER TABLE embeddings
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update unique constraint (now per-user)
ALTER TABLE embeddings ADD CONSTRAINT embeddings_user_source_unique
  UNIQUE(user_id, source_type, source_id);

-- Enable RLS
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;

-- Users can only access their own embeddings
CREATE POLICY "Users can CRUD own embeddings" ON embeddings
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Service role bypasses RLS
CREATE POLICY "Service role bypass" ON embeddings
  FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```

### Migration 2: User Profiles

**File:** `backend/migrations/003_create_user_profiles.sql`

```sql
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  voice_preferences JSONB DEFAULT '{"voiceId": "pNInz6obpgDQGcFmaJgB"}',
  notification_preferences JSONB DEFAULT '{"proactiveAlerts": true}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Migration 3: Audit Logs

**File:** `backend/migrations/004_create_audit_logs.sql`

```sql
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,          -- e.g., 'voice.transcribe', 'tool.execute'
  resource_type TEXT NOT NULL,   -- e.g., 'voice', 'tool', 'socket'
  resource_id TEXT,              -- Optional identifier
  metadata JSONB DEFAULT '{}',   -- Additional context
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users can view their own audit logs
CREATE POLICY "Users can view own audit logs" ON audit_logs
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
```

### Updated match_context Function

```sql
CREATE OR REPLACE FUNCTION match_context(
  query_embedding vector(1536),
  p_user_id UUID DEFAULT NULL,        -- NEW: Filter by user
  p_source_types TEXT[] DEFAULT NULL,
  p_priority TEXT[] DEFAULT NULL,
  p_date_from TIMESTAMPTZ DEFAULT NULL,
  p_date_to TIMESTAMPTZ DEFAULT NULL,
  p_is_important BOOLEAN DEFAULT NULL,
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 3
)
RETURNS TABLE (...)
```

---

## Backend Implementation

### Directory Structure

```
backend/src/
├── services/
│   └── auth/
│       ├── auth.service.ts    # JWT verification, audit logging
│       └── index.ts           # Barrel export
├── api/
│   └── middlewares/
│       ├── authMiddleware.ts  # REST auth middleware
│       └── index.ts           # Updated exports
├── socket/
│   ├── index.ts               # Socket.io auth middleware
│   └── handlers/
│       ├── voice.handler.ts   # Uses socket.user.id
│       ├── connection.handler.ts
│       └── tool.handler.ts
└── config/
    └── env.ts                 # New env vars
```

### Auth Service

**File:** `backend/src/services/auth/auth.service.ts`

```typescript
import jwt from 'jsonwebtoken';

class AuthService {
  // Verify JWT and return payload
  verifyToken(token: string): JWTPayload {
    return jwt.verify(token, this.jwtSecret, {
      algorithms: ['HS256'],
    }) as JWTPayload;
  }

  // Extract bearer token from header
  extractBearerToken(authHeader: string | undefined): string | null {
    if (!authHeader?.startsWith('Bearer ')) return null;
    return authHeader.substring(7);
  }

  // Create audit log entry
  async createAuditLog(entry: AuditLogEntry): Promise<void> {
    await this.supabase.rpc('create_audit_log', { ... });
  }

  // Get user profile
  async getUserProfile(userId: string): Promise<UserProfile | null> { ... }

  // Update user profile
  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<boolean> { ... }
}

export const authService = new AuthService();
```

### REST Auth Middleware

**File:** `backend/src/api/middlewares/authMiddleware.ts`

```typescript
// Requires valid JWT - returns 401 if invalid
export async function authMiddleware(req, res, next) {
  try {
    const user = authService.verifyAndGetUser(req.headers.authorization);
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, error: 'Unauthorized' });
  }
}

// Optional auth - continues without user if no token
export async function optionalAuthMiddleware(req, res, next) {
  // If token present, validate it
  // If no token, continue without user
}

// Helper to get user ID from request
export function getUserId(req: Request): string | undefined {
  return req.user?.id;
}
```

### Socket.io Authentication

**File:** `backend/src/socket/index.ts`

```typescript
// Extended socket type with user
export interface AuthenticatedSocket extends Socket {
  user: AuthUser;
}

io.use((socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    // Dev mode: allow with default user
    // Prod mode: reject
    return next(new Error('Authentication required'));
  }

  try {
    const payload = authService.verifyToken(token);
    (socket as AuthenticatedSocket).user = {
      id: payload.sub,
      email: payload.email,
    };
    next();
  } catch (error) {
    next(new Error('Invalid authentication token'));
  }
});
```

### Voice Handler with User Context

**File:** `backend/src/socket/handlers/voice.handler.ts`

```typescript
export function registerVoiceHandlers(_io: Server, socket: AuthenticatedSocket) {
  const userId = socket.user.id;

  // Set user ID on agent service
  agentService.setUserId(userId);

  socket.on('voice:end', async () => {
    // Transcribe audio
    const transcript = await sttService.transcribe(audioBuffer);

    // Audit log
    authService.createAuditLog({
      userId,
      action: 'voice.transcribe',
      resourceType: 'voice',
      metadata: { transcriptLength: transcript.length },
    });

    // Process with user context
    const result = await agentService.processMessage(transcript, context);
  });
}
```

### User-Aware Vector Store

**File:** `backend/src/services/rag/vectorStore.service.ts`

```typescript
async search(embedding: number[], filters: SearchFilters): Promise<RetrievedContext[]> {
  const { data } = await this.client.rpc('match_context', {
    query_embedding: embedding,
    p_user_id: filters.userId,  // Filter by user
    // ... other filters
  });
  return data;
}

async upsert(record: EmbeddingUpsert): Promise<void> {
  await this.client.from('embeddings').upsert({
    user_id: record.userId,  // Associate with user
    // ... other fields
  }, {
    onConflict: 'user_id,source_type,source_id',
  });
}
```

---

## Frontend Implementation

### Directory Structure

```
frontend/src/
├── lib/
│   └── supabase/
│       ├── client.ts          # Browser client
│       ├── server.ts          # Server client
│       ├── middleware.ts      # Session update
│       └── index.ts
├── stores/
│   └── authStore.ts           # Zustand auth state
├── components/
│   └── providers/
│       └── AuthProvider.tsx   # Auth state listener
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx         # Auth pages layout
│   │   ├── login/page.tsx     # Login page
│   │   └── register/page.tsx  # Register page
│   ├── auth/
│   │   └── callback/route.ts  # OAuth callback
│   └── layout.tsx             # Root layout with AuthProvider
├── middleware.ts              # Route protection
└── config/
    └── env.ts                 # Supabase env vars
```

### Supabase Client (Browser)

**File:** `frontend/src/lib/supabase/client.ts`

```typescript
'use client';

import { createBrowserClient } from '@supabase/ssr';
import { env } from '@/config/env';

export function createClient() {
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// Singleton instance
let supabaseInstance: ReturnType<typeof createClient> | null = null;

export function getSupabase() {
  if (!supabaseInstance) {
    supabaseInstance = createClient();
  }
  return supabaseInstance;
}
```

### Auth Store (Zustand)

**File:** `frontend/src/stores/authStore.ts`

```typescript
interface AuthStoreState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthStoreActions {
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    subscribeWithSelector((set) => ({
      user: null,
      session: null,
      isAuthenticated: false,
      isLoading: true,

      setSession: (session) => set({
        session,
        user: session?.user ?? null,
        isAuthenticated: !!session,
      }),

      signOut: () => set({
        user: null,
        session: null,
        isAuthenticated: false,
      }),
    }))
  )
);

// Selectors
export const selectUser = (state: AuthStore) => state.user;
export const selectIsAuthenticated = (state: AuthStore) => state.isAuthenticated;
export const selectAccessToken = (state: AuthStore) => state.session?.access_token;
```

### Auth Provider

**File:** `frontend/src/components/providers/AuthProvider.tsx`

```typescript
'use client';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setSession, setLoading, signOut } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const supabase = getSupabase();

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);

        if (event === 'SIGNED_OUT') {
          signOut();
          router.push('/login');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return <>{children}</>;
}
```

### Route Protection Middleware

**File:** `frontend/src/middleware.ts`

```typescript
import { updateSession } from '@/lib/supabase/middleware';

const protectedRoutes = ['/'];
const authRoutes = ['/login', '/register'];

export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const isAuthenticated = !!user;
  const { pathname } = request.nextUrl;

  // Redirect authenticated users away from auth pages
  if (isAuthenticated && authRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Redirect unauthenticated users to login
  if (!isAuthenticated && protectedRoutes.some(r => pathname.startsWith(r))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return response;
}
```

### Authenticated Socket Connection

**File:** `frontend/src/lib/socket/socketClient.ts`

```typescript
export async function connectSocket(): Promise<TypedSocket | null> {
  const supabase = getSupabase();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.access_token) {
    console.warn('No session available for socket authentication');
    return null;
  }

  socket = io(env.NEXT_PUBLIC_SOCKET_URL, {
    auth: { token: session.access_token },
    // ... other options
  });

  // Handle auth errors
  socket.on('connect_error', (error) => {
    if (error.message.includes('Authentication')) {
      refreshSocketAuth();
    }
  });

  socket.connect();
  return socket;
}

// Refresh token if expired
async function refreshSocketAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token && socket) {
    socket.auth = { token: session.access_token };
    socket.connect();
  }
}
```

### useSocket Hook Updates

**File:** `frontend/src/hooks/useSocket.ts`

```typescript
export function useSocket() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    // Don't connect until auth is loaded and user is authenticated
    if (isAuthLoading || !isAuthenticated) {
      return;
    }

    const initSocket = async () => {
      const socket = await connectSocket();
      if (!socket) return;

      socket.on('connect', () => setConnected(true));
      socket.on('disconnect', () => setConnected(false));
      // ... other handlers
    };

    initSocket();

    return () => disconnectSocket();
  }, [isAuthenticated, isAuthLoading]);
}
```

---

## API Reference

### REST Endpoints

#### Protected Routes (require `authMiddleware`)

```typescript
// Example usage
router.post('/api/voice/transcribe', authMiddleware, voiceController.transcribe);
```

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/health` | GET | No | Health check |
| `/api/voice/transcribe` | POST | Yes | Transcribe audio |
| `/api/voice/synthesize` | POST | Yes | Synthesize speech |

### Socket Events

#### Authentication

```typescript
// Client connects with auth token
const socket = io(url, {
  auth: { token: 'jwt-token-here' }
});

// Server validates and attaches user
io.use((socket, next) => {
  const payload = authService.verifyToken(socket.handshake.auth.token);
  socket.user = { id: payload.sub, email: payload.email };
  next();
});
```

#### Error Events

```typescript
// Authentication failure
socket.on('connect_error', (error) => {
  if (error.message === 'Authentication required') {
    // Redirect to login
  }
  if (error.message === 'Invalid authentication token') {
    // Token expired, try refresh
  }
});
```

### Audit Log Actions

| Action | Resource Type | Description |
|--------|---------------|-------------|
| `socket.connect` | `socket` | User connected via WebSocket |
| `socket.disconnect` | `socket` | User disconnected |
| `voice.transcribe` | `voice` | Voice transcription performed |
| `tool.execute` | `tool` | Tool executed |
| `auth.login` | `auth` | User logged in |
| `auth.logout` | `auth` | User logged out |

---

## Security Considerations

### JWT Security

- **Algorithm:** HS256 (symmetric)
- **Expiration:** Managed by Supabase (default 1 hour)
- **Refresh:** Automatic via Supabase client
- **Storage:** HTTP-only cookies (via @supabase/ssr)

### Row Level Security (RLS)

All user data tables have RLS enabled:

```sql
-- Users can only access their own data
CREATE POLICY "Users can CRUD own data" ON table_name
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Service role bypasses RLS for server operations
CREATE POLICY "Service role bypass" ON table_name
  FOR ALL TO service_role
  USING (true);
```

### Development vs Production

| Feature | Development | Production |
|---------|-------------|------------|
| Socket auth bypass | Allowed (with warning) | Disabled |
| CORS | localhost allowed | Strict origin |
| Error details | Verbose | Minimal |

### Best Practices Implemented

1. **No sensitive data in client-side errors**
2. **Rate limiting** per user/IP
3. **Audit logging** for compliance
4. **Secure session cookies** (HTTP-only, SameSite)
5. **Token refresh** before expiration
6. **HTTPS required** in production

---

## Testing Guide

### Manual Testing Checklist

#### Registration Flow
- [ ] Navigate to `/register`
- [ ] Fill in email and password
- [ ] Submit form
- [ ] Check email for verification link
- [ ] Click verification link
- [ ] Verify redirect to `/login`

#### Login Flow
- [ ] Navigate to `/login`
- [ ] Enter credentials
- [ ] Submit form
- [ ] Verify redirect to `/`
- [ ] Check browser console for "Socket connected"

#### OAuth Flow
- [ ] Click "Continue with Google/GitHub"
- [ ] Complete OAuth flow
- [ ] Verify redirect back to app
- [ ] Verify session is established

#### Socket Authentication
- [ ] After login, check Network tab for WebSocket
- [ ] Verify socket connection succeeds
- [ ] Test voice recording/transcription
- [ ] Verify user context in server logs

#### Session Expiry
- [ ] Wait for token expiry (or manually expire in Supabase)
- [ ] Verify automatic token refresh
- [ ] Verify socket reconnection with new token

#### Logout Flow
- [ ] Click logout (if implemented) or clear cookies
- [ ] Verify redirect to `/login`
- [ ] Verify socket disconnection
- [ ] Verify protected routes redirect to login

### Database Verification

```sql
-- Check user profile was created
SELECT * FROM user_profiles WHERE id = 'user-uuid';

-- Check embeddings are user-scoped
SELECT user_id, count(*) FROM embeddings GROUP BY user_id;

-- Check audit logs
SELECT * FROM audit_logs WHERE user_id = 'user-uuid' ORDER BY created_at DESC;
```

---

## Troubleshooting

### Common Issues

#### "Authentication required" on socket connect

**Cause:** No JWT token in socket handshake

**Solution:**
1. Ensure user is logged in
2. Check `useAuthStore` has session
3. Verify `connectSocket()` is called after auth

```typescript
// Debug
const session = useAuthStore((s) => s.session);
console.log('Session:', session?.access_token ? 'Present' : 'Missing');
```

#### "Invalid authentication token"

**Cause:** Token expired or malformed

**Solution:**
1. Refresh the page (triggers token refresh)
2. Check Supabase dashboard for JWT settings
3. Verify `SUPABASE_JWT_SECRET` matches dashboard

#### User data not isolated

**Cause:** RLS not enabled or policy missing

**Solution:**
1. Run all migrations in order
2. Verify RLS is enabled: `ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;`
3. Check policy exists: `SELECT * FROM pg_policies WHERE tablename = 'embeddings';`

#### Socket connects but immediately disconnects

**Cause:** Auth middleware rejecting connection

**Solution:**
1. Check backend logs for error message
2. Verify token is being sent: `socket.handshake.auth.token`
3. Test token manually with jwt.io

#### OAuth callback error

**Cause:** Redirect URL mismatch

**Solution:**
1. Check Supabase Auth settings
2. Ensure callback URL matches: `http://localhost:3000/auth/callback`
3. Add URL to allowed redirect URLs in Supabase

### Debug Mode

Enable verbose logging:

```typescript
// Backend
LOG_LEVEL=debug npm run dev

// Frontend (browser console)
localStorage.setItem('debug', 'socket.io-client:*');
```

### Getting Help

1. Check Supabase Auth docs: https://supabase.com/docs/guides/auth
2. Socket.io auth guide: https://socket.io/docs/v4/middlewares/
3. Next.js middleware: https://nextjs.org/docs/app/building-your-application/routing/middleware

---

## File Reference

### Backend Files

| File | Purpose |
|------|---------|
| `src/config/env.ts` | Environment variable validation |
| `src/services/auth/auth.service.ts` | JWT verification, audit logging |
| `src/api/middlewares/authMiddleware.ts` | REST route protection |
| `src/socket/index.ts` | Socket.io auth middleware |
| `src/socket/handlers/voice.handler.ts` | Voice handler with user context |
| `src/services/rag/vectorStore.service.ts` | User-scoped vector operations |
| `migrations/002_add_user_auth_and_rls.sql` | Embeddings RLS |
| `migrations/003_create_user_profiles.sql` | User profiles table |
| `migrations/004_create_audit_logs.sql` | Audit logs table |

### Frontend Files

| File | Purpose |
|------|---------|
| `src/config/env.ts` | Supabase env vars |
| `src/lib/supabase/client.ts` | Browser Supabase client |
| `src/lib/supabase/server.ts` | Server Supabase client |
| `src/lib/supabase/middleware.ts` | Session update helper |
| `src/stores/authStore.ts` | Zustand auth state |
| `src/components/providers/AuthProvider.tsx` | Auth state listener |
| `src/app/(auth)/login/page.tsx` | Login page |
| `src/app/(auth)/register/page.tsx` | Register page |
| `src/app/auth/callback/route.ts` | OAuth callback |
| `src/middleware.ts` | Route protection |
| `src/lib/socket/socketClient.ts` | Authenticated socket |
| `src/hooks/useSocket.ts` | Socket hook with auth awareness |

---

## Changelog

### v1.0.0 (Initial Implementation)

- Added Supabase Auth integration
- Implemented JWT-based socket authentication
- Added Row Level Security for user data isolation
- Created user profiles with auto-creation trigger
- Implemented comprehensive audit logging
- Added OAuth support (Google, GitHub)
- Created protected routes with middleware
- Updated all services with user context

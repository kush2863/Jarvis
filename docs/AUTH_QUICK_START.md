# Authentication Quick Start Guide

## 5-Minute Setup

### Step 1: Get Supabase Credentials

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project → **Settings** → **API**
3. Copy these values:

| Dashboard Location | Environment Variable |
|-------------------|---------------------|
| Project URL | `SUPABASE_URL` |
| anon public key | `SUPABASE_ANON_KEY` |
| service_role key | `SUPABASE_SERVICE_KEY` |
| JWT Settings → JWT Secret | `SUPABASE_JWT_SECRET` |

### Step 2: Run Database Migrations

In Supabase SQL Editor, run these files in order:

```
backend/migrations/002_add_user_auth_and_rls.sql
backend/migrations/003_create_user_profiles.sql
backend/migrations/004_create_audit_logs.sql
```

### Step 3: Configure Environment Variables

**Backend** (`backend/.env`):
```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
SUPABASE_ANON_KEY=eyJ...
SUPABASE_JWT_SECRET=your-jwt-secret
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### Step 4: Start & Test

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

1. Open http://localhost:3000
2. You'll be redirected to `/login`
3. Create an account
4. After login, socket should connect automatically

---

## Key Files Reference

| What | Where |
|------|-------|
| Auth service | `backend/src/services/auth/auth.service.ts` |
| REST middleware | `backend/src/api/middlewares/authMiddleware.ts` |
| Socket auth | `backend/src/socket/index.ts` |
| Auth store | `frontend/src/stores/authStore.ts` |
| Auth provider | `frontend/src/components/providers/AuthProvider.tsx` |
| Route protection | `frontend/src/middleware.ts` |
| Login page | `frontend/src/app/(auth)/login/page.tsx` |

---

## Common Commands

```bash
# Check if migrations ran
# In Supabase SQL Editor:
SELECT * FROM user_profiles LIMIT 1;
SELECT * FROM audit_logs LIMIT 5;

# Debug socket auth (browser console)
localStorage.setItem('debug', 'socket.io-client:*');

# Check backend logs
LOG_LEVEL=debug npm run dev
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Authentication required" | Check user is logged in, session exists |
| Socket won't connect | Verify JWT_SECRET matches Supabase dashboard |
| RLS blocking queries | Run migrations, check policies exist |
| OAuth callback fails | Add callback URL to Supabase Auth settings |

For detailed docs, see [AUTHENTICATION.md](./AUTHENTICATION.md)

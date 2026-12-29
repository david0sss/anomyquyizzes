# Supabase Setup Guide for AnomyQuizzes

AnomyQuizzes works out-of-the-box in guest/offline mode without Supabase. Follow these steps to enable **Google Sign-In**, **cloud sync for favorites & best scores**, and **Kahoot-style Live Multiplayer Rooms**.

## 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)
3. Copy `.env.example` to `.env` in the project root and paste both values:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

## 2. Run the Database Schema
1. In the Supabase Dashboard, open **SQL Editor → New Query**.
2. Paste the contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.
3. This creates the `profiles` table (with automatic signup trigger + Row Level Security) and the `game_rooms` table for Live Rooms.

## 3. Enable Google OAuth (and Email Magic Link)
1. Go to **Authentication → Providers → Google** and toggle it **On**.
2. Create an OAuth 2.0 Client ID in [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
   - Authorized redirect URI: `https://<your-project-id>.supabase.co/auth/v1/callback`
3. Copy the **Client ID** and **Client Secret** into Supabase.
4. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to your domain (e.g. `http://localhost:5173` for local dev).
   - Add redirect URLs for both EN and RU paths (e.g. `http://localhost:5173/**`).
5. **Email Magic Link** is enabled by default under **Authentication → Providers → Email**.

## 4. Realtime (for Live Rooms)
Supabase Realtime Broadcast & Presence work out of the box on all projects — no extra configuration required. Restart `npm run dev` after saving `.env`.

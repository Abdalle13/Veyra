# Veyra — Content-First Social Media & Stories Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-veyra--sm.netlify.app-1F4D3A?style=for-the-badge)](https://veyra-sm.netlify.app)
[![Portfolio](https://img.shields.io/badge/Portfolio-Abdalle%20Hussein-1F4D3A?style=for-the-badge)](https://abdalle-portfolio.netlify.app)

> **Share your world.**  
> Veyra is a content-first social media platform designed for sharing photography, 24-hour disappearing stories, and real-time conversations in a calm, privacy-first environment. Built by **Abdalle Hussein**.

---

## Architecture Overview

Veyra separates client presentation, PostgreSQL Row Level Security (RLS) data access, and Netlify Serverless Functions for signed media uploads.

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Lucide React
- **Serverless Media Auth:** Netlify Functions (`client/netlify/functions/imagekit-auth.cjs`) verifying Supabase JWTs via Auth REST API
- **Database, Auth & Realtime:** Supabase PostgreSQL 15+ with strict Row Level Security, database triggers, RPC functions, and Realtime channels
- **Media Storage & CDN:** ImageKit with automatic client-side HD image compression (`>400 KB`) for fast uploads
- **Hosting & Keep-Alive:** Netlify (static SPA + serverless functions) and GitHub Actions scheduled keep-alive workflow

```text
+-----------------------------------+
|      Veyra Client (React 18)      |
|   Vite / Tailwind / Netlify CDN   |
+-----------------+-----------------+
                  |
      +-----------+-----------+
      |                       |
      v (JWT + RLS)           v (POST /.netlify/functions/imagekit-auth)
+------------------+    +------------------------+
|    Supabase      |    |   Netlify Functions    |
|  - Auth & RLS    |    |  - JWT Verification    |
|  - Realtime DMs  |    |  - ImageKit Signatures |
|  - Stories & RPC |    +-----------+------------+
+------------------+                |
                                    v
                        +------------------------+
                        |   ImageKit Media CDN   |
                        +------------------------+
```

---

## Key Features

### 1. Authentication & Split-Screen Onboarding
- Username or email login (`resolve_login_identity` RPC) with Remember Me session persistence.
- Editorial 50/50 split-screen Login and Register pages with custom geometric Veyra branding.
- Email-existence validation on password reset (`ForgotPasswordPage`) and full-text toast notifications.

### 2. Feed, Posts & 24-Hour Stories
- **24-Hour Stories:** Create and view disappearing stories with progress bars, view counters, tap/keyboard navigation, and `object-contain` support for any image shape.
- **Home Feed:** Chronological feed with sticky right discovery rail, multi-photo posts, lightbox viewer, likes, bookmarks, and nested comments.
- **Fast Uploads:** Automatic browser-side image resizing/compression before ImageKit upload.
- **Explore & Saved Posts:** Live debounced search across users and posts, plus a private saved posts archive.

### 3. Real-Time Messaging & Notifications
- One-on-one direct messaging (`start_or_get_direct_conversation` RPC) with real-time updates and unread counters.
- Database-triggered notifications for likes, comments, follows, and messages.

### 4. Profiles, Settings & Admin Moderation (`/admin`)
- Custom `@username`, bio, website, avatar/cover cropper, follow/unfollow, and bidirectional user blocking.
- In-app **Change Email Address** and **Change Password** in Settings.
- **Admin Moderation Dashboard (`/admin`):** 4 KPI summary cards, report status filter pills (`All`, `Open`, `Resolved`, `Dismissed`), live search, user/post moderation actions, and full audit trail.

---

## Database Migrations & Seed Data

Ordered SQL migrations in `supabase/migrations/`:
1. `00001_initial_schema.sql` — Core tables (`profiles`, `posts`, `post_media`, `likes`, `saved_posts`, `comments`, `follows`, `blocks`, `notifications`, `conversations`, `messages`, `reports`, `moderation_actions`, `admin_users`)
2. `00002_rls_and_security.sql` — Row Level Security, helper functions, and RPCs
3. `00003_phase4_social_features.sql` — Followers-only posts, block enforcement, and media/comment policies
4. `00004_admin_and_moderation.sql` — Admin moderation RLS policies
5. `00005_notification_triggers.sql` — Automated notification triggers
6. `00006_resolve_login_identity.sql` — Email/username login resolver RPC
7. `00007_stories.sql` — 24-hour Stories and `story_views` tables

Seed scripts in `supabase/`:
- `seed_10_users_stories.sql` — Conflict-free showcase seed with 10 creators, photo posts, likes, comments, and 10 active 24h stories.

---

## Local Development & Build

```bash
# 1. Clone repository
git clone https://github.com/Abdalle13/Veyra.git
cd Veyra

# 2. Install dependencies
npm --prefix client install

# 3. Configure client/.env (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_IMAGEKIT_PUBLIC_KEY, VITE_IMAGEKIT_URL_ENDPOINT)
cp client/.env.example client/.env

# 4. Start development server (http://localhost:5173)
npm --prefix client run dev

# 5. Production build
npm run build:client
```

---

## Author

- **Abdalle Hussein** — Full-Stack Developer
- Portfolio: [https://abdalle-portfolio.netlify.app](https://abdalle-portfolio.netlify.app)
- GitHub: [@Abdalle13](https://github.com/Abdalle13)

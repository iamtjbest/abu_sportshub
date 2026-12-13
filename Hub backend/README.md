# ABUSRC Sports Hub — Backend (Supabase)

This folder contains the PostgreSQL database schema, security views, Row-Level Security (RLS) policies, and initial 2026/2027 tournament seed data for **ABUSRC Sports Hub**.

## Setup Instructions

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Copy and run the contents of [supabase/schema.sql](./supabase/schema.sql).
4. In **Project Settings → API**, copy your **Project URL** and **anon public key**.
5. In `../Hub frontend/`, copy `.env.local.example` to `.env.local` and paste your keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
6. Create Ambassador, Committee, and Admin users in **Authentication → Users**, then insert their corresponding rows in the `profiles` table with `role`, `assigned_faculty`, or `assigned_sport`.

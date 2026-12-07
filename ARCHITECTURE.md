# Architecture

## Application

- Next.js App Router serves the regional pages and API routes.
- The `[region]` route segment accepts `de` and `au`; middleware sends unqualified routes to `de`.
- React components and hooks implement profile management, queues, request history, billing, templates, user management, and reporting.
- Next.js server actions and API routes handle privileged operations, PDF generation, scraping, and AI text suggestions.

## Supabase project

The application uses one Supabase project with one shared Auth account and database:

| Configuration | Environment variable |
| --- | --- |
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| Publishable/anon key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Server-only service-role key | `SUPABASE_SERVICE_ROLE_KEY` |

`src/libs/supabase/clients.ts` creates region-aware clients for `/de` and `/au`. Business tables include a `region` column; the client sends the selected region and row-level security scopes normal queries to that region. This is regional data organization, not an independent authorization boundary between different groups of users. Server-only operations use the service-role key and must first validate the caller's Supabase access token and role with `server-auth.ts`; privileged queries must also explicitly constrain the region.

The SQL setup is in `supabase/schema.sql`. It creates:

- `users`, linked to Supabase Auth users
- `googleProfiles`
- `reviewQueue`
- `reviewRemovalRequests`
- `invoices`
- `templates`
- the `invoices` Storage bucket

The schema enables row-level security. A database trigger creates each user's profile as a `reporter`; the administrator role is assigned once in the shared project. Users cannot promote their own role. Administrators can manage users, profiles, queues, requests, invoices, and templates; authenticated users can access the profile, queue, and request data needed by the app in the selected region.

## Data flow

The regional layout initializes `SupabaseProvider` and `AuthProvider`. Pages use hooks and the Supabase data helpers to query the region's Postgres database. Admin-only operations use server routes/actions; the server verifies the caller before using service-role access. Realtime subscriptions are used for the user and profile management views.

## First-time setup

Follow the single Supabase project, SQL, environment, and admin-account instructions in [README.md](./README.md). The new database is empty; existing records are not imported.

# Google Sentinel

A Next.js application for managing Google Business Profiles, review-removal requests, queues, invoices, users, and reporting.

## Technology

- Next.js 15, React 19, and TypeScript
- Supabase Auth and Postgres for authentication and application data
- Supabase Storage for invoice QR-code images
- Tailwind CSS and Radix UI components
- OpenAI-backed legal-text suggestions
- Puppeteer-based review/profile scraping

## Regional data separation

The app uses one Supabase project for both regions. Business data remains separated by a `region` column:

- Pages under `/de` read and write `de` records.
- Pages under `/au` read and write `au` records.

Authentication and user accounts are shared by both regions. The app tags records with the selected region and row-level security scopes normal app requests accordingly. This keeps the app's regional views separate; the region selector is not a separate user-permission system. Existing records are not imported; the new Supabase database starts empty.

## Set up Supabase

1. Create **one** Supabase project.
2. In its SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql). This creates the tables, region scoping, auth profile trigger, row-level security policies, and invoice image bucket.
3. Copy `.default.env` to `.env.local` and fill in the values:

   | Variable | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable/anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Service-role key |
   | `OPENAI_API_KEY` | Your OpenAI API key, if AI text suggestions are needed |
   | `CHROME_EXECUTABLE_PATH` | Optional path to Chrome; on Windows, set this if Chrome is installed in a non-standard location |

   The service-role keys are secrets. Do not add a `NEXT_PUBLIC_` prefix to them, share them in chat, or commit `.env.local`.

4. Create your account once in the project's Authentication section. The schema creates a `reporter` profile automatically. To grant your account administrator access to both regions, run this SQL in the SQL Editor, replacing the email:

   ```sql
   update public.users
   set role = 'admin'
   where email = 'your-email@example.com';
   ```

5. Disable public sign-ups in Supabase Auth. Additional accounts should be created through the administrator-only user-management page.

## Run locally

Use Node.js 22.17 or newer, then:

```bash
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

Puppeteer uses the bundled Chromium on Linux. On Windows, it detects a standard Google Chrome installation; if Chrome is installed elsewhere, set `CHROME_EXECUTABLE_PATH` in `.env.local`.

For Vercel, select Node.js 22.x and add the environment variables above in the project's Environment Variables settings. Keep `SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` server-only.

## Queue review comments

On the Queue page, select a profile. To scrape comments in bulk, set **Number of Reviews to Scrape** above `0` and click the adjacent preview button. For individual Google review links, paste the links and click **Preview Links**. Comments are shown only after a preview succeeds; the warning icon on a link exposes the scraping error. A scrape count of `0` skips bulk scraping.

Tracking IDs are edited from History and can only be saved by an administrator.

## Notes

- Both regional app areas use the same Supabase Auth account; region-specific business records remain separated by RLS.
- Google review requests are saved for manual submission. The application does not automatically remove Google reviews.
- Profile and review scraping runs through this application's server and Chromium. It visits Google Maps directly; profile URLs and reviews are not sent to a separate scraper service.
- AI legal recommendations require `OPENAI_API_KEY`; review text submitted for an AI recommendation is sent to OpenAI.

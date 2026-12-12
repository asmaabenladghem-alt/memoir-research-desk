# Memoir Research Desk — Cloud Edition

This version adds individual sign-in and a private cloud workspace using Supabase. Netlify continues to host the website and Gemini function.

## Setup overview
1. Create a Supabase project on the Free plan if its limits are sufficient.
2. In Supabase, open **SQL Editor**, create a query, paste all of `supabase-setup.sql`, and run it. This creates a per-user workspace table, a private file bucket, and Row Level Security policies.
3. In Supabase, open **Project Settings → API** (or the API Keys page). Copy the Project URL and the **publishable key** (or legacy anon public key). Never use a service-role/secret key in the browser.
4. Open `supabase-config.js` and replace both placeholder values with your Project URL and publishable/anon key. Save.
5. In Netlify → Site configuration → Environment variables, add `SUPABASE_URL` (same Project URL) and `SUPABASE_ANON_KEY` (same publishable/legacy anon key). Keep your existing `GEMINI_API_KEY`.
6. Upload the complete contents of this folder to your existing GitHub repository, replacing the old files, then commit the changes. Netlify should redeploy automatically.
7. Open the Netlify URL, create an account, confirm your email if requested, and sign in.

## Privacy and data
- Every account has a separate workspace row. Row Level Security checks `auth.uid()` so a signed-in user can access only their own workspace.
- Original PDF/DOCX uploads go into a private Storage bucket under a folder named with the user's auth ID. Storage policies enforce the same ownership boundary.
- References, quick note, extracted document text, and assistant conversation history are saved in the user's cloud workspace.
- The Gemini API key stays in Netlify environment variables as `GEMINI_API_KEY`. Also add `SUPABASE_URL` and `SUPABASE_ANON_KEY` as Netlify environment variables; the assistant function checks the signed-in user before using Gemini. Never put the Gemini key or a Supabase service-role/secret key in this folder, GitHub, or `supabase-config.js`.
- Do not upload confidential student/teacher records or sensitive personal information. Review Supabase and Google Gemini terms and retention before inviting others.

## Free-plan limitations
Supabase currently lists 500 MB database size, 1 GB file storage, and 50,000 monthly active users on its Free plan; free projects may pause after one week of inactivity. Limits and pricing can change. Check https://supabase.com/pricing before inviting many users or uploading large collections.

## Account isolation update
- The app loads references, notes, documents, and chat history only from the currently authenticated user’s cloud workspace. It clears in-memory account data on sign-out. It does not load the browser-wide document database before authentication.

## Important
- Each account starts with an empty workspace unless it already has its own saved cloud workspace. The app does not import browser-wide localStorage or IndexedDB data into new accounts, because that could copy one person’s data into another account. Existing browser-only data must be exported/backed up and imported intentionally by its owner.
- This app stores extracted text in the workspace JSON payload; avoid very large collections. Original files are separately stored in the private bucket.
- Password reset/email delivery and custom SMTP are controlled in Supabase Auth settings. For a public launch, configure reliable email delivery, redirect URLs, abuse protection, and review security policies.
- The supplied SQL creates a secure single-user-per-account workspace. It does not create shared team folders or shared documents between users.

# Memoir Research Desk

A private-first browser research workspace for a postgraduate dissertation.

## Included tools
- Reference library: create, edit, search, delete, import and export reference records.
- DOI lookup: retrieves available bibliographic metadata from Crossref; every field must still be checked against the source.
- Citation studio: draft in-text citations and reference-list entries in APA 7, MLA 9, Chicago 17 Author-Date, Harvard and IEEE.
- Research files: extract selectable text from PDF and DOCX files in the browser, preview it, and export extracted text.
- Research assistant: ask questions and optionally provide selected extracted document text as context.
- Paraphrasing lab: revise wording while preserving meaning and reminding the writer to cite the source.
- Quick research note and JSON backup for reference records.

## Deploy to Netlify
This repository is connected to Netlify. Commit updated files to the `main` branch and Netlify will deploy them automatically. The included `netlify.toml` publishes the site and deploys the functions in `netlify/functions`.

For AI features, add an environment variable named `OPENAI_API_KEY` in Netlify's site configuration, then trigger a new deploy. The key must never be placed in the HTML or shared. OpenAI API usage is billed separately from a ChatGPT subscription and may incur charges.

DOI lookup uses the Crossref public API through the Netlify function and does not require an API key.

## Privacy and storage
- Reference records and the quick note are stored in browser localStorage.
- Extracted PDF/DOCX text is stored in browser IndexedDB. Original files are not uploaded by this feature.
- When a user selects document context and submits a question, selected extracted text and the question are sent to the AI endpoint. Do not send confidential, personal, or restricted material.
- Data does not automatically synchronise between browsers or devices. Export reference backups and extracted text regularly. Clearing browser data can remove local data.
- Keep the Netlify site private until you are ready to share it.

## Important limitations
- PDF text extraction works with selectable text. Scanned/image-only PDFs need OCR, which is not included. Complex layouts, tables, footnotes and multi-column pages may extract imperfectly. DOCX extraction is text-only and does not preserve layout.
- Document context is selected manually and limited to a short excerpt per file for each AI request; this is not a full semantic search or complete-document analysis system.
- Citation formatting is a useful draft, not a certified citation engine. It does not cover every source type or every edge case in each style. Check source metadata, official style guidance and your department's requirements.
- DOI metadata availability depends on Crossref records and can be incomplete or inaccurate.
- The assistant must not be treated as a source of evidence. Verify factual claims against original publications.
- There is no user login, cloud database, cross-device sync, OCR, citation insertion into Word, or automatic full-text search.

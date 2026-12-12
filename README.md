# Memoir Research Desk

A browser-based academic research workspace with a reference library, citation formatter, AI research assistant, and paraphrasing tutor.

## Deploy to Netlify
1. Extract this ZIP.
2. Open https://app.netlify.com/drop and drag the extracted folder onto the page.
3. In the Netlify site dashboard, open **Site configuration → Environment variables**.
4. Add `OPENAI_API_KEY` with your own OpenAI API key. Keep it private; never put it in the HTML or share it.
5. Trigger a new deploy after adding the variable.

The citation formatter and local library work without an AI key. The chat assistant and paraphrasing feature require the key and may incur API usage charges on the key owner's account.

## Data and privacy
- Reference details and quick notes are saved in the browser's localStorage.
- Data is not automatically synchronised between devices or browsers.
- Export reference backups regularly. Clearing browser data may erase local references and notes.
- Prompts sent to the AI assistant/paraphrasing tool are sent through the Netlify Function to the OpenAI API. Do not paste confidential, personal, or restricted material.

## Citation limitations
The formatter provides basic templates for APA 7, MLA 9, Chicago Author-Date, Harvard, and IEEE. It is not a complete citation-management engine and cannot verify that source metadata is correct. Check the relevant style guide and your department's requirements, especially for unusual source types, multiple authors, translated works, edited volumes, missing dates, and institutional variants.

## Current limitations
- References are entered manually; automatic DOI/URL metadata lookup is not yet included.
- The app does not yet index uploaded PDFs or DOCX files.
- AI does not automatically access the saved library. Paste a short relevant excerpt into your prompt.
- There is no cloud account or shared database; local data remains in the browser used to create it.

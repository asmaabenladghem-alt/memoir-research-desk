
export default async (req) => {
  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });

  if (req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    return json({ error: "GEMINI_API_KEY is missing from the function environment." }, 503);
  }

  try {
    const body = await req.json();
    const { prompt, system } = body || {};

    if (typeof prompt !== "string" || !prompt.trim()) {
      return json({ error: "Please enter a question." }, 400);
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: system || "You are a careful academic research assistant. Never invent sources or citations."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            maxOutputTokens: 1600,
            temperature: 0.4
          }
        })
      }
    );

    const raw = await response.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      return json({ error: "Gemini returned an invalid response. Please check Netlify function logs." }, 502);
    }

    if (!response.ok) {
      return json({ error: data.error?.message || "Gemini request failed." }, response.status);
    }

    const answer = (data.candidates || [])
      .flatMap(c => c.content?.parts || [])
      .map(p => p.text || "")
      .join("\n")
      .trim();

    if (!answer) {
      return json({ error: "Gemini returned no text." }, 502);
    }

    return json({ text: answer });

  } catch (error) {
    return json({ error: error.message || "Assistant request failed." }, 500);
  }
};

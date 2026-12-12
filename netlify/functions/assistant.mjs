export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), {
      status: 405, headers: { "Content-Type": "application/json" }
    });
  }
  const key = Netlify.env.get("OPENAI_API_KEY");
  if (!key) {
    return new Response(JSON.stringify({ error: "The site owner has not configured the AI service yet." }), {
      status: 503, headers: { "Content-Type": "application/json" }
    });
  }
  try {
    const body = await req.json();
    const { prompt, system } = body || {};
    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 12000) {
      return new Response(JSON.stringify({ error: "Please provide text (maximum 12,000 characters)." }), {
        status: 400, headers: { "Content-Type": "application/json" }
      });
    }
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: system || "You are a helpful academic research assistant. Do not invent sources.",
        input: prompt,
        max_output_tokens: 1600
      })
    });
    const data = await response.json();
    if (!response.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || "AI provider request failed." }), {
        status: response.status, headers: { "Content-Type": "application/json" }
      });
    }
    const text = (data.output || []).flatMap(item => item.content || [])
      .filter(item => item.type === "output_text").map(item => item.text).join("\n");
    return new Response(JSON.stringify({ text: text || "No response was returned." }), {
      status: 200, headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Could not process the request." }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }
};

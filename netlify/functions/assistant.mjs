export default async (req) => {
  const headers = { "Content-Type": "application/json" };
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), { status: 405, headers });
  }
  // Require a valid signed-in Supabase user before spending the Gemini API quota.
  const authHeader = req.headers.get("authorization") || "";
  const accessToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const supabaseUrl = Netlify.env.get("SUPABASE_URL");
  const supabaseAnonKey = Netlify.env.get("SUPABASE_ANON_KEY");
  if (!accessToken || !supabaseUrl || !supabaseAnonKey) {
    return new Response(JSON.stringify({ error: "Please sign in to use the research assistant. The server authentication settings may also need to be completed." }), { status: 401, headers });
  }
  try {
    const authCheck = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`, {
      headers: { "apikey": supabaseAnonKey, "Authorization": `Bearer ${accessToken}` }
    });
    if (!authCheck.ok) {
      return new Response(JSON.stringify({ error: "Your session is invalid or has expired. Please sign in again." }), { status: 401, headers });
    }
  } catch {
    return new Response(JSON.stringify({ error: "Could not verify your sign-in. Please try again." }), { status: 503, headers });
  }
  const key = Netlify.env.get("GEMINI_API_KEY");
  if (!key) {
    return new Response(JSON.stringify({ error: "Gemini is not configured. Check the GEMINI_API_KEY environment variable in Netlify, then redeploy." }), { status: 503, headers });
  }
  try {
    const body = await req.json();
    const { prompt, system } = body || {};
    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 12000) {
      return new Response(JSON.stringify({ error: "Please provide text (maximum 12,000 characters)." }), { status: 400, headers });
    }
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: typeof system === "string" && system.trim() ? system : "You are a careful academic research assistant. Do not invent sources." }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 1600, temperature: 0.4 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data.error?.message || "Gemini could not complete the request.";
      return new Response(JSON.stringify({ error: message }), { status: response.status, headers });
    }
    const text = (data.candidates || []).flatMap(c => c.content?.parts || []).map(p => p.text || "").join("\n").trim();
    if (!text) {
      return new Response(JSON.stringify({ error: "Gemini returned no text. The request may have been blocked or the model may be temporarily unavailable." }), { status: 502, headers });
    }
    return new Response(JSON.stringify({ text }), { status: 200, headers });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Could not process the request. Please try again." }), { status: 500, headers });
  }
};

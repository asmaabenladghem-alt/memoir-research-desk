export default async (req) => {
  const url = new URL(req.url);
  const doi = (url.searchParams.get("doi") || "").trim();
  const title = (url.searchParams.get("title") || "").trim();
  const author = (url.searchParams.get("author") || "").trim();
  const headers = { "User-Agent": "MemoirResearchDesk/1.1 (academic reference helper)" };
  try {
    let response;
    if (doi) {
      if (doi.length > 300) return Response.json({ error: "Enter a valid DOI." }, { status: 400 });
      response = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, { headers });
      if (!response.ok) return Response.json({ error: "Crossref could not find this DOI. Check it or enter the details manually." }, { status: 404 });
      const item = (await response.json()).message;
      const date = item.published?.["date-parts"]?.[0] || item.created?.["date-parts"]?.[0] || [];
      return Response.json({ doi: item.DOI || doi, title: item.title?.[0] || "", authors: item.author || [], year: date[0] || "", container: item["container-title"]?.[0] || item.publisher || "", volume: item.volume || "", issue: item.issue || "", pages: item.page || "", type: item.type || "", url: item.URL || "" });
    }
    if (!title || title.length > 500) return Response.json({ error: "A document title is required for metadata search." }, { status: 400 });
    const params = new URLSearchParams({ "query.title": title, rows: "5" });
    if (author) params.set("query.author", author.slice(0, 200));
    response = await fetch(`https://api.crossref.org/works?${params.toString()}`, { headers });
    if (!response.ok) return Response.json({ error: "Crossref search is temporarily unavailable." }, { status: 502 });
    const items = (await response.json()).message?.items || [];
    const candidates = items.map(item => {
      const date = item.published?.["date-parts"]?.[0] || item.created?.["date-parts"]?.[0] || [];
      return { doi: item.DOI || "", title: item.title?.[0] || "", authors: item.author || [], year: date[0] || "", container: item["container-title"]?.[0] || item.publisher || "", volume: item.volume || "", issue: item.issue || "", pages: item.page || "", type: item.type || "", url: item.URL || "", score: item.score || 0 };
    });
    return Response.json({ candidates });
  } catch {
    return Response.json({ error: "Metadata lookup failed. Try again or enter details manually." }, { status: 502 });
  }
};

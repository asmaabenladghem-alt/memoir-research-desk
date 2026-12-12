export default async (req) => {
  const url = new URL(req.url);
  const doi = (url.searchParams.get("doi") || "").trim();
  if (!doi || doi.length > 300) return Response.json({ error: "Enter a valid DOI." }, { status: 400 });
  try {
    const response = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, {
      headers: { "User-Agent": "MemoirResearchDesk/1.0 (academic reference helper)" }
    });
    if (!response.ok) return Response.json({ error: "Crossref could not find this DOI. Check it or enter the details manually." }, { status: 404 });
    const item = (await response.json()).message;
    const date = item.published?.["date-parts"]?.[0] || item.created?.["date-parts"]?.[0] || [];
    return Response.json({
      doi: item.DOI || doi,
      title: item.title?.[0] || "",
      authors: item.author || [],
      year: date[0] || "",
      container: item["container-title"]?.[0] || item.publisher || "",
      volume: item.volume || "",
      issue: item.issue || "",
      pages: item.page || "",
      type: item.type || "",
      url: item.URL || ""
    });
  } catch {
    return Response.json({ error: "Metadata lookup failed. Try again or enter details manually." }, { status: 502 });
  }
};

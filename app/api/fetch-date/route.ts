import { NextResponse } from "next/server";

// 公開日を抽出する関数
function extractPublishedDate(html: string): string | null {
  // JSON-LDから探す（Yahoo!ニュース対応）
  const jsonLdMatch = html.match(/"datePublished"\s*:\s*"([^"]+)"/);
  if (jsonLdMatch) return jsonLdMatch[1];

  // metaタグから探す
  const metaMatch = html.match(
    /<meta[^>]+property=["']article:published_time["'][^>]+content=["']([^"']+)["']/
  );
  if (metaMatch) return metaMatch[1];

  // timeタグから探す
  const timeMatch = html.match(/<time[^>]*>(.*?)<\/time>/);
  if (timeMatch) return timeMatch[1];

  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  if (!url)
    return NextResponse.json({ error: "No URL provided" }, { status: 400 });

  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    const html = await res.text();

    const date = extractPublishedDate(html);
    return NextResponse.json({ date });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

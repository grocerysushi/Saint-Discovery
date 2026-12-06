import { NextResponse, type NextRequest } from "next/server";
import { clientSaint } from "@/lib/quiz";

/**
 * Display data for the saints a result page needs. Kept behind a route so the
 * full candidate table never ships in the quiz page payload.
 */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("slugs") ?? "";
  const slugs = raw.split(",").map((slug) => slug.trim()).filter(Boolean).slice(0, 8);
  const saints = slugs
    .map((slug) => clientSaint(slug))
    .filter((saint): saint is NonNullable<typeof saint> => saint !== null);
  return NextResponse.json({ saints });
}

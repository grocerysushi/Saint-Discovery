import { productionOrigins, reportingPath, traceleafEvents, validId } from "@/lib/traceleaf";

const collector = "https://traceleaf-analytics.grocerysushi.chatgpt.site/api/collect";
const reply = (status: number) => new Response(null, { status });

function eventData(data: Record<string, unknown>) {
  const { path, visitor, session, name, attempt, step, durationMs, referrer } = data;
  if (typeof path !== "string" || reportingPath(path) !== path ||
      typeof visitor !== "string" || !validId.test(visitor) ||
      typeof session !== "string" || !validId.test(session) ||
      !traceleafEvents.some(event => event === name)) return null;

  // Rebuild each message. Browser input never selects the target, site ID or headers.
  const base = { site: "saint-discovery-quiz", visitor, session, path };
  if (name === "pageview") {
    const source = typeof referrer === "string" && referrer.length <= 253 &&
      /^[a-z0-9.-]+\.[a-z]{2,}$/.test(referrer) ? "https://" + referrer : "";
    return { ...base, type: "pageview", referrer: source };
  }
  const event = { ...base, type: "event", name };
  if (name === "quiz_start" || name === "quiz_step" || name === "quiz_complete") {
    if (path !== "/quiz" || typeof attempt !== "string" || !validId.test(attempt)) return null;
    if (name !== "quiz_step") return { ...event, attempt };
    if (typeof step !== "number" || !Number.isInteger(step) || step < 1 || step > 20) return null;
    return { ...event, attempt, step };
  }
  if (name === "page_performance") {
    if (typeof durationMs !== "number" || !Number.isInteger(durationMs) || durationMs < 1 || durationMs > 60000) return null;
    return { ...event, durationMs };
  }
  if (name === "app_store_click") return { ...event, placement: path === "/" ? "homepage" : "other" };
  return event;
}

// HTTP/2 requests may omit Content-Length. Bound the stream before decoding it.
async function readEvent(request: Request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const buffer = new Uint8Array(2048);
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (length + value.byteLength > buffer.length) {
      await reader.cancel();
      return null;
    }
    buffer.set(value, length);
    length += value.byteLength;
  }
  const data = JSON.parse(new TextDecoder().decode(buffer.subarray(0, length)));
  return data && typeof data === "object" && eventData(data);
}

// An explicit same-origin OPTIONS check verifies service access without storing an event.
async function relay(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !productionOrigins.includes(origin) || new URL(request.url).origin !== origin) return reply(403);
  if (request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1") return reply(204);
  const token = process.env.TRACELEAF_SITES_TOKEN;
  if (!token) return reply(503);
  const check = request.method === "OPTIONS";
  let body: string | undefined;
  if (!check) {
    if (request.headers.get("content-type") !== "application/json") return reply(415);
    const payload = await readEvent(request).catch(() => null);
    if (!payload) return reply(400);
    body = JSON.stringify(payload);
  }

  // The collector categorizes devices from this header. Never forward the raw UA or visitor IP.
  const ua = request.headers.get("user-agent") ?? "";
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? "Tablet"
    : /Mobile|iPhone|iPod|Android/i.test(ua) ? "Mobile" : "Desktop";
  try {
    const response = await fetch(collector, {
      method: check ? "OPTIONS" : "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(3000),
      headers: {
        "OAI-Sites-Authorization": "Bearer " + token,
        "Content-Type": "application/json", Origin: origin, "User-Agent": device,
      },
      body,
    });
    return reply(response.status === 204 ? 204 : 502);
  } catch {
    return reply(502);
  }
}

export const POST = relay;
export const OPTIONS = relay;

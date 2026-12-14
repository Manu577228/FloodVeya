import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { demoConfig, LIMITS, MODEL, UPSTREAM } from "../../../demo-config.mjs";

// One atomic Redis transaction across instances and redeploys. A separate lifetime
// counter has no TTL; only the owner can deliberately replenish the demo budget.
const RESERVE = `
local ip = tonumber(redis.call('GET', KEYS[1]) or '0')
local day = tonumber(redis.call('GET', KEYS[2]) or '0')
local total = tonumber(redis.call('GET', KEYS[3]) or '0')
if ip >= tonumber(ARGV[1]) or day >= tonumber(ARGV[2]) or total >= tonumber(ARGV[3]) then return 0 end
redis.call('INCR', KEYS[1]); redis.call('EXPIRE', KEYS[1], 172800)
redis.call('INCR', KEYS[2]); redis.call('EXPIRE', KEYS[2], 172800)
redis.call('INCR', KEYS[3]); return 1`;
export function validatedBody(body) {
  if (typeof body === "string") body = JSON.parse(body);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid body");
  if (Buffer.byteLength(JSON.stringify(body)) > LIMITS.bytes) throw new Error("request too large");
  if (body.model !== MODEL || body.stream !== true || !Array.isArray(body.messages) || !body.messages.length || body.messages.length > 100) throw new Error("unsupported request");
  const result = { model: MODEL, messages: body.messages, stream: true, max_tokens: LIMITS.maxTokens };
  if (body.tools !== undefined) {
    if (!Array.isArray(body.tools) || body.tools.length > 20 || body.tools.some(t => t?.type !== "function" || typeof t?.function?.name !== "string")) throw new Error("invalid tools");
    result.tools = body.tools;
    result.tool_choice = "auto";
  }
  return result;
}
export async function reserve(cfg, ip, fetcher = fetch, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const id = createHmac("sha256", cfg.redisToken).update(ip).digest("hex");
  const prefix = "hydrogrid:sponsored:v1:";
  const result = await fetcher(cfg.redis, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(4000),
    headers: { Authorization: "Bearer " + cfg.redisToken, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", RESERVE, 3, prefix + day + ":ip:" + id, prefix + day + ":all", prefix + "lifetime", LIMITS.perIpDay, LIMITS.globalDay, LIMITS.lifetime])
  });
  if (!result.ok) throw new Error("quota unavailable");
  const data = await result.json();
  if (data.result !== 0 && data.result !== 1) throw new Error("quota unavailable");
  return data.result === 1;
}
export default async function handler(req, res) {
  const cfg = demoConfig();
  const reply = (status, message) => { res.statusCode = status; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.end(message); };
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin");
  if (!cfg) return reply(503, "Free demo is not configured. Use your own key in AI settings.");
  if (req.headers.origin !== cfg.origin) return reply(403, "Use the HydroGrid Agentic Desk to access the free demo.");
  res.setHeader("Access-Control-Allow-Origin", cfg.origin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "POST") return reply(405, "POST required.");
  // BYOK uses the separate provider URL. Never accept or forward a browser credential.
  if (req.headers.authorization) return reply(400, "Use AI settings for your own provider key.");
  if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) return reply(415, "JSON required.");
  if (Number(req.headers["content-length"]) > LIMITS.bytes) return reply(413, "Please shorten your request or start a new chat.");
  let body;
  try { body = validatedBody(req.body); }
  catch { return reply(400, "Unsupported or oversized demo request. Try a shorter chat."); }
  // Only Vercel's platform-supplied address header is used. Missing/invalid fails closed.
  const ip = String(req.headers["x-vercel-forwarded-for"] || "").split(",")[0].trim();
  if (!isIP(ip)) return reply(503, "Free demo cannot verify usage limits. Use your own key.");
  try {
    if (!(await reserve(cfg, ip))) return reply(429, "Free demo allowance used up. Try later or add your own key in AI settings.");
  } catch { return reply(503, "Free demo quota service unavailable. Use your own key in AI settings."); }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  res.on("close", () => controller.abort());
  try {
    const upstream = await fetch(UPSTREAM, {
      method: "POST", redirect: "error", signal: controller.signal,
      headers: { Authorization: "Bearer " + cfg.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!upstream.ok || !upstream.body || !upstream.headers.get("content-type")?.includes("text/event-stream")) {
      await upstream.body?.cancel().catch(() => {});
      return reply(upstream.status === 429 ? 429 : 502, "Sponsored model unavailable or quota exhausted. Use your own key or try later.");
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("X-Accel-Buffering", "no");
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch {
    if (!res.headersSent && !res.destroyed) reply(502, "Sponsored model unavailable. Use your own key or try later.");
    else if (!res.destroyed) res.destroy();
  } finally { clearTimeout(timer); }
}

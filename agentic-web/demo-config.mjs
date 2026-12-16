// Shared configuration: secrets are read only in Node, never copied into dist.
export const MODEL = "alibaba/qwen3.8-flash";
export const UPSTREAM = "https://api.otari.ai/api/v1/chat/completions";
export const LIMITS = Object.freeze({ bytes: 65536, maxTokens: 1200, perIpDay: 24, globalDay: 100, lifetime: 500 });
export function demoConfig(env = process.env) {
  if (env.HYDROGRID_DEMO_ENABLED !== "1" || env.HYDROGRID_DEMO_BUDGET_CONFIRMED !== "1") return null;
  if (!env.HYDROGRID_DEMO_API_KEY || !env.HYDROGRID_DEMO_REDIS_URL || !env.HYDROGRID_DEMO_REDIS_TOKEN) return null;
  let redis, origin;
  try {
    redis = new URL(env.HYDROGRID_DEMO_REDIS_URL);
    if (redis.protocol !== "https:" || redis.username || redis.password || redis.search || redis.hash) return null;
    if (env.VERCEL_ENV === "production") origin = "https://floodveya-agentic-desk.vercel.app";
    else if (env.VERCEL_ENV === "preview" && /^[a-z0-9-]+\.vercel\.app$/.test(env.VERCEL_URL || "")) origin = "https://" + env.VERCEL_URL;
    else return null;
  } catch { return null; }
  return { origin, redis: redis.href, redisToken: env.HYDROGRID_DEMO_REDIS_TOKEN, apiKey: env.HYDROGRID_DEMO_API_KEY };
}
export function configureManifest(manifest, env = process.env) {
  const cfg = demoConfig(env);
  if (cfg) manifest.llm_router = { ...manifest.llm_router, base_url: cfg.origin + "/api/demo", publisher_funded: true, mock: false, byok_router: "https://api.otari.ai/api/v1" };
  return manifest;
}

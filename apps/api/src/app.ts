import { Hono } from "hono";
import type { MiddlewareHandler } from "hono";
import { fail } from "./lib/response";
import { HttpError } from "./lib/errors";
import { healthRoutes, patientRoutes, appointmentRoutes } from "./routes/index";

export type Bindings = {
  DB: D1Database;
  LLM_PROVIDER?: string;
  LLM_BASE_URL?: string;
  LLM_MODEL?: string;
  LLM_API_KEY?: string;
};

export const app = new Hono<{ Bindings: Bindings }>();

const WINDOW_MS = 60_000;
const GET_PATIENTS_LIMIT = 60;
const POST_PATIENTS_LIMIT = 20;
const GET_APPOINTMENTS_LIMIT = 60;
const POST_APPOINTMENTS_LIMIT = 20;

type Bucket = {
  count: number;
  resetAt: number;
};

const rateLimitBuckets = new Map<string, Bucket>();

const getClientIp = (request: Request): string => {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const [first] = forwarded.split(",");
    if (first && first.trim().length > 0) {
      return first.trim();
    }
  }

  return request.headers.get("cf-connecting-ip") ?? "unknown";
};

const consumeRateLimit = (
  key: string,
  limit: number,
  now: number,
): { allowed: boolean; remaining: number; resetAt: number } => {
  const existing = rateLimitBuckets.get(key);

  if (!existing || now >= existing.resetAt) {
    const resetAt = now + WINDOW_MS;
    rateLimitBuckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: Math.max(0, limit - 1), resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
};

const withRateLimit = (
  scope: string,
  limit: number,
): MiddlewareHandler<{ Bindings: Bindings }> => {
  return async (c, next) => {
    const now = Date.now();
    const ip = getClientIp(c.req.raw);
    const key = `${scope}:${ip}`;
    const result = consumeRateLimit(key, limit, now);

    c.header("X-RateLimit-Limit", String(limit));
    c.header("X-RateLimit-Remaining", String(result.remaining));
    c.header("X-RateLimit-Reset", String(Math.floor(result.resetAt / 1000)));

    if (!result.allowed) {
      c.header(
        "Retry-After",
        String(Math.max(1, Math.ceil((result.resetAt - now) / 1000))),
      );

      return fail(
        {
          code: "RATE_LIMITED",
          message: "Too many requests",
          details: { scope, limit, window_ms: WINDOW_MS },
        },
        429,
      );
    }

    await next();
  };
};

app.use("/patients", async (c, next) => {
  if (c.req.method === "POST") {
    return withRateLimit("post_patients", POST_PATIENTS_LIMIT)(c, next);
  }

  if (c.req.method === "GET") {
    return withRateLimit("get_patients", GET_PATIENTS_LIMIT)(c, next);
  }

  await next();
});

app.use("/patients/*", async (c, next) => {
  if (c.req.method !== "GET") {
    await next();
    return;
  }

  return withRateLimit("get_patients", GET_PATIENTS_LIMIT)(c, next);
});

app.use("/appointments", async (c, next) => {
  if (c.req.method === "POST") {
    return withRateLimit("post_appointments", POST_APPOINTMENTS_LIMIT)(c, next);
  }

  if (c.req.method === "GET") {
    return withRateLimit("get_appointments", GET_APPOINTMENTS_LIMIT)(c, next);
  }

  await next();
});

app.use("/appointments/*", async (c, next) => {
  if (c.req.method !== "GET") {
    await next();
    return;
  }

  return withRateLimit("get_appointments", GET_APPOINTMENTS_LIMIT)(c, next);
});

app.use("*", async (c, next) => {
  const start = Date.now();
  await next();

  const durationMs = Date.now() - start;
  console.info(
    JSON.stringify({
      event: "http_request",
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      duration_ms: durationMs,
    }),
  );
});

app.route("/", healthRoutes);
app.route("/", patientRoutes);
app.route("/", appointmentRoutes);

app.onError((err, c) => {
  if (err instanceof HttpError) {
    return fail(
      { code: err.code, message: err.message, details: err.details },
      err.status,
    );
  }

  console.error("Unhandled error", err);
  return fail(
    { code: "INTERNAL_ERROR", message: "An unexpected error occurred" },
    500,
  );
});

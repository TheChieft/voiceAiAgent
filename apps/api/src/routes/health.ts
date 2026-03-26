import { Hono } from "hono";
import { ok } from "../lib/response";
import type { Bindings } from "../app";

export const healthRoutes = new Hono<{ Bindings: Bindings }>();

healthRoutes.get("/health", (c) =>
  ok({
    status: "ok",
    service: "voice-ai-agent-api",
    timestamp: new Date().toISOString()
  })
);

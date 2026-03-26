import { Hono } from "hono";
import { fail } from "./lib/response";
import { HttpError } from "./lib/errors";
import { healthRoutes, patientRoutes } from "./routes/index";

export type Bindings = {
  DB: D1Database;
  LLM_PROVIDER?: string;
  LLM_BASE_URL?: string;
  LLM_MODEL?: string;
  LLM_API_KEY?: string;
};

export const app = new Hono<{ Bindings: Bindings }>();

app.route("/", healthRoutes);
app.route("/", patientRoutes);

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

export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};

export const ok = <T>(data: T, status = 200) =>
  Response.json({ data, error: null }, { status });

export const fail = (error: ApiError, status = 400) =>
  Response.json({ data: null, error }, { status });

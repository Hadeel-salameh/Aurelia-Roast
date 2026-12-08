import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { zodFieldErrors, zodMessage } from "@/lib/validation";

export function ok<T>(data: T, init?: number) {
  return NextResponse.json({ ok: true, data }, { status: init ?? 200 });
}

export function fail(
  message: string,
  status = 400,
  fields?: Record<string, string>,
) {
  return NextResponse.json({ ok: false, error: message, fields }, { status });
}

export function handleError(err: unknown) {
  if (err instanceof ZodError) {
    return fail(zodMessage(err), 422, zodFieldErrors(err));
  }
  const httpStatus = (err as { status?: unknown } | null)?.status;
  if (err instanceof Error && typeof httpStatus === "number") {
    return fail(err.message, httpStatus);
  }
  if (err instanceof Error) {
    // Unique-violation surfaces from Postgres / Neon
    if (/duplicate key|unique constraint/i.test(err.message)) {
      return fail("That entry already exists — try a different value.", 409);
    }
    // Never leak SQL, stack traces or driver internals to the client.
    // Development keeps the message; production logs server-side only.
    console.error("[api]", err.name, err.message);
    return fail(
      process.env.NODE_ENV === "production"
        ? "Something went wrong on our side. Please try again."
        : err.message,
      500,
    );
  }
  console.error("[api] unknown error", err);
  return fail("Unexpected error", 500);
}

const MAX_BODY_BYTES = 64 * 1024; // 64 KB is generous for these forms

export async function readJson(request: Request): Promise<unknown> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length && length > MAX_BODY_BYTES) {
    throw Object.assign(new Error("Payload too large"), { status: 413 });
  }
  try {
    return await request.json();
  } catch {
    throw Object.assign(new Error("Malformed JSON body"), { status: 400 });
  }
}

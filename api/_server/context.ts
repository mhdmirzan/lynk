import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User } from "../../db/schema.js";
import { authenticateRequest } from "./kimi/auth.js";
import { verifyLocalToken } from "./local-auth.js";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: User;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  // Try OAuth auth first
  try {
    ctx.user = await authenticateRequest(opts.req.headers);
  } catch {
    // OAuth auth failed, try local JWT
  }

  // If no OAuth user, try local JWT
  if (!ctx.user) {
    try {
      const token = opts.req.headers.get("x-auth-token");
      if (token) {
        ctx.user = await verifyLocalToken(token);
      }
    } catch {
      // Local auth failed too
    }
  }

  return ctx;
}

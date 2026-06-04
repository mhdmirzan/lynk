import { authRouter } from "./auth-router.js";
import { localAuthRouter } from "./local-auth-router.js";
import { profileRouter } from "./profile-router.js";
import { seedRouter } from "./seed-router.js";
import { createRouter, publicQuery } from "./middleware.js";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  localAuth: localAuthRouter,
  profile: profileRouter,
  seed: seedRouter,
});

export type AppRouter = typeof appRouter;

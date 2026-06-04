import { authRouter } from "./auth-router";
import { localAuthRouter } from "./local-auth-router";
import { profileRouter } from "./profile-router";
import { seedRouter } from "./seed-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  localAuth: localAuthRouter,
  profile: profileRouter,
  seed: seedRouter,
});

export type AppRouter = typeof appRouter;

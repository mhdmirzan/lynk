import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./lib/env.js";
import { createOAuthCallbackHandler } from "./kimi/auth.js";
import { Paths } from "./contracts/constants.js";
import { authMiddleware, requireAuth } from "./middleware.js";
import { localAuthRouter } from "./local-auth-router.js";
import { profileRouter } from "./profile-router.js";
import { seedRouter } from "./seed-router.js";
import { getDb } from "./queries/connection.js";

const app = express();

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Connect to MongoDB on boot (verify connection)
getDb();

// OAuth callback
app.get(Paths.oauthCallback, createOAuthCallbackHandler());

// Global auth middleware
app.use(authMiddleware);

// Routers
app.use("/api/local-auth", localAuthRouter);
app.use("/api/profile", profileRouter);
app.use("/api/seed", seedRouter);

// Auth endpoints
app.get("/api/auth/me", requireAuth, (req: any, res) => {
  return res.json(req.user);
});

app.post("/api/auth/logout", requireAuth, (req: any, res) => {
  const localhost = req.hostname === "localhost" || req.hostname === "127.0.0.1";
  res.cookie("session_token", "", {
    httpOnly: true,
    path: "/",
    sameSite: localhost ? "lax" : "none",
    secure: !localhost,
    maxAge: 0,
  });
  return res.json({ success: true });
});

// Fallback api route
app.all("/api/*", (req, res) => {
  return res.status(404).json({ error: "Not Found" });
});

export default app;

if (!process.env.VERCEL) {
  const path = await import("path");
  const distPath = path.resolve(import.meta.dirname, "../dist/public");

  app.use(express.static(distPath));

  app.get("*", (req, res) => {
    const accept = req.headers.accept || "";
    if (!accept.includes("text/html")) {
      return res.status(404).json({ error: "Not Found" });
    }
    const indexPath = path.resolve(distPath, "index.html");
    return res.sendFile(indexPath);
  });

  const port = parseInt(process.env.PORT || "3000");
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

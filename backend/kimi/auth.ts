import type { Request, Response } from "express";
import * as jose from "jose";
import * as cookie from "cookie";
import { env } from "../lib/env.js";
import { Session } from "../contracts/constants.js";
import { Errors } from "../contracts/errors.js";
import { signSessionToken, verifySessionToken } from "./session.js";
import { users as kimiUsers } from "./platform.js";
import { findUserByUnionId, upsertUser } from "../queries/users.js";
import type { TokenResponse } from "./types.js";

async function exchangeAuthCode(
  code: string,
  redirectUri: string,
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: env.appId,
    redirect_uri: redirectUri,
    client_secret: env.appSecret,
  });

  const resp = await fetch(`${env.kimiAuthUrl}/api/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Token exchange failed (${resp.status}): ${text}`);
  }

  return resp.json() as Promise<TokenResponse>;
}

let jwks: ReturnType<typeof jose.createRemoteJWKSet> | null = null;

function getJwks() {
  if (!jwks) {
    const authUrl = env.kimiAuthUrl;
    if (!authUrl) {
      throw new Error("KIMI_AUTH_URL is not configured.");
    }
    jwks = jose.createRemoteJWKSet(new URL(`${authUrl}/api/.well-known/jwks.json`));
  }
  return jwks;
}

async function verifyAccessToken(
  accessToken: string,
): Promise<{ userId: string; clientId: string }> {
  const { payload } = await jose.jwtVerify(accessToken, getJwks());
  const userId = payload.user_id as string;
  const clientId = payload.client_id as string;
  if (!userId) {
    throw new Error("user_id missing from access token");
  }
  return { userId, clientId };
}

export async function authenticateRequest(req: Request) {
  let token: string | undefined;
  if (req.cookies) {
    token = req.cookies[Session.cookieName];
  }
  if (!token && req.headers) {
    const rawCookie = (req.headers.cookie || "") as string;
    const cookies = cookie.parse(rawCookie);
    token = cookies[Session.cookieName];
  }

  if (!token) {
    console.warn("[auth] No session cookie found in request.");
    throw Errors.forbidden("Invalid authentication token.");
  }
  const claim = await verifySessionToken(token);
  if (!claim) {
    throw Errors.forbidden("Invalid authentication token.");
  }
  const user = await findUserByUnionId(claim.unionId);
  if (!user) {
    throw Errors.forbidden("User not found. Please re-login.");
  }
  return user;
}

export function createOAuthCallbackHandler() {
  return async (req: Request, res: Response) => {
    const code = req.query.code as string;
    const state = req.query.state as string;
    const error = req.query.error as string;
    const errorDescription = req.query.error_description as string;

    if (error) {
      if (error === "access_denied") {
        return res.redirect("/");
      }
      return res.status(400).json({ error, error_description: errorDescription });
    }

    if (!code || !state) {
      return res.status(400).json({ error: "code and state are required" });
    }

    try {
      const redirectUri = atob(state);
      const tokenResp = await exchangeAuthCode(code, redirectUri);
      const { userId } = await verifyAccessToken(tokenResp.access_token);
      const userProfile = await kimiUsers.getProfile(tokenResp.access_token);
      if (!userProfile) {
        throw new Error("Failed to fetch user profile from Kimi Open");
      }

      await upsertUser({
        unionId: userId,
        name: userProfile.name,
        avatar: userProfile.avatar_url,
        lastSignInAt: new Date(),
      });

      const token = await signSessionToken({
        unionId: userId,
        clientId: env.appId,
      });

      const localhost = req.hostname === "localhost" || req.hostname === "127.0.0.1";
      res.cookie(Session.cookieName, token, {
        httpOnly: true,
        path: "/",
        sameSite: localhost ? "lax" : "none",
        secure: !localhost,
        maxAge: Session.maxAgeMs,
      });

      return res.redirect("/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      return res.status(500).json({ error: "OAuth callback failed" });
    }
  };
}

export { exchangeAuthCode, verifyAccessToken };

import { SignJWT, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { getDb } from "./queries/connection.js";
import type { User } from "../../db/schema.js";

const SECRET_KEY = new TextEncoder().encode(
  process.env.APP_SECRET || "digicard-lk-secret-key-2024"
);

function mapUser(doc: any): User | undefined {
  if (!doc) return undefined;
  return {
    id: doc._id.toString(),
    unionId: doc.unionId,
    name: doc.name,
    email: doc.email,
    password: doc.password,
    avatar: doc.avatar,
    role: doc.role || "user",
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    lastSignInAt: doc.lastSignInAt,
  };
}

export async function createLocalToken(user: User): Promise<string> {
  return new SignJWT({ sub: user.id, email: user.email, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(SECRET_KEY);
}

export async function verifyLocalToken(token: string): Promise<User | undefined> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY, { clockTolerance: 60 });
    const userId = payload.sub;
    if (!userId || typeof userId !== "string") return undefined;

    const db = getDb();
    const doc = await db.collection("users").findOne({ _id: new ObjectId(userId) });
    return mapUser(doc);
  } catch {
    return undefined;
  }
}

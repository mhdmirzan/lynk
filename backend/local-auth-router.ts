import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { getDb } from "./queries/connection.js";
import { createLocalToken } from "./local-auth.js";

export const localAuthRouter = Router();

const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
});

localAuthRouter.post("/signup", async (req, res) => {
  try {
    const input = signupSchema.parse(req.body);

    if (input.password !== input.confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const db = getDb();

    // Check if email already exists
    const existing = await db.collection("users").findOne({ email: input.email });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(input.password, 10);

    // Create user
    const userDoc = {
      name: input.name,
      email: input.email,
      password: hashedPassword,
      unionId: `local_${Date.now()}`,
      role: "user" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignInAt: new Date(),
    };
    const result = await db.collection("users").insertOne(userDoc);
    const userId = result.insertedId.toString();

    // Create empty profile
    await db.collection("profiles").insertOne({
      userId,
      updatedAt: new Date(),
    });

    const user = {
      id: userId,
      ...userDoc,
    };
    const token = await createLocalToken(user);

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: (err as any).errors[0]?.message || "Validation failed" });
    }
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

localAuthRouter.post("/login", async (req, res) => {
  try {
    const input = loginSchema.parse(req.body);
    const db = getDb();

    const doc = await db.collection("users").findOne({ email: input.email });
    if (!doc) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const user = {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      password: doc.password,
      unionId: doc.unionId,
      role: doc.role || "user",
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      lastSignInAt: doc.lastSignInAt,
    };

    if (!user.password) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(input.password, user.password);
    if (!valid) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = await createLocalToken(user);

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: (err as any).errors[0]?.message || "Validation failed" });
    }
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

const googleLoginSchema = z.object({
  email: z.string().email(),
  name: z.string(),
  avatar: z.string().optional(),
});

localAuthRouter.post("/google-login", async (req, res) => {
  try {
    const input = googleLoginSchema.parse(req.body);
    const db = getDb();

    let doc = await db.collection("users").findOne({ email: input.email });
    let userId: string;

    if (!doc) {
      // Register Google user
      const userDoc = {
        name: input.name,
        email: input.email,
        unionId: `google_${Date.now()}`,
        avatar: input.avatar || null,
        role: "user" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignInAt: new Date(),
      };
      const result = await db.collection("users").insertOne(userDoc);
      userId = result.insertedId.toString();

      await db.collection("profiles").insertOne({
        userId,
        updatedAt: new Date(),
      });

      doc = {
        _id: result.insertedId,
        ...userDoc,
      };
    } else {
      userId = doc._id.toString();
      // Update last sign in
      await db.collection("users").updateOne(
        { _id: doc._id },
        { $set: { lastSignInAt: new Date() } }
      );
    }

    const user = {
      id: userId,
      name: doc.name,
      email: doc.email,
      unionId: doc.unionId,
      role: doc.role || "user",
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      lastSignInAt: doc.lastSignInAt,
    };

    const token = await createLocalToken(user);

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: (err as any).errors[0]?.message || "Validation failed" });
    }
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

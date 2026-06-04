import { z } from "zod";
import bcrypt from "bcryptjs";
import { createRouter, publicQuery } from "./middleware.js";
import { getDb } from "./queries/connection.js";
import { createLocalToken } from "./local-auth.js";

export const localAuthRouter = createRouter({
  signup: publicQuery
    .input(
      z.object({
        name: z.string().min(1, "Name is required"),
        email: z.string().email("Invalid email format"),
        password: z.string().min(6, "Password must be at least 6 characters"),
        confirmPassword: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      if (input.password !== input.confirmPassword) {
        throw new Error("Passwords do not match");
      }

      const db = getDb();

      // Check if email already exists
      const existing = await db.collection("users").findOne({ email: input.email });
      if (existing) {
        throw new Error("Email already registered");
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

      return {
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      };
    }),

  login: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      const doc = await db.collection("users").findOne({ email: input.email });
      if (!doc) {
        throw new Error("Invalid email or password");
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
        throw new Error("Invalid email or password");
      }

      const valid = await bcrypt.compare(input.password, user.password);
      if (!valid) {
        throw new Error("Invalid email or password");
      }

      const token = await createLocalToken(user);

      return {
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      };
    }),

  googleLogin: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        name: z.string(),
        avatar: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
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

      return {
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      };
    }),
});

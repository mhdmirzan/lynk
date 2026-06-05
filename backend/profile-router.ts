import { Router } from "express";
import { z } from "zod";
import { ObjectId } from "mongodb";
import { getDb } from "./queries/connection.js";
import { requireAuth } from "./middleware.js";

export const profileRouter = Router();

const socialLinksSchema = z.object({
  linkedin: z.string().optional(),
  twitter: z.string().optional(),
  github: z.string().optional(),
  website: z.string().optional(),
  instagram: z.string().optional(),
  facebook: z.string().optional(),
});

const experienceItemSchema = z.object({
  company: z.string(),
  role: z.string(),
  period: z.string(),
  description: z.string().optional(),
});

const projectItemSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  link: z.string().optional(),
  techStack: z.array(z.string()).optional(),
});

const contactDetailsSchema = z.object({
  email: z.string().optional(),
  address: z.string().optional(),
  website: z.string().optional(),
  calendar: z.string().optional(),
});

const updateProfileSchema = z.object({
  avatarUrl: z.string().optional(),
  coverUrl: z.string().optional(),
  profession: z.string().optional(),
  title: z.string().optional(),
  bio: z.string().optional(),
  location: z.string().optional(),
  phone: z.string().optional(),
  skills: z.array(z.string()).optional(),
  socialLinks: socialLinksSchema.optional(),
  experience: z.array(experienceItemSchema).optional(),
  projects: z.array(projectItemSchema).optional(),
  contactDetails: contactDetailsSchema.optional(),
});

function buildProfileResponse(user: any, profile: any) {
  return {
    id: user._id ? user._id.toString() : user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatar,
    coverUrl: profile?.coverUrl || null,
    profession: profile?.profession,
    title: profile?.title,
    bio: profile?.bio,
    location: profile?.location,
    phone: profile?.phone,
    skills: (profile?.skills as string[]) || [],
    socialLinks: (profile?.socialLinks as any) || {},
    experience: (profile?.experience as any[]) || [],
    projects: (profile?.projects as any[]) || [],
    contactDetails: (profile?.contactDetails as any) || {},
  };
}

profileRouter.get("/list", async (req, res) => {
  try {
    const db = getDb();
    const allUsers = await db.collection("users").find().toArray();
    const allProfiles = await db.collection("profiles").find().toArray();

    const response = allUsers.map((user) => {
      const userIdStr = user._id.toString();
      const profile = allProfiles.find((p) => p.userId === userIdStr);
      return buildProfileResponse(user, profile);
    });

    return res.json(response);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

profileRouter.get("/my-profile", requireAuth, async (req: any, res) => {
  try {
    const db = getDb();
    const userId = req.user.id;

    let userDoc: any;
    try {
      userDoc = await db.collection("users").findOne({ _id: new ObjectId(userId) });
    } catch {
      return res.status(404).json({ error: "User not found" });
    }
    if (!userDoc) return res.status(404).json({ error: "User not found" });

    const profileDoc = await db.collection("profiles").findOne({ userId });

    return res.json(buildProfileResponse(userDoc, profileDoc));
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

profileRouter.get("/:id", async (req, res) => {
  try {
    const db = getDb();
    const id = req.params.id;

    let userDoc: any;
    try {
      userDoc = await db.collection("users").findOne({ _id: new ObjectId(id) });
    } catch {
      return res.status(404).json({ error: "Profile not found" });
    }
    if (!userDoc) return res.status(404).json({ error: "Profile not found" });

    const profileDoc = await db.collection("profiles").findOne({ userId: id });

    return res.json(buildProfileResponse(userDoc, profileDoc));
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

profileRouter.put("/", requireAuth, async (req: any, res) => {
  try {
    const input = updateProfileSchema.parse(req.body);
    const db = getDb();
    const userId = req.user.id;

    // Handle profile picture update
    if (input.avatarUrl !== undefined) {
      await db.collection("users").updateOne(
        { _id: new ObjectId(userId) },
        { $set: { avatar: input.avatarUrl } }
      );
    }

    // Prepare profile data
    const profileData = { ...input };
    delete profileData.avatarUrl; // stored in users, not profiles

    await db.collection("profiles").updateOne(
      { userId },
      {
        $set: {
          ...profileData,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    const profile = await db.collection("profiles").findOne({ userId });

    return res.json({
      success: true,
      profile: {
        coverUrl: profile?.coverUrl || null,
        profession: profile?.profession,
        title: profile?.title,
        bio: profile?.bio,
        location: profile?.location,
        phone: profile?.phone,
        skills: (profile?.skills as string[]) || [],
        socialLinks: (profile?.socialLinks as any) || {},
        experience: (profile?.experience as any[]) || [],
        projects: (profile?.projects as any[]) || [],
        contactDetails: (profile?.contactDetails as any) || {},
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: (err as any).errors[0]?.message || "Validation failed" });
    }
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

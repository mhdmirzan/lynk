import { Router } from "express";
import bcrypt from "bcryptjs";
import { getDb } from "./queries/connection.js";

export const seedRouter = Router();

const avatarMap: Record<string, string> = {
  "Demo User": "/avatars/dilshan.jpg",
  "Dilshan Perera": "/avatars/dilshan.jpg",
  "Anjali Wijesekara": "/avatars/anjali.jpg",
  "Kavya Jayasuriya": "/avatars/kavya.jpg",
  "Rohan Silva": "/avatars/rohan.jpg",
  "Priya Dissanayake": "/avatars/priya.jpg",
  "Malith Fernando": "/avatars/malith.jpg",
};

seedRouter.post("/run", async (req, res) => {
  try {
    const db = getDb();

    // Check if already seeded
    const existing = await db.collection("users").findOne({ email: "demo@vlink.lk" });
    if (existing) {
      return res.json({ success: true, message: "Already seeded" });
    }

    // Delete existing records
    await db.collection("users").deleteMany({});
    await db.collection("profiles").deleteMany({});

    const sampleProfiles = [
      {
        name: "Demo User",
        email: "demo@vlink.lk",
        password: "demo123",
        title: "Digital Creator & Entrepreneur",
        bio: "Passionate about building digital products that help Sri Lankan professionals grow their online presence. Always exploring new technologies and creative solutions.",
        skills: ["Entrepreneurship", "Digital Marketing", "Product Strategy", "Leadership"],
        location: "Colombo, Sri Lanka",
        phone: "+94 700 000 000",
      },
      {
        name: "Dilshan Perera",
        email: "dilshan@example.lk",
        password: "password123",
        title: "UI/UX Designer & Creative Director",
        bio: "Passionate about creating beautiful digital experiences. Specialized in product design with 5+ years of experience. Love working with startups to bring ideas to life.",
        skills: ["UI Design", "UX Research", "Figma", "Prototyping"],
        location: "Colombo, Sri Lanka",
        phone: "+94 701 234 567",
      },
      {
        name: "Anjali Wijesekara",
        email: "anjali@example.lk",
        password: "password123",
        title: "Full Stack Developer",
        bio: "Building web applications with React, Node.js, and modern tech stacks. Open to freelance projects and collaborations. Tech blogger and community contributor.",
        skills: ["React", "Node.js", "MongoDB", "AWS", "DevOps"],
        location: "Kandy, Sri Lanka",
        phone: "+94 702 456 789",
      },
      {
        name: "Kavya Jayasuriya",
        email: "kavya@example.lk",
        password: "password123",
        title: "Digital Marketing Strategist",
        bio: "Helping brands grow through data-driven marketing strategies. Expertise in social media, SEO, and content marketing. Let's discuss your growth goals!",
        skills: ["Social Media", "SEO", "Content Marketing", "Analytics"],
        location: "Galle, Sri Lanka",
        phone: "+94 703 567 890",
      },
      {
        name: "Rohan Silva",
        email: "rohan@example.lk",
        password: "password123",
        title: "Mobile App Developer",
        bio: "Creating innovative mobile solutions for iOS and Android. Enthusiast of clean code and user-centric design. Coffee lover & tech speaker.",
        skills: ["Swift", "Kotlin", "Flutter", "Firebase"],
        location: "Negombo, Sri Lanka",
        phone: "+94 704 678 901",
      },
      {
        name: "Priya Dissanayake",
        email: "priya@example.lk",
        password: "password123",
        title: "Graphic Designer & Brand Specialist",
        bio: "Creating memorable brand identities and stunning visual communications. Specialized in logo design, branding, and print materials.",
        skills: ["Branding", "Logo Design", "Illustration", "Typography"],
        location: "Matara, Sri Lanka",
        phone: "+94 705 789 012",
      },
      {
        name: "Malith Fernando",
        email: "malith@example.lk",
        password: "password123",
        title: "Data Scientist & AI Enthusiast",
        bio: "Passionate about transforming data into actionable insights. Expertise in machine learning, data analysis, and AI solutions for business challenges.",
        skills: ["Python", "Machine Learning", "Data Analysis", "SQL"],
        location: "Jaffna, Sri Lanka",
        phone: "+94 706 890 123",
      },
    ];

    for (const profile of sampleProfiles) {
      const hashedPassword = await bcrypt.hash(profile.password, 10);
      const userResult = await db.collection("users").insertOne({
        name: profile.name,
        email: profile.email,
        password: hashedPassword,
        unionId: `local_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        avatar: avatarMap[profile.name] || null,
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignInAt: new Date(),
      });

      const userId = userResult.insertedId.toString();

      await db.collection("profiles").insertOne({
        userId,
        title: profile.title,
        bio: profile.bio,
        skills: profile.skills,
        location: profile.location,
        phone: profile.phone,
        updatedAt: new Date(),
      });
    }

    return res.json({ success: true, message: `Seeded ${sampleProfiles.length} profiles` });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

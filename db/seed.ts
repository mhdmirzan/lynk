import { getDb } from "../api/_server/queries/connection.js";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding MongoDB...");
  const db = getDb();

  // Check if demo user exists
  const existing = await db.collection("users").findOne({ email: "demo@vlink.lk" });
  if (existing) {
    console.log("Demo user already exists, skipping seed");
    return;
  }

  // Clear database
  await db.collection("users").deleteMany({});
  await db.collection("profiles").deleteMany({});

  const sampleProfiles = [
    {
      name: "Dilshan Perera",
      email: "dilshan@example.lk",
      title: "UI/UX Designer & Creative Director",
      bio: "Passionate about creating beautiful digital experiences. Specialized in product design with 5+ years of experience. Love working with startups to bring ideas to life.",
      skills: ["UI Design", "UX Research", "Figma", "Prototyping"],
      location: "Colombo, Sri Lanka",
      phone: "+94 701 234 567",
    },
    {
      name: "Anjali Wijesekara",
      email: "anjali@example.lk",
      title: "Full Stack Developer",
      bio: "Building web applications with React, Node.js, and modern tech stacks. Open to freelance projects and collaborations. Tech blogger and community contributor.",
      skills: ["React", "Node.js", "MongoDB", "AWS", "DevOps"],
      location: "Kandy, Sri Lanka",
      phone: "+94 702 456 789",
    },
    {
      name: "Kavya Jayasuriya",
      email: "kavya@example.lk",
      title: "Digital Marketing Strategist",
      bio: "Helping brands grow through data-driven marketing strategies. Expertise in social media, SEO, and content marketing. Let's discuss your growth goals!",
      skills: ["Social Media", "SEO", "Content Marketing", "Analytics"],
      location: "Galle, Sri Lanka",
      phone: "+94 703 567 890",
    },
    {
      name: "Rohan Silva",
      email: "rohan@example.lk",
      title: "Mobile App Developer",
      bio: "Creating innovative mobile solutions for iOS and Android. Enthusiast of clean code and user-centric design. Coffee lover & tech speaker.",
      skills: ["Swift", "Kotlin", "Flutter", "Firebase"],
      location: "Negombo, Sri Lanka",
      phone: "+94 704 678 901",
    },
    {
      name: "Priya Dissanayake",
      email: "priya@example.lk",
      title: "Graphic Designer & Brand Specialist",
      bio: "Creating memorable brand identities and stunning visual communications. Specialized in logo design, branding, and print materials.",
      skills: ["Branding", "Logo Design", "Illustration", "Typography"],
      location: "Matara, Sri Lanka",
      phone: "+94 705 789 012",
    },
    {
      name: "Malith Fernando",
      email: "malith@example.lk",
      title: "Data Scientist & AI Enthusiast",
      bio: "Passionate about transforming data into actionable insights. Expertise in machine learning, data analysis, and AI solutions for business challenges.",
      skills: ["Python", "Machine Learning", "Data Analysis", "SQL"],
      location: "Jaffna, Sri Lanka",
      phone: "+94 706 890 123",
    },
  ];

  // Create demo user
  const demoPassword = await bcrypt.hash("demo123", 10);
  const demoResult = await db.collection("users").insertOne({
    name: "Demo User",
    email: "demo@vlink.lk",
    password: demoPassword,
    unionId: `local_demo_${Date.now()}`,
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignInAt: new Date(),
  });
  const demoUserId = demoResult.insertedId.toString();

  await db.collection("profiles").insertOne({
    userId: demoUserId,
    title: "Digital Creator & Entrepreneur",
    bio: "Passionate about building digital products that help Sri Lankan professionals grow their online presence. Always exploring new technologies and creative solutions.",
    skills: ["Entrepreneurship", "Digital Marketing", "Product Strategy", "Leadership"],
    location: "Colombo, Sri Lanka",
    phone: "+94 700 000 000",
    updatedAt: new Date(),
  });

  console.log("Demo user created: demo@vlink.lk / demo123");

  // Create sample profiles
  for (const profile of sampleProfiles) {
    const password = await bcrypt.hash("password123", 10);
    const result = await db.collection("users").insertOne({
      name: profile.name,
      email: profile.email,
      password,
      unionId: `local_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignInAt: new Date(),
    });
    const userId = result.insertedId.toString();

    await db.collection("profiles").insertOne({
      userId,
      title: profile.title,
      bio: profile.bio,
      skills: profile.skills,
      location: profile.location,
      phone: profile.phone,
      updatedAt: new Date(),
    });

    console.log(`Created profile: ${profile.name}`);
  }

  console.log("Seed completed successfully!");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

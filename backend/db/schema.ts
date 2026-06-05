export interface User {
  id: string;
  unionId: string;
  name: string;
  email?: string;
  password?: string;
  avatar?: string | null;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignInAt: Date;
}

export interface InsertUser {
  id?: string;
  unionId: string;
  name: string;
  email?: string;
  password?: string;
  avatar?: string | null;
  role?: "user" | "admin";
  createdAt?: Date;
  updatedAt?: Date;
  lastSignInAt?: Date;
}

export interface Profile {
  id: string;
  userId: string;
  coverUrl?: string | null;
  profession?: string | null;
  title?: string | null;
  bio?: string | null;
  location?: string | null;
  phone?: string | null;
  skills?: string[] | null;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    website?: string;
    instagram?: string;
    facebook?: string;
  } | null;
  experience?: {
    company: string;
    role: string;
    period: string;
    description?: string;
  }[] | null;
  projects?: {
    name: string;
    description?: string;
    link?: string;
    techStack?: string[];
  }[] | null;
  contactDetails?: {
    email?: string;
    address?: string;
    website?: string;
    calendar?: string;
  } | null;
  updatedAt: Date;
}

export interface InsertProfile {
  id?: string;
  userId: string;
  coverUrl?: string;
  profession?: string;
  title?: string;
  bio?: string;
  location?: string;
  phone?: string;
  skills?: string[];
  socialLinks?: Profile["socialLinks"];
  experience?: Profile["experience"];
  projects?: Profile["projects"];
  contactDetails?: Profile["contactDetails"];
  updatedAt?: Date;
}

export type SocialLinks = NonNullable<Profile["socialLinks"]>;
export type Experience = NonNullable<Profile["experience"]>[number];
export type Project = NonNullable<Profile["projects"]>[number];
export type ContactDetails = NonNullable<Profile["contactDetails"]>;

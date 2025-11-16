import { boolean, double, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended to support both recruiter and applicant roles.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "recruiter", "applicant"]).default("user").notNull(),
  companyName: text("companyName"),
  timezone: varchar("timezone", { length: 64 }).default("UTC"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Companies table - stores company profiles created by recruiters
 */
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  logoUrl: text("logoUrl"),
  website: text("website"),
  contactEmail: varchar("contactEmail", { length: 320 }),
  phoneWhatsapp: varchar("phoneWhatsapp", { length: 50 }),
  streetAddress: text("streetAddress"),
  city: varchar("city", { length: 255 }),
  postalCode: varchar("postalCode", { length: 20 }),
  country: varchar("country", { length: 100 }),
  latitude: double("latitude"),
  longitude: double("longitude"),
  facebookUrl: text("facebookUrl"),
  instagramUrl: text("instagramUrl"),
  tiktokUrl: text("tiktokUrl"),
  youtubeUrl: text("youtubeUrl"),
  offeredActivities: text("offeredActivities"), // JSON array
  offeredServices: text("offeredServices"), // JSON array
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Jobs table - stores all job postings
 */
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  jobType: varchar("jobType", { length: 50 }),
  experienceLevel: varchar("experienceLevel", { length: 50 }),
  startDate: timestamp("startDate"),
  country: varchar("country", { length: 100 }).notNull(),
  city: varchar("city", { length: 255 }),
  salaryBenefits: text("salaryBenefits"),
  qualifications: text("qualifications"),
  imageUrl: text("imageUrl"),
  pdfUrl: text("pdfUrl"),
  slug: varchar("slug", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["active", "inactive", "draft"]).default("active").notNull(),
  deleted: boolean("deleted").default(false).notNull(),
  viewCount: int("viewCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Job = typeof jobs.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;

/**
 * Job activities - many-to-many relationship between jobs and watersport activities
 */
export const jobActivities = mysqlTable("jobActivities", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  activity: varchar("activity", { length: 100 }).notNull(),
});

export type JobActivity = typeof jobActivities.$inferSelect;
export type InsertJobActivity = typeof jobActivities.$inferInsert;

/**
 * Job occupational areas - many-to-many relationship
 */
export const jobOccupationalAreas = mysqlTable("jobOccupationalAreas", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  area: varchar("area", { length: 100 }).notNull(),
});

export type JobOccupationalArea = typeof jobOccupationalAreas.$inferSelect;
export type InsertJobOccupationalArea = typeof jobOccupationalAreas.$inferInsert;

/**
 * Job languages - many-to-many relationship
 */
export const jobLanguages = mysqlTable("jobLanguages", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  language: varchar("language", { length: 50 }).notNull(),
});

export type JobLanguage = typeof jobLanguages.$inferSelect;
export type InsertJobLanguage = typeof jobLanguages.$inferInsert;

/**
 * Resumes table - stores applicant resumes/CVs
 */
export const resumes = mysqlTable("resumes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  fileUrl: text("fileUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = typeof resumes.$inferInsert;

/**
 * Favorites table - stores user favorites (jobs)
 */
export const favorites = mysqlTable("favorites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobId: int("jobId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Favorite = typeof favorites.$inferSelect;
export type InsertFavorite = typeof favorites.$inferInsert;

/**
 * Contact messages table - stores messages submitted via contact form
 */
export const contactMessages = mysqlTable("contactMessages", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = typeof contactMessages.$inferInsert;

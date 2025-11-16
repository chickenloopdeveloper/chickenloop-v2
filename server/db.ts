import { eq, and, desc, like, or, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  companies,
  jobs,
  jobActivities,
  jobOccupationalAreas,
  jobLanguages,
  resumes,
  favorites,
  contactMessages,
  InsertCompany,
  InsertJob,
  InsertJobActivity,
  InsertJobOccupationalArea,
  InsertJobLanguage,
  InsertResume,
  InsertFavorite,
  InsertContactMessage,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "companyName", "timezone"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Company helpers
export async function createCompany(company: InsertCompany) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(companies).values(company);
  return result;
}

export async function getCompanyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCompanyByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(companies).where(eq(companies.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateCompany(id: number, data: Partial<InsertCompany>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(companies).set(data).where(eq(companies.id, id));
}

// Job helpers
export async function createJob(job: InsertJob) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(jobs).values(job);
  return result;
}

export async function getJobById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(jobs).where(and(eq(jobs.id, id), eq(jobs.deleted, false))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getJobBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(jobs).where(and(eq(jobs.slug, slug), eq(jobs.deleted, false))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getJobs(filters: {
  page?: number;
  perPage?: number;
  sport?: string;
  country?: string;
  search?: string;
  companyId?: number;
  status?: string;
}) {
  const db = await getDb();
  if (!db) return { jobs: [], total: 0 };

  const page = filters.page || 1;
  const perPage = filters.perPage || 9;
  const offset = (page - 1) * perPage;

  let query = db.select().from(jobs);
  const conditions = [];

  // Always exclude deleted jobs
  conditions.push(eq(jobs.deleted, false));

  if (filters.status) {
    conditions.push(eq(jobs.status, filters.status as any));
  } else {
    conditions.push(eq(jobs.status, "active"));
  }

  if (filters.country) {
    conditions.push(eq(jobs.country, filters.country));
  }

  if (filters.companyId) {
    conditions.push(eq(jobs.companyId, filters.companyId));
  }

  if (filters.search) {
    conditions.push(
      or(
        like(jobs.title, `%${filters.search}%`),
        like(jobs.description, `%${filters.search}%`)
      )!
    );
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)!) as any;
  }

  // Get total count
  const countQuery = db
    .select({ count: sql<number>`count(*)` })
    .from(jobs);

  if (conditions.length > 0) {
    (countQuery as any).where(and(...conditions)!);
  }

  const countResult = await countQuery;
  const total = Number(countResult[0]?.count || 0);

  // Get paginated results
  const results = await (query as any)
    .orderBy(desc(jobs.createdAt))
    .limit(perPage)
    .offset(offset);

  // If sport filter is provided, filter by activity
  let filteredResults = results;
  if (filters.sport) {
    const jobIds = results.map((j: any) => j.id);
    if (jobIds.length > 0) {
      const activitiesResult = await db
        .select()
        .from(jobActivities)
        .where(
          and(
            inArray(jobActivities.jobId, jobIds),
            eq(jobActivities.activity, filters.sport)
          )!
        );

      const matchingJobIds = activitiesResult.map((a) => a.jobId);
      filteredResults = results.filter((j: any) => matchingJobIds.includes(j.id));
    } else {
      filteredResults = [];
    }
  }

  return { jobs: filteredResults, total };
}

export async function updateJob(id: number, data: Partial<InsertJob>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(jobs).set(data).where(eq(jobs.id, id));
}

export async function deleteJob(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(jobs).where(eq(jobs.id, id));
}

export async function softDeleteJobs(ids: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const id of ids) {
    await db.update(jobs).set({ deleted: true }).where(eq(jobs.id, id));
  }
}

export async function incrementJobViewCount(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(jobs)
    .set({ viewCount: sql`${jobs.viewCount} + 1` })
    .where(eq(jobs.id, id));
}

// Job activities helpers
export async function addJobActivities(jobId: number, activities: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const values = activities.map((activity) => ({ jobId, activity }));
  await db.insert(jobActivities).values(values);
}

export async function getJobActivities(jobId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(jobActivities).where(eq(jobActivities.jobId, jobId));
}

export async function deleteJobActivities(jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(jobActivities).where(eq(jobActivities.jobId, jobId));
}

// Job occupational areas helpers
export async function addJobOccupationalAreas(jobId: number, areas: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const values = areas.map((area) => ({ jobId, area }));
  await db.insert(jobOccupationalAreas).values(values);
}

export async function getJobOccupationalAreas(jobId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(jobOccupationalAreas).where(eq(jobOccupationalAreas.jobId, jobId));
}

export async function deleteJobOccupationalAreas(jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(jobOccupationalAreas).where(eq(jobOccupationalAreas.jobId, jobId));
}

// Job languages helpers
export async function addJobLanguages(jobId: number, languages: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const values = languages.map((language) => ({ jobId, language }));
  await db.insert(jobLanguages).values(values);
}

export async function getJobLanguages(jobId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(jobLanguages).where(eq(jobLanguages.jobId, jobId));
}

export async function deleteJobLanguages(jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(jobLanguages).where(eq(jobLanguages.jobId, jobId));
}

// Resume helpers
export async function createResume(resume: InsertResume) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(resumes).values(resume);
  return result;
}

export async function getResumeByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(resumes).where(eq(resumes.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getResumes(page: number = 1, perPage: number = 10, search?: string) {
  const db = await getDb();
  if (!db) return { resumes: [], total: 0 };

  const offset = (page - 1) * perPage;

  let query = db.select().from(resumes);

  if (search) {
    query = query.where(
      or(
        like(resumes.title, `%${search}%`),
        like(resumes.content, `%${search}%`)
      )!
    ) as any;
  }

  const countQuery = db.select({ count: sql<number>`count(*)` }).from(resumes);
  if (search) {
    (countQuery as any).where(
      or(
        like(resumes.title, `%${search}%`),
        like(resumes.content, `%${search}%`)
      )!
    );
  }

  const countResult = await countQuery;
  const total = Number(countResult[0]?.count || 0);

  const results = await (query as any)
    .orderBy(desc(resumes.createdAt))
    .limit(perPage)
    .offset(offset);

  return { resumes: results, total };
}

export async function updateResume(userId: number, data: Partial<InsertResume>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(resumes).set(data).where(eq(resumes.userId, userId));
}

// Favorites helpers
export async function addFavorite(userId: number, jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(favorites).values({ userId, jobId });
}

export async function removeFavorite(userId: number, jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.jobId, jobId))!);
}

export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(favorites).where(eq(favorites.userId, userId));
}

export async function isFavorite(userId: number, jobId: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(favorites)
    .where(and(eq(favorites.userId, userId), eq(favorites.jobId, jobId))!)
    .limit(1);

  return result.length > 0;
}

// Contact message helpers
export async function createContactMessage(message: InsertContactMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(contactMessages).values(message);
  return result;
}

// Helper to get distinct countries from jobs
export async function getDistinctCountries() {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .selectDistinct({ country: jobs.country })
    .from(jobs)
    .where(eq(jobs.status, "active"))
    .orderBy(jobs.country);

  return result.map((r) => r.country).filter(Boolean);
}

// Helper to get distinct activities
export async function getDistinctActivities() {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .selectDistinct({ activity: jobActivities.activity })
    .from(jobActivities)
    .orderBy(jobActivities.activity);

  return result.map((r) => r.activity).filter(Boolean);
}

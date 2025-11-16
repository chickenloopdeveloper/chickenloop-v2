import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { TRPCError } from "@trpc/server";

// Helper to generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .substring(0, 100);
}

// Helper to generate unique slug
async function generateUniqueSlug(title: string): Promise<string> {
  let slug = generateSlug(title);
  let counter = 1;
  
  while (await db.getJobBySlug(slug)) {
    slug = `${generateSlug(title)}-${counter}`;
    counter++;
  }
  
  return slug;
}

// Helper to format relative time
function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffMonths = Math.floor(diffDays / 30);
  
  if (diffMonths > 0) {
    return `${diffMonths} month${diffMonths > 1 ? "s" : ""} ago`;
  } else if (diffDays > 0) {
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  } else {
    return "Today";
  }
}

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    updateProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().optional(),
          email: z.string().email().optional(),
          companyName: z.string().optional(),
          timezone: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.upsertUser({
          openId: ctx.user.openId,
          ...input,
        });
        return { success: true };
      }),
  }),

  jobs: router({
    list: publicProcedure
      .input(
        z.object({
          page: z.number().default(1),
          perPage: z.number().default(9),
          sport: z.string().optional(),
          country: z.string().optional(),
          search: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const result = await db.getJobs(input);
        
        // Enrich with company info and relative time
        const enrichedJobs = await Promise.all(
          result.jobs.map(async (job: any) => {
            const company = await db.getCompanyById(job.companyId);
            return {
              ...job,
              companyName: company?.name || "",
              companyLogo: company?.logoUrl || "",
              postedAgo: getRelativeTime(new Date(job.createdAt)),
            };
          })
        );

        return {
          jobs: enrichedJobs,
          total: result.total,
          page: input.page,
          perPage: input.perPage,
          totalPages: Math.ceil(result.total / input.perPage),
        };
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const job = await db.getJobById(input.id);
        if (!job) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }

        // Increment view count
        await db.incrementJobViewCount(input.id);

        // Get related data
        const company = await db.getCompanyById(job.companyId);
        const activities = await db.getJobActivities(input.id);
        const occupationalAreas = await db.getJobOccupationalAreas(input.id);
        const languages = await db.getJobLanguages(input.id);

        return {
          ...job,
          company: company
            ? {
                id: company.id,
                name: company.name,
                logoUrl: company.logoUrl,
                website: company.website,
                contactEmail: company.contactEmail,
                phoneWhatsapp: company.phoneWhatsapp,
              }
            : null,
          activities: activities.map((a) => a.activity),
          occupationalAreas: occupationalAreas.map((a) => a.area),
          languages: languages.map((l) => l.language),
          postedAgo: getRelativeTime(new Date(job.createdAt)),
        };
      }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const job = await db.getJobBySlug(input.slug);
        if (!job) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }

        // Increment view count
        await db.incrementJobViewCount(job.id);

        // Get related data
        const company = await db.getCompanyById(job.companyId);
        const activities = await db.getJobActivities(job.id);
        const occupationalAreas = await db.getJobOccupationalAreas(job.id);
        const languages = await db.getJobLanguages(job.id);

        return {
          ...job,
          company: company
            ? {
                id: company.id,
                name: company.name,
                logoUrl: company.logoUrl,
                website: company.website,
                contactEmail: company.contactEmail,
                phoneWhatsapp: company.phoneWhatsapp,
              }
            : null,
          activities: activities.map((a) => a.activity),
          occupationalAreas: occupationalAreas.map((a) => a.area),
          languages: languages.map((l) => l.language),
          postedAgo: getRelativeTime(new Date(job.createdAt)),
        };
      }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string(),
          description: z.string(),
          jobType: z.string().optional(),
          experienceLevel: z.string().optional(),
          startDate: z.string().optional(),
          country: z.string(),
          city: z.string().optional(),
          salaryBenefits: z.string().optional(),
          qualifications: z.string().optional(),
          activities: z.array(z.string()),
          occupationalAreas: z.array(z.string()),
          languages: z.array(z.string()),
          image: z.string().optional(), // base64
          pdf: z.string().optional(), // base64
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Get or create company for this user
        let company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          // Create company from user's company name
          const result = await db.createCompany({
            userId: ctx.user.id,
            name: ctx.user.companyName || "Unnamed Company",
          });
          company = await db.getCompanyById(Number(result[0].insertId));
        }

        if (!company) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create company",
          });
        }

        // Handle image upload
        let imageUrl: string | undefined;
        if (input.image) {
          const imageBuffer = Buffer.from(input.image.split(",")[1], "base64");
          const imageKey = `jobs/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
          const { url } = await storagePut(imageKey, imageBuffer, "image/jpeg");
          imageUrl = url;
        }

        // Handle PDF upload
        let pdfUrl: string | undefined;
        if (input.pdf) {
          const pdfBuffer = Buffer.from(input.pdf.split(",")[1], "base64");
          const pdfKey = `jobs/${Date.now()}-${Math.random().toString(36).substring(7)}.pdf`;
          const { url } = await storagePut(pdfKey, pdfBuffer, "application/pdf");
          pdfUrl = url;
        }

        // Generate unique slug
        const slug = await generateUniqueSlug(input.title);

        // Create job
        const jobResult = await db.createJob({
          companyId: company.id,
          title: input.title,
          description: input.description,
          jobType: input.jobType,
          experienceLevel: input.experienceLevel,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          country: input.country,
          city: input.city,
          salaryBenefits: input.salaryBenefits,
          qualifications: input.qualifications,
          imageUrl,
          pdfUrl,
          slug,
          status: "active",
        });

        const jobId = Number(jobResult[0].insertId);

        // Add activities, occupational areas, and languages
        if (input.activities.length > 0) {
          await db.addJobActivities(jobId, input.activities);
        }
        if (input.occupationalAreas.length > 0) {
          await db.addJobOccupationalAreas(jobId, input.occupationalAreas);
        }
        if (input.languages.length > 0) {
          await db.addJobLanguages(jobId, input.languages);
        }

        return { id: jobId, slug };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          jobType: z.string().optional(),
          experienceLevel: z.string().optional(),
          startDate: z.string().optional(),
          country: z.string().optional(),
          city: z.string().optional(),
          salaryBenefits: z.string().optional(),
          qualifications: z.string().optional(),
          activities: z.array(z.string()).optional(),
          occupationalAreas: z.array(z.string()).optional(),
          languages: z.array(z.string()).optional(),
          status: z.enum(["active", "inactive", "draft"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const job = await db.getJobById(input.id);
        if (!job) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }

        const company = await db.getCompanyById(job.companyId);
        if (!company || company.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        const { id, activities, occupationalAreas, languages, ...updateData } = input;

        // Update job
        if (Object.keys(updateData).length > 0) {
          await db.updateJob(id, updateData as any);
        }

        // Update activities
        if (activities) {
          await db.deleteJobActivities(id);
          if (activities.length > 0) {
            await db.addJobActivities(id, activities);
          }
        }

        // Update occupational areas
        if (occupationalAreas) {
          await db.deleteJobOccupationalAreas(id);
          if (occupationalAreas.length > 0) {
            await db.addJobOccupationalAreas(id, occupationalAreas);
          }
        }

        // Update languages
        if (languages) {
          await db.deleteJobLanguages(id);
          if (languages.length > 0) {
            await db.addJobLanguages(id, languages);
          }
        }

        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const job = await db.getJobById(input.id);
        if (!job) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }

        const company = await db.getCompanyById(job.companyId);
        if (!company || company.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        await db.deleteJob(input.id);
        return { success: true };
      }),

    softDelete: protectedProcedure
      .input(z.object({ ids: z.array(z.number()) }))
      .mutation(async ({ ctx, input }) => {
        // Verify all jobs belong to the user
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new TRPCError({ code: "FORBIDDEN", message: "No company found" });
        }

        for (const id of input.ids) {
          const job = await db.getJobById(id);
          if (!job || job.companyId !== company.id) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized to delete this job" });
          }
        }

        // Soft delete all jobs
        await db.softDeleteJobs(input.ids);
        return { success: true, count: input.ids.length };
      }),

    myJobs: protectedProcedure.query(async ({ ctx }) => {
      const company = await db.getCompanyByUserId(ctx.user.id);
      if (!company) {
        return { jobs: [], total: 0 };
      }

      const result = await db.getJobs({ companyId: company.id, status: undefined, perPage: 1000 });
      
      const enrichedJobs = result.jobs.map((job: any) => ({
        ...job,
        postedAgo: getRelativeTime(new Date(job.createdAt)),
      }));

      return {
        jobs: enrichedJobs,
        total: result.total,
      };
    }),
  }),

  companies: router({
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const company = await db.getCompanyById(input.id);
        if (!company) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Company not found" });
        }

        // Get company's active jobs
        const jobsResult = await db.getJobs({ companyId: input.id });

        return {
          ...company,
          offeredActivities: company.offeredActivities
            ? JSON.parse(company.offeredActivities)
            : [],
          offeredServices: company.offeredServices
            ? JSON.parse(company.offeredServices)
            : [],
          currentJobs: jobsResult.jobs,
        };
      }),

    getMine: protectedProcedure.query(async ({ ctx }) => {
      const company = await db.getCompanyByUserId(ctx.user.id);
      if (!company) {
        return null;
      }

      return {
        ...company,
        offeredActivities: company.offeredActivities
          ? JSON.parse(company.offeredActivities)
          : [],
        offeredServices: company.offeredServices
          ? JSON.parse(company.offeredServices)
          : [],
      };
    }),

    update: protectedProcedure
      .input(
        z.object({
          name: z.string().optional(),
          description: z.string().optional(),
          website: z.string().optional(),
          contactEmail: z.string().optional(),
          phoneWhatsapp: z.string().optional(),
          streetAddress: z.string().optional(),
          city: z.string().optional(),
          postalCode: z.string().optional(),
          country: z.string().optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          facebookUrl: z.string().optional(),
          instagramUrl: z.string().optional(),
          tiktokUrl: z.string().optional(),
          youtubeUrl: z.string().optional(),
          offeredActivities: z.array(z.string()).optional(),
          offeredServices: z.array(z.string()).optional(),
          logo: z.string().optional(), // base64
        })
      )
      .mutation(async ({ ctx, input }) => {
        let company = await db.getCompanyByUserId(ctx.user.id);

        // Handle logo upload
        let logoUrl: string | undefined;
        if (input.logo) {
          const logoBuffer = Buffer.from(input.logo.split(",")[1], "base64");
          const logoKey = `companies/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
          const { url } = await storagePut(logoKey, logoBuffer, "image/jpeg");
          logoUrl = url;
        }

        const updateData: any = { ...input };
        delete updateData.logo;

        if (logoUrl) {
          updateData.logoUrl = logoUrl;
        }

        if (input.offeredActivities) {
          updateData.offeredActivities = JSON.stringify(input.offeredActivities);
        }
        if (input.offeredServices) {
          updateData.offeredServices = JSON.stringify(input.offeredServices);
        }

        if (!company) {
          // Create new company
          await db.createCompany({
            userId: ctx.user.id,
            name: input.name || ctx.user.companyName || "Unnamed Company",
            ...updateData,
          });
        } else {
          // Update existing company
          await db.updateCompany(company.id, updateData);
        }

        return { success: true };
      }),
  }),

  resumes: router({
    list: protectedProcedure
      .input(
        z.object({
          page: z.number().default(1),
          perPage: z.number().default(10),
          search: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const result = await db.getResumes(input.page, input.perPage, input.search);

        // Enrich with user info
        const enrichedResumes = await Promise.all(
          result.resumes.map(async (resume: any) => {
            const user = await db.getUserById(resume.userId);
            return {
              ...resume,
              user: user
                ? {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                  }
                : null,
            };
          })
        );

        return {
          resumes: enrichedResumes,
          total: result.total,
          page: input.page,
          perPage: input.perPage,
        };
      }),

    getMine: protectedProcedure.query(async ({ ctx }) => {
      return await db.getResumeByUserId(ctx.user.id);
    }),

    createOrUpdate: protectedProcedure
      .input(
        z.object({
          title: z.string(),
          content: z.string(),
          file: z.string().optional(), // base64
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Handle file upload
        let fileUrl: string | undefined;
        if (input.file) {
          const fileBuffer = Buffer.from(input.file.split(",")[1], "base64");
          const fileKey = `resumes/${Date.now()}-${Math.random().toString(36).substring(7)}.pdf`;
          const { url } = await storagePut(fileKey, fileBuffer, "application/pdf");
          fileUrl = url;
        }

        const existing = await db.getResumeByUserId(ctx.user.id);

        if (existing) {
          await db.updateResume(ctx.user.id, {
            title: input.title,
            content: input.content,
            fileUrl: fileUrl || existing.fileUrl,
          });
        } else {
          await db.createResume({
            userId: ctx.user.id,
            title: input.title,
            content: input.content,
            fileUrl,
          });
        }

        return { success: true };
      }),
  }),

  favorites: router({
    add: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.addFavorite(ctx.user.id, input.jobId);
        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeFavorite(ctx.user.id, input.jobId);
        return { success: true };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const favorites = await db.getUserFavorites(ctx.user.id);
      
      // Get job details for each favorite
      const jobs = await Promise.all(
        favorites.map(async (fav) => {
          const job = await db.getJobById(fav.jobId);
          if (!job) return null;
          
          const company = await db.getCompanyById(job.companyId);
          return {
            ...job,
            companyName: company?.name || "",
            companyLogo: company?.logoUrl || "",
            postedAgo: getRelativeTime(new Date(job.createdAt)),
          };
        })
      );

      return jobs.filter(Boolean);
    }),

    check: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.isFavorite(ctx.user.id, input.jobId);
      }),
  }),

  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string(),
          email: z.string().email(),
          subject: z.string(),
          message: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createContactMessage(input);
        return { success: true, message: "Your message has been sent successfully." };
      }),
  }),

  metadata: router({
    countries: publicProcedure.query(async () => {
      return await db.getDistinctCountries();
    }),
    activities: publicProcedure.query(async () => {
      return await db.getDistinctActivities();
    }),
  }),
});

export type AppRouter = typeof appRouter;

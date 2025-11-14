import { drizzle } from "drizzle-orm/mysql2";
import { users, companies, jobs, jobActivities, jobOccupationalAreas, jobLanguages } from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

async function seed() {
  console.log("Starting seed...");

  // Create a sample recruiter user
  const [userResult] = await db.insert(users).values({
    openId: "seed-recruiter-001",
    name: "John Recruiter",
    email: "recruiter@chickenloop.com",
    role: "recruiter",
    companyName: "Paradise Watersports",
  });

  const userId = Number(userResult.insertId);
  console.log(`Created user with ID: ${userId}`);

  // Create sample companies
  const companies_data = [
    {
      userId: userId,
      name: "Paradise Watersports",
      description: "Leading kitesurfing and wingfoil school in the Caribbean. We offer world-class instruction and equipment in a tropical paradise setting.",
      website: "https://paradisewatersports.com",
      contactEmail: "jobs@paradisewatersports.com",
      phoneWhatsapp: "+1-555-0100",
      city: "Cabarete",
      country: "Dominican Republic",
      offeredActivities: JSON.stringify(["kitesurfing", "wing foiling", "paddle boarding (SUP)"]),
      offeredServices: JSON.stringify(["Lessons", "Equipment Rental", "Shop"]),
    },
    {
      userId: userId,
      name: "Mediterranean Surf Academy",
      description: "Premier surf and SUP school on the beautiful coast of Spain. Join our team and work in one of Europe's best surf destinations.",
      website: "https://medsurfacademy.com",
      contactEmail: "careers@medsurfacademy.com",
      phoneWhatsapp: "+34-555-0200",
      city: "Tarifa",
      country: "Spain",
      offeredActivities: JSON.stringify(["surfing", "kitesurfing", "paddle boarding (SUP)"]),
      offeredServices: JSON.stringify(["Lessons", "Equipment Rental", "Accommodation"]),
    },
    {
      userId: userId,
      name: "Thai Dive Center",
      description: "PADI 5-star dive center offering incredible diving experiences in the Andaman Sea. Looking for passionate dive professionals.",
      website: "https://thaidivecenter.com",
      contactEmail: "hr@thaidivecenter.com",
      phoneWhatsapp: "+66-555-0300",
      city: "Phuket",
      country: "Thailand",
      offeredActivities: JSON.stringify(["scuba-diving", "snorkeling"]),
      offeredServices: JSON.stringify(["Lessons", "Equipment Rental", "Shop"]),
    },
  ];

  const companyIds = [];
  for (const company of companies_data) {
    const [result] = await db.insert(companies).values(company);
    companyIds.push(Number(result.insertId));
  }
  console.log(`Created ${companyIds.length} companies`);

  // Create sample jobs
  const jobs_data = [
    {
      companyId: companyIds[0],
      title: "Kitesurfing Instructor - IKO Certified",
      description: `We are seeking an experienced and enthusiastic IKO certified kitesurfing instructor to join our team in beautiful Cabarete, Dominican Republic.

**About the Role:**
As a kitesurfing instructor, you will be responsible for teaching students of all levels, from complete beginners to advanced riders looking to improve their skills. You'll work with our world-class equipment and teach in perfect conditions year-round.

**Responsibilities:**
- Conduct kitesurfing lessons for individuals and groups
- Ensure student safety at all times
- Maintain and care for equipment
- Provide excellent customer service
- Assist with beach operations

**What We Offer:**
- Competitive salary based on experience
- Accommodation provided
- Use of all equipment
- Work in paradise with consistent wind conditions
- International team environment`,
      jobType: "Full-time",
      experienceLevel: "Mid-level",
      startDate: new Date("2025-03-01"),
      country: "Dominican Republic",
      city: "Cabarete",
      salaryBenefits: "1500-2500 USD per month depending on experience, plus accommodation, equipment use, and performance bonuses",
      qualifications: "IKO Level 1 or 2 instructor certification required. First aid certification preferred. Fluent English required.",
      slug: "kitesurfing-instructor-iko-certified-cabarete",
      status: "active",
    },
    {
      companyId: companyIds[0],
      title: "Wing Foil Instructor",
      description: `Join our expanding wing foil program! We're looking for a skilled wing foil instructor to teach this exciting new sport to our eager students.

**About the Position:**
Wing foiling is the fastest-growing watersport, and we need passionate instructors to meet the demand. You'll teach on flat water and in waves, helping students progress from their first flights to advanced maneuvers.

**What You'll Do:**
- Teach wing foil lessons to beginners and intermediate students
- Demonstrate proper technique and safety procedures
- Maintain equipment and ensure student safety
- Create a fun and encouraging learning environment

**Benefits:**
- Great salary package
- Shared accommodation near the beach
- Access to latest wing foil equipment
- Professional development opportunities`,
      jobType: "Full-time",
      experienceLevel: "Mid-level",
      startDate: new Date("2025-04-01"),
      country: "Dominican Republic",
      city: "Cabarete",
      salaryBenefits: "1800-2800 USD per month, accommodation included, equipment provided",
      qualifications: "Advanced wing foil skills required. Teaching experience preferred. CPR/First Aid certification a plus.",
      slug: "wing-foil-instructor-cabarete",
      status: "active",
    },
    {
      companyId: companyIds[1],
      title: "Surf School Manager",
      description: `Mediterranean Surf Academy is seeking an experienced surf school manager to oversee our operations in Tarifa, Spain.

**Position Overview:**
As our Surf School Manager, you'll be responsible for the day-to-day operations of our busy surf school, managing a team of instructors, and ensuring excellent customer experiences.

**Key Responsibilities:**
- Manage team of 8-12 surf instructors
- Oversee lesson scheduling and bookings
- Maintain equipment inventory
- Handle customer inquiries and feedback
- Coordinate with accommodation partners
- Manage social media presence
- Ensure safety standards are met

**Requirements:**
- 3+ years experience in watersports management
- Strong leadership and communication skills
- Fluent in English and Spanish
- ISA or equivalent surf instructor certification
- Business management experience preferred`,
      jobType: "Full-time",
      experienceLevel: "Senior",
      startDate: new Date("2025-02-15"),
      country: "Spain",
      city: "Tarifa",
      salaryBenefits: "2500-3500 EUR per month, performance bonuses, accommodation assistance, health insurance",
      qualifications: "Management experience required. ISA instructor certification. Fluent English and Spanish. EU work permit.",
      slug: "surf-school-manager-tarifa-spain",
      status: "active",
    },
    {
      companyId: companyIds[1],
      title: "Kitesurfing and SUP Instructor",
      description: `Multi-sport instructor position at one of Europe's premier watersports destinations!

**About the Role:**
We're looking for a versatile instructor who can teach both kitesurfing and stand-up paddleboarding. Tarifa offers world-class conditions for both sports, and you'll have the opportunity to work with students from around the globe.

**What We're Looking For:**
- Certified kitesurf instructor (IKO, VDWS, or equivalent)
- SUP instructor certification or extensive experience
- Excellent communication skills
- Passion for teaching and watersports
- Team player with positive attitude

**Season Details:**
- March to November (9 months)
- Potential for year-round position
- Flexible schedule
- International team environment`,
      jobType: "Seasonal",
      experienceLevel: "Mid-level",
      startDate: new Date("2025-03-15"),
      country: "Spain",
      city: "Tarifa",
      salaryBenefits: "1800-2500 EUR per month, shared accommodation available, equipment provided, end-of-season bonus",
      qualifications: "IKO or equivalent kitesurf certification. SUP teaching experience. English required, Spanish a plus.",
      slug: "kitesurfing-sup-instructor-tarifa",
      status: "active",
    },
    {
      companyId: companyIds[2],
      title: "PADI Divemaster / Instructor",
      description: `Thai Dive Center is looking for qualified dive professionals to join our team in beautiful Phuket!

**Position Details:**
Work at a 5-star PADI dive center in one of the world's best diving destinations. You'll lead dive trips to the Similan Islands, Phi Phi Islands, and local dive sites, working with divers of all levels.

**Responsibilities:**
- Lead certified divers on boat trips
- Assist with PADI courses
- Conduct dive briefings and ensure diver safety
- Maintain dive equipment
- Provide excellent customer service
- Help with shop operations

**What We Offer:**
- Competitive salary
- Accommodation provided
- Free diving
- Opportunities for professional development
- Work in tropical paradise
- International work environment`,
      jobType: "Full-time",
      experienceLevel: "Mid-level",
      startDate: new Date("2025-03-01"),
      country: "Thailand",
      city: "Phuket",
      salaryBenefits: "35,000-50,000 THB per month (approximately 1000-1400 USD), accommodation, free diving, dive gear provided",
      qualifications: "PADI Divemaster or Instructor certification required. Minimum 100 logged dives. First aid and CPR certified. Good English communication skills.",
      slug: "padi-divemaster-instructor-phuket",
      status: "active",
    },
    {
      companyId: companyIds[2],
      title: "Dive Shop Retail Manager",
      description: `Manage our busy dive shop and retail operations in Phuket, Thailand.

**About the Position:**
We're seeking an experienced retail manager with a passion for diving to oversee our dive shop operations. You'll manage inventory, staff, and customer service while working in a dynamic dive center environment.

**Key Duties:**
- Manage dive shop retail operations
- Oversee inventory and ordering
- Train and supervise retail staff
- Handle customer inquiries and sales
- Coordinate with dive operations team
- Manage point-of-sale system
- Create promotional displays

**Ideal Candidate:**
- Retail management experience
- Scuba diving certification (any level)
- Strong organizational skills
- Customer service oriented
- Comfortable with inventory systems`,
      jobType: "Full-time",
      experienceLevel: "Mid-level",
      startDate: new Date("2025-02-01"),
      country: "Thailand",
      city: "Phuket",
      salaryBenefits: "40,000-55,000 THB per month, accommodation assistance, staff discounts, diving opportunities",
      qualifications: "2+ years retail management experience. Scuba certification preferred. English fluency required. POS system experience.",
      slug: "dive-shop-retail-manager-phuket",
      status: "active",
    },
  ];

  const jobIds = [];
  for (const job of jobs_data) {
    const [result] = await db.insert(jobs).values(job);
    jobIds.push(Number(result.insertId));
  }
  console.log(`Created ${jobIds.length} jobs`);

  // Add activities for each job
  const activitiesData = [
    { jobId: jobIds[0], activities: ["kitesurfing"] },
    { jobId: jobIds[1], activities: ["wing foiling"] },
    { jobId: jobIds[2], activities: ["surfing", "kitesurfing"] },
    { jobId: jobIds[3], activities: ["kitesurfing", "paddle boarding (SUP)"] },
    { jobId: jobIds[4], activities: ["scuba-diving"] },
    { jobId: jobIds[5], activities: ["scuba-diving"] },
  ];

  for (const { jobId, activities } of activitiesData) {
    for (const activity of activities) {
      await db.insert(jobActivities).values({ jobId, activity });
    }
  }
  console.log("Added job activities");

  // Add occupational areas
  const areasData = [
    { jobId: jobIds[0], areas: ["Instructor / Coach"] },
    { jobId: jobIds[1], areas: ["Instructor / Coach"] },
    { jobId: jobIds[2], areas: ["Management", "Instructor / Coach"] },
    { jobId: jobIds[3], areas: ["Instructor / Coach"] },
    { jobId: jobIds[4], areas: ["Instructor / Coach"] },
    { jobId: jobIds[5], areas: ["Management", "Sales / Retail"] },
  ];

  for (const { jobId, areas } of areasData) {
    for (const area of areas) {
      await db.insert(jobOccupationalAreas).values({ jobId, area });
    }
  }
  console.log("Added occupational areas");

  // Add languages
  const languagesData = [
    { jobId: jobIds[0], languages: ["English"] },
    { jobId: jobIds[1], languages: ["English"] },
    { jobId: jobIds[2], languages: ["English", "Spanish"] },
    { jobId: jobIds[3], languages: ["English", "Spanish"] },
    { jobId: jobIds[4], languages: ["English"] },
    { jobId: jobIds[5], languages: ["English"] },
  ];

  for (const { jobId, languages } of languagesData) {
    for (const language of languages) {
      await db.insert(jobLanguages).values({ jobId, language });
    }
  }
  console.log("Added languages");

  console.log("✅ Seed completed successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});

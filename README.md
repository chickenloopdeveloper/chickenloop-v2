# Chickenloop - Watersport Job Board

A full-stack job board platform connecting watersport professionals with leading centers worldwide. Built with React, TypeScript, tRPC, and MySQL.

🌊 **Live Demo**: [View Site](https://chickenloop.manus.space)

## Features

### For Job Seekers
- 🔍 **Advanced Search** - Filter jobs by sport, country, keyword, experience level
- 📋 **Detailed Job Listings** - View comprehensive job descriptions, requirements, and benefits
- 🏢 **Company Profiles** - Explore watersport centers and their offerings
- ⭐ **Favorites** - Save jobs for later review
- 📧 **Direct Contact** - Apply directly through company contact information

### For Recruiters
- ✍️ **Multi-Step Job Posting** - Easy-to-use 4-step form for posting positions
- 🎯 **Targeted Reach** - Connect with qualified watersport professionals
- 📊 **Dashboard** - Manage your job postings and company profile
- 🌐 **Global Visibility** - Reach candidates worldwide

### Supported Watersports
Kitesurfing, Wing Foiling, Surfing, Scuba Diving, SUP, Sailing, Windsurfing, Kayaking, and 15+ more activities

## Tech Stack

### Frontend
- **React 19** - Modern UI library
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **shadcn/ui** - Beautiful component library
- **Wouter** - Lightweight routing
- **tRPC React Query** - Type-safe API calls

### Backend
- **Express 4** - Web server
- **tRPC 11** - End-to-end typesafe APIs
- **Drizzle ORM** - Type-safe database queries
- **MySQL** - Relational database
- **Manus Auth** - OAuth authentication
- **S3** - File storage

### Development
- **Vite** - Fast build tool
- **pnpm** - Efficient package manager
- **ESLint** - Code linting
- **TypeScript** - Static typing

## Project Structure

```
chickenloop/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # Utilities and tRPC client
│   │   └── App.tsx        # Routes and layout
│   └── public/            # Static assets
├── server/                # Backend Express + tRPC
│   ├── routers.ts         # API endpoints
│   ├── db.ts              # Database queries
│   └── _core/             # Framework infrastructure
├── drizzle/               # Database schema and migrations
│   └── schema.ts          # Table definitions
├── shared/                # Shared types and constants
│   └── constants.ts       # Watersport activities, languages
└── scripts/               # Utility scripts
    └── seed.mjs           # Sample data generator
```

## Database Schema

### Core Tables
- **users** - User accounts (recruiters, applicants)
- **companies** - Watersport center profiles
- **jobs** - Job postings
- **job_activities** - Sports associated with jobs
- **job_occupational_areas** - Job categories
- **job_languages** - Required languages
- **resumes** - Applicant CVs
- **favorites** - Saved jobs
- **contact_messages** - Contact form submissions

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm
- MySQL database

### Installation

1. Clone the repository
```bash
git clone https://github.com/chickenloopdeveloper/chickenloop-v2.git
cd chickenloop-v2
```

2. Install dependencies
```bash
pnpm install
```

3. Set up environment variables (see template project documentation)

4. Push database schema
```bash
pnpm db:push
```

5. Seed sample data (optional)
```bash
npx tsx scripts/seed.mjs
```

6. Start development server
```bash
pnpm dev
```

Visit `http://localhost:3000`

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm db:push` - Push schema changes to database
- `pnpm lint` - Run ESLint

## API Endpoints (tRPC)

### Public Routes
- `jobs.list` - Get paginated job listings with filters
- `jobs.getBySlug` - Get job details by slug
- `companies.getById` - Get company profile
- `metadata.countries` - Get list of countries
- `contact.submit` - Submit contact form

### Protected Routes (Authentication Required)
- `jobs.create` - Post a new job
- `jobs.update` - Update job posting
- `jobs.delete` - Remove job posting
- `jobs.myJobs` - Get recruiter's jobs
- `favorites.add` - Save job to favorites
- `favorites.remove` - Remove from favorites
- `user.updateProfile` - Update user information

## Sample Data

The project includes seed data with:
- 3 watersport companies (Caribbean, Spain, Thailand)
- 6 job postings across different sports and locations
- Realistic job descriptions and requirements

Run `npx tsx scripts/seed.mjs` to populate your database.

## Key Features Implementation

### Search & Filtering
Jobs can be filtered by:
- **Keyword** - Search in title and description
- **Sport** - Filter by watersport activity
- **Country** - Filter by location
- **Job Type** - Full-time, Part-time, Seasonal, Internship
- **Experience Level** - Entry, Mid-level, Senior

### Multi-Step Job Posting
4-step form wizard:
1. Job details (title, location, type, sports)
2. Description and requirements
3. Salary and benefits
4. Review and publish

### File Uploads
- Company logos
- Job images
- Resume PDFs
All files stored in S3 with secure URLs

## Contributing

This is a demonstration project. Feel free to fork and customize for your own use.

## License

MIT License - feel free to use this project as a template for your own job board.

## Acknowledgments

Built with the Manus platform for rapid full-stack development.

---

**Note**: This is a reimplementation of dev.chickenloop.com built from extracted specifications using React + TypeScript + tRPC + MySQL stack.

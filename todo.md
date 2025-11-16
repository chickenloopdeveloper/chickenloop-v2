# Chickenloop Project TODO

## Database Schema
- [x] Create users table with role field (recruiter/applicant)
- [x] Create companies table
- [x] Create jobs table
- [x] Create job_activities junction table
- [x] Create job_occupational_areas junction table
- [x] Create job_languages junction table
- [x] Create resumes table
- [x] Create favorites table
- [x] Create contact_messages table

## Backend API (tRPC Procedures)
- [x] Authentication endpoints (register recruiter/applicant, login, logout)
- [x] Job CRUD endpoints (create, read, update, delete, list with filters)
- [x] Company profile endpoints (get, update)
- [x] Resume endpoints (create, read, list)
- [x] Contact form endpoint
- [x] Favorites endpoints (add, remove)
- [x] File upload handling (images, PDFs)

## Frontend Pages
- [x] Home page with featured jobs
- [x] Job listings page with search/filter
- [x] Job detail page
- [x] Multi-step job posting form (5 steps)
- [ ] Login page
- [ ] Register pages (recruiter/applicant)
- [x] Recruiter dashboard
- [x] User profile page
- [x] Company profile page
- [x] Resume posting page
- [x] Contact page

## Frontend Components
- [x] Header with navigation
- [x] Footer with links
- [ ] Job card component
- [ ] Search bar with filters
- [ ] Pagination component
- [ ] Rich text editor
- [ ] File upload component
- [ ] Password strength indicator
- [ ] Multi-step form progress indicator
- [ ] Google Maps component

## Features
- [x] Job search with keyword, sport, and country filters
- [x] Job view counter
- [x] Relative timestamps (e.g., "2 months ago")
- [ ] Social sharing buttons
- [x] Favorites/bookmarks functionality
- [ ] Google Maps integration for company locations
- [x] Image and PDF file uploads
- [ ] Form validation (frontend and backend)

## Testing & Deployment
- [ ] Test all API endpoints
- [ ] Test authentication flows
- [ ] Test file uploads
- [x] Create seed data for development
- [ ] Final testing and bug fixes
- [ ] Save checkpoint for deployment


## Bug Fixes
- [x] Fix Select.Item empty value error in JobListings page (sport/country filters)


## New Features - Job Management
- [x] Add 'deleted' flag to jobs table schema
- [x] Update database queries to filter out deleted jobs
- [x] Create "My Jobs" page for recruiters
- [x] Add job selection checkboxes
- [x] Add bulk delete button
- [x] Implement soft delete (mark as deleted, not remove from DB)
- [x] Update job listings to exclude deleted jobs

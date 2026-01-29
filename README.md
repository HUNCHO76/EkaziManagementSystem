# eKazi Job Management System

## System Description

eKazi is a comprehensive job management platform built with Laravel 12 and React that enables companies to post job opportunities and manage applications, while job applicants can search for and apply to positions.

### Key Features

**For Company Users:**
- Manage company profile and details
- Post and manage job listings
- View and track job applications
- Edit or delete job postings
- See application status for each job

**For Admin Users:**
- View all companies in the system
- Manage all job postings
- Track all job applications
- System-wide analytics and control

**For Job Applicants:**
- Search and browse active job postings
- Apply to jobs with CV and cover letter
- Track application status
- View company information

### Technology Stack

- **Backend:** Laravel 12, PHP
- **Frontend:** React 18 with TypeScript, Tailwind CSS
- **Database:** SQLite
- **Authentication:** Laravel Breeze (Session-based)
- **API:** RESTful API with role-based authorization
- **Frontend Framework:** Inertia.js for seamless SPA experience

---

## Login Credentials

### Test Accounts

#### Company User
```
Email:    company@example.com
Password: password
Role:     Company Manager
```

#### Admin User
```
Email:    admin@example.com
Password: password
Role:     Administrator
```

#### Job Applicant
```
Email:    applicant@example.com
Password: password
Role:     Job Seeker
```

#### Additional Test Company User
```
Email:    test@example.com
Password: password
Role:     Company Manager
```

---

## Setup Instructions

1. **Install Dependencies**
   ```bash
   composer install
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Database Setup**
   ```bash
   php artisan migrate
   php artisan db:seed
   ```

4. **Run Development Server**
   ```bash
   php artisan serve
   npm run dev
   ```

5. **Build for Production**
   ```bash
   npm run build
   ```

---

## Project Structure

- `/app/Models` - Eloquent models (User, Company, JobPosting, JobApplication)
- `/app/Http/Controllers` - API and web controllers
- `/resources/js/Pages` - React components for each page
- `/routes` - API and web route definitions
- `/database/migrations` - Database schema
- `/database/seeders` - Sample data for testing

---

## API Endpoints

### Authentication
- `POST /login` - User login
- `POST /logout` - User logout

### Companies (API v1)
- `GET /api/v1/companies` - List companies
- `GET /api/v1/companies/{id}` - Get company details
- `POST /api/v1/companies` - Create company
- `PUT /api/v1/companies/{id}` - Update company
- `DELETE /api/v1/companies/{id}` - Delete company
- `GET /api/v1/companies/{id}/jobs` - Get company jobs

### Jobs (API v1)
- `GET /api/v1/jobs` - List active jobs
- `GET /api/v1/jobs/{id}` - Get job details
- `POST /api/v1/jobs` - Create job posting
- `PUT /api/v1/jobs/{id}` - Update job
- `DELETE /api/v1/jobs/{id}` - Delete job

### Applications (API v1)
- `GET /api/v1/jobs/{id}/applications` - Get job applications
- `POST /api/v1/applications` - Submit application
- `PUT /api/v1/applications/{id}` - Update application status

---

## Features

✅ Role-based access control (Admin, Company, Applicant)
✅ Complete CRUD operations for companies and jobs
✅ Job application management
✅ CSRF token protection
✅ Responsive design with Tailwind CSS
✅ Real-time data loading with Inertia.js
✅ Pagination support for large datasets
✅ Form validation and error handling
✅ Seeded sample data for testing

---

## Support

For issues or questions, please check the Laravel and React documentation or contact the development team.

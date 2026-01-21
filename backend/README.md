# Job Portal Backend

Backend API for the MERN Job Portal Application.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Update the values with your configuration:
     - MongoDB connection string
     - JWT secret
     - Cloudinary credentials

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Run Production Server**
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Jobs
- `GET /api/jobs` - Get all jobs with filters
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (Recruiter)
- `PUT /api/jobs/:id` - Update job (Recruiter)
- `DELETE /api/jobs/:id` - Delete job (Recruiter)
- `GET /api/jobs/recruiter/my-jobs` - Get recruiter's jobs (Recruiter)
- `POST /api/jobs/:id/save` - Save/unsave job (Candidate)
- `GET /api/jobs/candidate/saved-jobs` - Get saved jobs (Candidate)

### Applications
- `POST /api/applications/apply` - Apply for job (Candidate)
- `GET /api/applications/my-applications` - Get candidate's applications (Candidate)
- `GET /api/applications/job/:jobId` - Get job applications (Recruiter)
- `PUT /api/applications/:id/status` - Update application status (Recruiter)
- `GET /api/applications/recruiter/all` - Get all applications for recruiter's jobs (Recruiter)

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **File Upload:** Cloudinary + Multer
- **Security:** bcryptjs for password hashing

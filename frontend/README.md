# Job Portal - Frontend

Modern React frontend for the MERN Job Portal Application.

## Features

- 🔐 Role-based authentication (Candidate/Recruiter)
- 🎨 Modern UI with Tailwind CSS
- 📱 Fully responsive design
- 🔍 Advanced job search and filtering
- 📄 Resume upload with Cloudinary
- 📊 Recruiter dashboard with statistics
- 🚀 Fast and optimized with Vite

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   - Create `.env` file in the root
   - Add: `VITE_API_URL=http://localhost:5000/api`

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── ui/             # UI components (Button, Input, Card, Loader)
│   ├── Navbar.jsx      # Navigation bar
│   └── ProtectedRoute.jsx
├── context/            # React Context providers
│   └── AuthContext.jsx # Authentication state management
├── pages/              # Page components
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── candidate/      # Candidate pages
│   │   ├── JobListing.jsx
│   │   ├── JobDetails.jsx
│   │   ├── AppliedJobs.jsx
│   │   └── SavedJobs.jsx
│   └── recruiter/      # Recruiter pages
│       ├── Dashboard.jsx
│       ├── ManageJobs.jsx
│       ├── CreateJob.jsx
│       ├── EditJob.jsx
│       └── Applicants.jsx
├── utils/              # Utility functions
│   └── api.js         # Axios instance with interceptors
├── App.jsx            # Main App component with routes
├── main.jsx           # Entry point
└── index.css          # Global styles with Tailwind
```

## Technology Stack

- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **HTTP Client:** Axios
- **State Management:** React Context API

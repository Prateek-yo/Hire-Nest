# JobPortal

## About the Project

**JobPortal** is a comprehensive web-based platform designed to bridge the gap between job seekers and employers. In today's competitive market, finding the right job or the right candidate can be difficult. This application aims to simplify the recruitment process by providing a centralized hub where:

*   **Candidates** can browse job openings, build their professional profile, and apply for jobs effortlessly using their resume.
*   **Recruiters** can post job vacancies, manage incoming applications, and streamline the hiring workflow from initial review to scheduling interviews.

The project focuses on delivering a user-friendly interface with separate panels for recruiters and candidates, ensuring a tailored experience for each role. It solves the problem of scattered job applications by keeping everything—from resume submission to interview scheduling—in one place.

---

## How It Works

### 👨‍💼 For Candidates
Candidates are the heart of the platform. Once registered, they can:
1.  **Explore Opportunities**: Search for jobs based on location, salary, or job type.
2.  **Apply Instantly**: Use a stored profile and uploaded resume to apply with a single click.
3.  **Track Progress**: See exactly where their application stands (e.g., if they have been shortlisted or scheduled for an interview).
4.  **Receive Feedback**: View interview dates and messages directly from recruiters on their dashboard.

### 🏢 For Recruiters
Recruiters have powerful tools to manage talent:
1.  **Post Jobs**: Create detailed job listings to attract the right talent.
2.  **Review Applications**: View a list of applicants for each job.
3.  **Smart Resume Viewing**: View candidate resumes directly within the portal without needing to download files.
4.  **Manage Status**: Move candidates through the pipeline (Applied → Interview → Hired) and schedule interviews with integrated messaging.

---

## 🛠️ Tech Stack

This project is built using the **MERN Stack**, chosen for its scalability and performance:

*   **Frontend**: React.js (User Interface), Tailwind CSS (Styling)
*   **Backend**: Node.js & Express.js (API & Logic)
*   **Database**: MongoDB (Data Storage)
*   **Authentication**: Google OAuth & JWT (Secure Login)
*   **Services**: Cloudinary (Resume & Image Hosting)

---

## 🚀 How to Run Locally

If you want to run this project on your local machine, follow these steps:

**1. Setup the Backend**
```bash
cd backend
npm install
# Create a .env file with your MongoDB & Cloudinary credentials
npm run dev
```

**2. Setup the Frontend**
```bash
cd frontend
npm install
npm run dev
```

Open your browser and visit `http://localhost:5173` to see the app in action.

---

**Author**: Prateek Shakya

import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import CandidateLayout from './layouts/CandidateLayout';
import RecruiterLayout from './layouts/RecruiterLayout';

// Auth Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import AuthCallback from './pages/AuthCallback';
import LandingPage from './pages/LandingPage';
import RoleSelection from './pages/RoleSelection';

// Candidate Pages
import CandidateDashboard from './pages/candidate/Dashboard';
import JobListing from './pages/candidate/JobListing';
import JobDetails from './pages/candidate/JobDetails';
import AppliedJobs from './pages/candidate/AppliedJobs';
import SavedJobs from './pages/candidate/SavedJobs';
import Profile from './pages/candidate/Profile';

// Recruiter Pages
import Dashboard from './pages/recruiter/Dashboard';
import ManageJobs from './pages/recruiter/ManageJobs';
import CreateJob from './pages/recruiter/CreateJob';
import EditJob from './pages/recruiter/EditJob';
import Applicants from './pages/recruiter/Applicants';

// Home redirect component
const Home = () => {
  const { user, isCandidate, isRecruiter } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (isCandidate) {
    return <Navigate to="/candidate/dashboard" replace />;
  }

  if (isRecruiter) {
    return <Navigate to="/recruiter/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
};

// Layout wrapper to conditionally show navbar
const AppLayout = ({ children }) => {
  const location = useLocation();

  // Only show Navbar on public pages (landing, login, signup)
  // Candidate and Recruiter pages have their own sidebar layouts
  const publicPaths = ['/', '/login', '/signup', '/auth/callback', '/select-role'];
  const showNavbar = publicPaths.includes(location.pathname);

  return (
    <div className="min-h-screen">
      {showNavbar && <Navbar />}
      {children}
    </div>
  );
};

function AppRoutes() {
  return (
    <AppLayout>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/select-role" element={<RoleSelection />} />

        {/* Candidate Routes - Wrapped in CandidateLayout */}
        <Route
          path="/candidate/*"
          element={
            <ProtectedRoute requiredRole="Candidate">
              <CandidateLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<CandidateDashboard />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Candidate Routes - Outside layout (keep existing URLs working) */}
        <Route
          path="/jobs"
          element={
            <ProtectedRoute requiredRole="Candidate">
              <CandidateLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<JobListing />} />
          <Route path=":id" element={<JobDetails />} />
        </Route>

        <Route
          path="/applied-jobs"
          element={
            <ProtectedRoute requiredRole="Candidate">
              <CandidateLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AppliedJobs />} />
        </Route>

        <Route
          path="/saved-jobs"
          element={
            <ProtectedRoute requiredRole="Candidate">
              <CandidateLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<SavedJobs />} />
        </Route>

        {/* Recruiter Routes - Wrapped in RecruiterLayout */}
        <Route
          path="/recruiter/*"
          element={
            <ProtectedRoute requiredRole="Recruiter">
              <RecruiterLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="jobs" element={<ManageJobs />} />
          <Route path="create-job" element={<CreateJob />} />
          <Route path="jobs/:id/edit" element={<EditJob />} />
          <Route path="jobs/:id/applicants" element={<Applicants />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;

import express from 'express';
import {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob,
    getRecruiterJobs,
    saveJob,
    getSavedJobs,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllJobs);

// Protected routes - SPECIFIC routes must come BEFORE parameterized routes
// Recruiter routes
router.get('/recruiter/my-jobs', protect, authorize('Recruiter'), getRecruiterJobs);
router.post('/', protect, authorize('Recruiter'), createJob);
router.put('/:id', protect, authorize('Recruiter'), updateJob);
router.delete('/:id', protect, authorize('Recruiter'), deleteJob);

// Candidate routes
router.get('/candidate/saved-jobs', protect, authorize('Candidate'), getSavedJobs);
router.post('/:id/save', protect, authorize('Candidate'), saveJob);

// Generic route with :id parameter - MUST come last
router.get('/:id', getJobById);

export default router;

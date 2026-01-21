import express from 'express';
import {
    applyForJob,
    getMyApplications,
    getJobApplications,
    updateApplicationStatus,
    getRecruiterApplications,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Candidate routes
router.post('/apply', protect, authorize('Candidate'), upload.single('resume'), applyForJob);
router.get('/my-applications', protect, authorize('Candidate'), getMyApplications);

// Recruiter routes
router.get('/job/:jobId', protect, authorize('Recruiter'), getJobApplications);
router.put('/:id/status', protect, authorize('Recruiter'), updateApplicationStatus);
router.get('/recruiter/all', protect, authorize('Recruiter'), getRecruiterApplications);

export default router;

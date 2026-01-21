import express from 'express';
import multer from 'multer';
import * as profileController from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        // For resume: only PDF
        if (req.path.includes('resume')) {
            if (file.mimetype === 'application/pdf') {
                cb(null, true);
            } else {
                cb(new Error('Only PDF files are allowed for resume'), false);
            }
        }
        // For photo: only images
        else if (req.path.includes('photo')) {
            if (file.mimetype.startsWith('image/')) {
                cb(null, true);
            } else {
                cb(new Error('Only image files are allowed for profile photo'), false);
            }
        } else {
            cb(null, true);
        }
    }
});

// Profile routes
router.get('/', protect, profileController.getProfile);
router.put('/', protect, profileController.updateProfile);
router.post('/upload-photo', protect, upload.single('photo'), profileController.uploadPhoto);
router.post('/upload-resume', protect, upload.single('resume'), profileController.uploadResume);

// Skills routes
router.post('/skills', protect, profileController.addSkill);
router.put('/skills/:id', protect, profileController.updateSkill);
router.delete('/skills/:id', protect, profileController.deleteSkill);

// Experience routes
router.post('/experience', protect, profileController.addExperience);
router.put('/experience/:id', protect, profileController.updateExperience);
router.delete('/experience/:id', protect, profileController.deleteExperience);

// Education routes
router.post('/education', protect, profileController.addEducation);
router.put('/education/:id', protect, profileController.updateEducation);
router.delete('/education/:id', protect, profileController.deleteEducation);

// Projects routes
router.post('/projects', protect, profileController.addProject);
router.put('/projects/:id', protect, profileController.updateProject);
router.delete('/projects/:id', protect, profileController.deleteProject);

export default router;

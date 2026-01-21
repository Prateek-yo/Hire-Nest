import express from 'express';
import * as savedJobController from '../controllers/savedJobController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, savedJobController.getSavedJobs);
router.post('/:jobId', protect, savedJobController.saveJob);
router.delete('/:jobId', protect, savedJobController.removeSavedJob);
router.get('/check/:jobId', protect, savedJobController.checkSaved);

export default router;

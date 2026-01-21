import SavedJob from '../models/SavedJob.js';

// Get all saved jobs
export const getSavedJobs = async (req, res) => {
    try {
        const savedJobs = await SavedJob.find({ user: req.user._id })
            .populate({
                path: 'job',
                populate: {
                    path: 'postedBy',
                    select: 'name email companyName'
                }
            })
            .sort({ savedAt: -1 });

        res.json(savedJobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Save a job
export const saveJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        // Check if already saved
        const existing = await SavedJob.findOne({
            user: req.user._id,
            job: jobId
        });

        if (existing) {
            return res.status(400).json({ message: 'Job already saved' });
        }

        const savedJob = await SavedJob.create({
            user: req.user._id,
            job: jobId
        });

        await savedJob.populate('job');

        res.status(201).json(savedJob);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Remove saved job
export const removeSavedJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        const result = await SavedJob.findOneAndDelete({
            user: req.user._id,
            job: jobId
        });

        if (!result) {
            return res.status(404).json({ message: 'Saved job not found' });
        }

        res.json({ message: 'Job removed from saved list' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Check if job is saved
export const checkSaved = async (req, res) => {
    try {
        const { jobId } = req.params;

        const saved = await SavedJob.findOne({
            user: req.user._id,
            job: jobId
        });

        res.json({ isSaved: !!saved });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

import Job from '../models/Job.js';
import User from '../models/User.js';

/**
 * @route   POST /api/jobs
 * @desc    Create a new job (Recruiter only)
 * @access  Private/Recruiter
 */
export const createJob = async (req, res, next) => {
    try {
        const { title, description, company, location, salary, skills, jobType } = req.body;

        // Validate required fields
        if (!title || !description || !company || !location || !salary || !jobType) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields',
            });
        }

        // Create job
        const job = await Job.create({
            title,
            description,
            company,
            location,
            salary,
            skills: skills || [],
            jobType,
            postedBy: req.user.id,
        });

        res.status(201).json({
            success: true,
            message: 'Job created successfully',
            data: job,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/jobs
 * @desc    Get all jobs with filters and pagination
 * @access  Public
 */
export const getAllJobs = async (req, res, next) => {
    try {
        const { location, minSalary, maxSalary, skills, jobType, search, page = 1, limit = 10 } = req.query;

        // Build query
        const query = {};

        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        if (minSalary || maxSalary) {
            query['salary.min'] = {};
            query['salary.max'] = {};

            if (minSalary) {
                query['salary.min'].$gte = Number(minSalary);
            }
            if (maxSalary) {
                query['salary.max'].$lte = Number(maxSalary);
            }
        }

        if (skills) {
            const skillsArray = skills.split(',').map(skill => skill.trim());
            query.skills = { $in: skillsArray };
        }

        if (jobType) {
            query.jobType = jobType;
        }

        if (search) {
            query.$text = { $search: search };
        }

        // Pagination
        const skip = (page - 1) * limit;

        // Execute query
        const jobs = await Job.find(query)
            .populate('postedBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        // Get total count for pagination
        const total = await Job.countDocuments(query);

        res.status(200).json({
            success: true,
            data: jobs,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/jobs/:id
 * @desc    Get single job by ID
 * @access  Public
 */
export const getJobById = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id).populate('postedBy', 'name email company');

        if (!job) {
            return res.status(404).json({
                success: false,
                message: 'Job not found',
            });
        }

        res.status(200).json({
            success: true,
            data: job,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/jobs/:id
 * @desc    Update job (Recruiter only - own jobs)
 * @access  Private/Recruiter
 */
export const updateJob = async (req, res, next) => {
    try {
        let job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: 'Job not found',
            });
        }

        // Check if user owns the job
        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this job',
            });
        }

        job = await Job.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            message: 'Job updated successfully',
            data: job,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete job (Recruiter only - own jobs)
 * @access  Private/Recruiter
 */
export const deleteJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: 'Job not found',
            });
        }

        // Check if user owns the job
        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this job',
            });
        }

        await Job.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Job deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/jobs/recruiter/my-jobs
 * @desc    Get recruiter's jobs
 * @access  Private/Recruiter
 */
export const getRecruiterJobs = async (req, res, next) => {
    try {
        const jobs = await Job.find({ postedBy: req.user.id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: jobs,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/jobs/:id/save
 * @desc    Save/bookmark a job (Candidate only)
 * @access  Private/Candidate
 */
export const saveJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: 'Job not found',
            });
        }

        const user = await User.findById(req.user.id);

        // Check if job is already saved
        const isSaved = user.savedJobs.includes(job._id);

        if (isSaved) {
            // Remove from saved jobs
            user.savedJobs = user.savedJobs.filter(jobId => jobId.toString() !== job._id.toString());
            await user.save();

            return res.status(200).json({
                success: true,
                message: 'Job removed from saved jobs',
                saved: false,
            });
        } else {
            // Add to saved jobs
            user.savedJobs.push(job._id);
            await user.save();

            return res.status(200).json({
                success: true,
                message: 'Job saved successfully',
                saved: true,
            });
        }
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/jobs/candidate/saved-jobs
 * @desc    Get candidate's saved jobs
 * @access  Private/Candidate
 */
export const getSavedJobs = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).populate({
            path: 'savedJobs',
            populate: { path: 'postedBy', select: 'name email' }
        });

        res.status(200).json({
            success: true,
            data: user.savedJobs,
        });
    } catch (error) {
        next(error);
    }
};

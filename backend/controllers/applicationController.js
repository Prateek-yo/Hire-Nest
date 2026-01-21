import Application from '../models/Application.js';
import Job from '../models/Job.js';
import CandidateProfile from '../models/CandidateProfile.js';
import cloudinary from '../config/cloudinary.js';

/**
 * @route   POST /api/applications/apply
 * @desc    Apply for a job (Candidate only)
 * @access  Private/Candidate
 */
export const applyForJob = async (req, res, next) => {
    try {
        const { jobId } = req.body;

        if (!jobId) {
            return res.status(400).json({
                success: false,
                message: 'Job ID is required',
            });
        }

        // Check if job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                success: false,
                message: 'Job not found',
            });
        }

        // Check if already applied
        const existingApplication = await Application.findOne({
            job: jobId,
            candidate: req.user._id,
        });

        if (existingApplication) {
            return res.status(400).json({
                success: false,
                message: 'You have already applied for this job',
            });
        }

        let resumeUrl;

        // 1. Check if resume file is provided in request
        if (req.file) {
            try {
                // Convert buffer to base64
                const b64 = Buffer.from(req.file.buffer).toString('base64');
                const dataURI = `data:${req.file.mimetype};base64,${b64}`;

                const uploadResult = await cloudinary.uploader.upload(dataURI, {
                    resource_type: 'raw',
                    folder: 'job-portal/resumes',
                    format: 'pdf',
                });

                resumeUrl = uploadResult.secure_url;
            } catch (uploadError) {
                console.error('Cloudinary upload error:', uploadError);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to upload resume',
                });
            }
        }
        // 2. If no file, check if user has a resume in their profile
        else {
            console.log('No file uploaded, checking profile for user:', req.user._id);
            const candidateProfile = await CandidateProfile.findOne({ user: req.user._id });
            console.log('Found profile:', candidateProfile);

            if (candidateProfile && candidateProfile.resume && candidateProfile.resume.url) {
                console.log('Using profile resume:', candidateProfile.resume.url);
                resumeUrl = candidateProfile.resume.url;
            } else {
                console.log('No resume found in profile');
                return res.status(400).json({
                    success: false,
                    message: 'Resume is required. Please upload a file or add one to your profile.',
                });
            }
        }

        // Create application
        const application = await Application.create({
            job: jobId,
            candidate: req.user._id,
            resumeUrl,
        });

        // Increment applicants count
        job.applicantsCount += 1;
        await job.save();

        // Populate application data
        await application.populate([
            { path: 'job', select: 'title company location' },
            { path: 'candidate', select: 'name email' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Application submitted successfully',
            data: application,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/applications/my-applications
 * @desc    Get candidate's applications
 * @access  Private/Candidate
 */
export const getMyApplications = async (req, res, next) => {
    try {
        const applications = await Application.find({ candidate: req.user.id })
            .populate('job', 'title company location salary jobType')
            .sort({ appliedAt: -1 });

        res.status(200).json({
            success: true,
            data: applications,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/applications/job/:jobId
 * @desc    Get applications for a specific job (Recruiter only)
 * @access  Private/Recruiter
 */
export const getJobApplications = async (req, res, next) => {
    try {
        const { jobId } = req.params;

        // Check if job exists and belongs to recruiter
        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: 'Job not found',
            });
        }

        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view applications for this job',
            });
        }

        // Get applications
        const applications = await Application.find({ job: jobId })
            .populate('candidate', 'name email')
            .sort({ appliedAt: -1 });

        res.status(200).json({
            success: true,
            data: applications,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/applications/:id/status
 * @desc    Update application status (Recruiter only)
 * @access  Private/Recruiter
 */
export const updateApplicationStatus = async (req, res, next) => {
    try {
        const { status, interviewDate, message } = req.body;
        const { id } = req.params;

        // Validate status
        const validStatuses = ['Applied', 'Interview', 'Hired', 'Rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status',
            });
        }

        // Get application
        const application = await Application.findById(id).populate('job');

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found',
            });
        }

        // Check if recruiter owns the job
        if (application.job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this application',
            });
        }

        // Update status
        application.status = status;
        if (interviewDate) application.interviewDate = interviewDate;
        if (message) application.message = message;

        await application.save();

        await application.populate('candidate', 'name email');

        res.status(200).json({
            success: true,
            message: 'Application status updated successfully',
            data: application,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/applications/recruiter/all
 * @desc    Get all applications for recruiter's jobs
 * @access  Private/Recruiter
 */
export const getRecruiterApplications = async (req, res, next) => {
    try {
        // Get all jobs posted by recruiter
        const jobs = await Job.find({ postedBy: req.user.id });
        const jobIds = jobs.map(job => job._id);

        // Get all applications for these jobs
        const applications = await Application.find({ job: { $in: jobIds } })
            .populate('job', 'title company')
            .populate('candidate', 'name email')
            .sort({ appliedAt: -1 });

        res.status(200).json({
            success: true,
            data: applications,
        });
    } catch (error) {
        next(error);
    }
};

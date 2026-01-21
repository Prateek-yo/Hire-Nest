import mongoose from 'mongoose';

/**
 * Application Schema
 * Tracks job applications with status workflow
 * Status: Applied → Interview → Hired/Rejected
 */
const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
    },
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    resumeUrl: {
        type: String,
        required: [true, 'Resume is required'],
    },
    status: {
        type: String,
        enum: ['Applied', 'Interview', 'Hired', 'Rejected'],
        default: 'Applied',
    },
    appliedAt: {
        type: Date,
        default: Date.now,
    },
    interviewDate: {
        type: Date,
    },
    message: {
        type: String, // Message to candidate (e.g. interview details or rejection reason)
    },
}, {
    timestamps: true,
});

// Compound index to prevent duplicate applications
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

// Index for querying by candidate and job
applicationSchema.index({ candidate: 1 });
applicationSchema.index({ job: 1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;

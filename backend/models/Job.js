import mongoose from 'mongoose';

/**
 * Job Schema
 * Created by recruiters, viewed and applied to by candidates
 * Includes text indexing for optimized search
 */
const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Job title is required'],
        trim: true,
    },
    description: {
        type: String,
        required: [true, 'Job description is required'],
    },
    company: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
    },
    salary: {
        min: {
            type: Number,
            required: [true, 'Minimum salary is required'],
        },
        max: {
            type: Number,
            required: [true, 'Maximum salary is required'],
        },
    },
    skills: [{
        type: String,
        trim: true,
    }],
    jobType: {
        type: String,
        enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'],
        required: [true, 'Job type is required'],
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    applicantsCount: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
});

// Create text index for search optimization
jobSchema.index({ title: 'text', description: 'text', company: 'text', location: 'text' });

// Index for filtering
jobSchema.index({ location: 1, jobType: 1 });
jobSchema.index({ 'salary.min': 1, 'salary.max': 1 });

const Job = mongoose.model('Job', jobSchema);

export default Job;

import mongoose from 'mongoose';

const candidateProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    // Personal Information
    phone: {
        type: String,
        trim: true
    },
    city: {
        type: String,
        trim: true
    },
    country: {
        type: String,
        trim: true
    },
    profilePhoto: {
        type: String, // Cloudinary URL
        default: ''
    },
    summary: {
        type: String,
        maxlength: 500
    },

    // Resume
    resume: {
        filename: String,
        url: String,
        uploadedAt: Date
    },

    //Skills
    skills: [{
        name: {
            type: String,
            required: true,
            trim: true
        },
        level: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced'],
            default: 'Beginner'
        },
        category: {
            type: String,
            trim: true
        }
    }],

    // Work Experience
    experience: [{
        title: {
            type: String,
            required: true,
            trim: true
        },
        company: {
            type: String,
            required: true,
            trim: true
        },
        startDate: {
            type: Date,
            required: true
        },
        endDate: Date,
        current: {
            type: Boolean,
            default: false
        },
        description: {
            type: String,
            maxlength: 500
        }
    }],

    // Education
    education: [{
        degree: {
            type: String,
            required: true,
            trim: true
        },
        institution: {
            type: String,
            required: true,
            trim: true
        },
        startYear: {
            type: Number,
            required: true
        },
        endYear: Number,
        cgpa: {
            type: String,
            trim: true
        }
    }],

    // Projects
    projects: [{
        title: {
            type: String,
            required: true,
            trim: true
        },
        techStack: {
            type: String,
            required: true
        },
        description: {
            type: String,
            maxlength: 500
        },
        githubLink: {
            type: String,
            trim: true
        },
        liveLink: {
            type: String,
            trim: true
        }
    }],

    // Job Preferences
    preferences: {
        role: {
            type: String,
            trim: true
        },
        jobType: {
            type: String,
            enum: ['Full-time', 'Internship', 'Remote', 'Part-time'],
        },
        location: {
            type: String,
            trim: true
        },
        expectedSalary: {
            type: String,
            trim: true
        }
    },

    // Profile completion percentage
    completionPercentage: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Calculate profile completion percentage
candidateProfileSchema.methods.calculateCompletion = function () {
    let score = 0;
    const maxScore = 10;

    // Personal info (2 points)
    if (this.phone) score += 0.5;
    if (this.city && this.country) score += 0.5;
    if (this.summary) score += 1;

    // Resume (2 points)
    if (this.resume && this.resume.url) score += 2;

    // Skills (1 point)
    if (this.skills && this.skills.length > 0) score += 1;

    // Experience (2 points)
    if (this.experience && this.experience.length > 0) score += 2;

    // Education (1 point)
    if (this.education && this.education.length > 0) score += 1;

    // Projects (1 point)
    if (this.projects && this.projects.length > 0) score += 1;

    // Preferences (1 point)
    if (this.preferences && this.preferences.role) score += 1;

    this.completionPercentage = Math.round((score / maxScore) * 100);
    return this.completionPercentage;
};

const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);

export default CandidateProfile;

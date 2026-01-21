import CandidateProfile from '../models/CandidateProfile.js';
import cloudinary from '../config/cloudinary.js';

// Get candidate profile
export const getProfile = async (req, res) => {
    try {
        let profile = await CandidateProfile.findOne({ user: req.user._id });

        if (!profile) {
            // Create empty profile if doesn't exist
            profile = await CandidateProfile.create({
                user: req.user._id,
                skills: [],
                experience: [],
                education: [],
                projects: []
            });
        }

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update profile basic info
export const updateProfile = async (req, res) => {
    try {
        const { phone, city, country, summary, preferences } = req.body;

        let profile = await CandidateProfile.findOne({ user: req.user._id });

        if (!profile) {
            profile = new CandidateProfile({ user: req.user._id });
        }

        if (phone) profile.phone = phone;
        if (city) profile.city = city;
        if (country) profile.country = country;
        if (summary) profile.summary = summary;
        if (preferences) profile.preferences = preferences;

        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Upload profile photo
export const uploadPhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'job-portal/profiles',
            width: 400,
            height: 400,
            crop: 'fill'
        });

        let profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            profile = new CandidateProfile({ user: req.user._id });
        }

        profile.profilePhoto = result.secure_url;
        profile.calculateCompletion();
        await profile.save();

        res.json({ url: result.secure_url, profile });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Upload resume
export const uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'job-portal/resumes',
            resource_type: 'raw'
        });

        let profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            profile = new CandidateProfile({ user: req.user._id });
        }

        profile.resume = {
            filename: req.file.originalname,
            url: result.secure_url,
            uploadedAt: new Date()
        };
        profile.calculateCompletion();
        await profile.save();

        res.json({ resume: profile.resume, profile });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add skill
export const addSkill = async (req, res) => {
    try {
        const { name, level, category } = req.body;

        let profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            profile = new CandidateProfile({ user: req.user._id });
        }

        profile.skills.push({ name, level, category });
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update skill
export const updateSkill = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, level, category } = req.body;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        const skill = profile.skills.id(id);
        if (!skill) {
            return res.status(404).json({ message: 'Skill not found' });
        }

        if (name) skill.name = name;
        if (level) skill.level = level;
        if (category) skill.category = category;

        await profile.save();
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete skill
export const deleteSkill = async (req, res) => {
    try {
        const { id } = req.params;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        profile.skills.pull(id);
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add experience
export const addExperience = async (req, res) => {
    try {
        const { title, company, startDate, endDate, current, description } = req.body;

        let profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            profile = new CandidateProfile({ user: req.user._id });
        }

        profile.experience.push({ title, company, startDate, endDate, current, description });
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update experience
export const updateExperience = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, company, startDate, endDate, current, description } = req.body;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        const exp = profile.experience.id(id);
        if (!exp) {
            return res.status(404).json({ message: 'Experience not found' });
        }

        if (title) exp.title = title;
        if (company) exp.company = company;
        if (startDate) exp.startDate = startDate;
        if (endDate !== undefined) exp.endDate = endDate;
        if (current !== undefined) exp.current = current;
        if (description) exp.description = description;

        await profile.save();
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete experience
export const deleteExperience = async (req, res) => {
    try {
        const { id } = req.params;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        profile.experience.pull(id);
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add education
export const addEducation = async (req, res) => {
    try {
        const { degree, institution, startYear, endYear, cgpa } = req.body;

        let profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            profile = new CandidateProfile({ user: req.user._id });
        }

        profile.education.push({ degree, institution, startYear, endYear, cgpa });
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update education
export const updateEducation = async (req, res) => {
    try {
        const { id } = req.params;
        const { degree, institution, startYear, endYear, cgpa } = req.body;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        const edu = profile.education.id(id);
        if (!edu) {
            return res.status(404).json({ message: 'Education not found' });
        }

        if (degree) edu.degree = degree;
        if (institution) edu.institution = institution;
        if (startYear) edu.startYear = startYear;
        if (endYear) edu.endYear = endYear;
        if (cgpa) edu.cgpa = cgpa;

        await profile.save();
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete education
export const deleteEducation = async (req, res) => {
    try {
        const { id } = req.params;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        profile.education.pull(id);
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add project
export const addProject = async (req, res) => {
    try {
        const { title, techStack, description, githubLink, liveLink } = req.body;

        let profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            profile = new CandidateProfile({ user: req.user._id });
        }

        profile.projects.push({ title, techStack, description, githubLink, liveLink });
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update project
export const updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, techStack, description, githubLink, liveLink } = req.body;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        const project = profile.projects.id(id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (title) project.title = title;
        if (techStack) project.techStack = techStack;
        if (description) project.description = description;
        if (githubLink !== undefined) project.githubLink = githubLink;
        if (liveLink !== undefined) project.liveLink = liveLink;

        await profile.save();
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete project
export const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        const profile = await CandidateProfile.findOne({ user: req.user._id });
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        profile.projects.pull(id);
        profile.calculateCompletion();
        await profile.save();

        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

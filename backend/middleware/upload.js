import multer from 'multer';
import path from 'path';

/**
 * Multer configuration for file uploads
 * Validates PDF files only with size limit
 */

// Memory storage for uploading to Cloudinary
const storage = multer.memoryStorage();

// File filter - only accept PDFs
const fileFilter = (req, file, cb) => {
    const allowedTypes = /pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed for resume upload'));
    }
};

// Multer upload instance
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: fileFilter,
});

export default upload;

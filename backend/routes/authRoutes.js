/**
 * Authentication Routes
 * Handles user registration, login, and social authentication
 */
import express from 'express';
import { signup, login, getMe, updateRole } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import passport from '../config/passport.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Public routes
router.post('/signup', signup);
router.post('/login', login);
router.put('/role', protect, updateRole);

// Google OAuth routes
router.get('/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get('/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/login` }),
    (req, res) => {
        // Generate JWT token
        const token = jwt.sign(
            { id: req.user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Redirect to frontend with token
        res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);
    }
);

// Protected routes
router.get('/me', protect, getMe);

export default router;

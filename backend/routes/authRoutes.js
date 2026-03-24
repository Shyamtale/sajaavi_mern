const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, updateProfile, getAllUsers } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);

// Explicitly lock down the `/me` query, meaning it automatically fails if a JWT isn't included in the req headers
router.get('/me', protect, getMe);
router.get('/users', getAllUsers);
router.put('/profile', protect, updateProfile);

module.exports = router;

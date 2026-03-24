const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026', {
    expiresIn: '30d',
  });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) return res.status(400).json({ message: 'Missing credentials.' });

    // Validate email uniqueness to prevent duplicates
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'Email address already bound to an active Identity.' });

    // Hash the raw password securely (One-way mathematical scramble)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Bootstrap Admin: If this is the very first user in the database, make them an admin
    const userCount = await User.countDocuments({});
    const isAdmin = userCount === 0;

    // Save strictly the scrambled version to MongoDB
    const user = await User.create({ name, email, password: hashedPassword, isAdmin });

    if (user) {
      res.status(201).json({
        _id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin,
        address: user.address, phone: user.phone,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid payload rejection.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    // Ensure user exists, and use bcrypt to cryptographically verify string input matches hash
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin,
        address: user.address, phone: user.phone,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid Email or Password combination.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Protected route to hit upon page load to verify current session token
const getMe = async (req, res) => {
  try {
    // Identity was dynamically injected via authMiddleware
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      user.name = req.body.name || user.name;
      user.address = req.body.address || user.address;
      user.phone = req.body.phone || user.phone;
      
      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        isAdmin: updatedUser.isAdmin,
        address: updatedUser.address,
        phone: updatedUser.phone,
        token: req.headers.authorization.split(' ')[1] // Retain existing JWT seamlessly
      });
    } else {
      res.status(404).json({ message: 'User identity locked or missing.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getMe, updateProfile, getAllUsers };

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];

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

    // Enforce admin flag based strictly on whitelist emails
    const isAdmin = adminEmails.includes(email.toLowerCase());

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
      // Dynamic sync of admin flag based on email whitelist
      const isAdmin = adminEmails.includes(user.email.toLowerCase());
      if (user.isAdmin !== isAdmin) {
        user.isAdmin = isAdmin;
        await user.save();
      }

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
      
      // Dynamic sync of admin flag during profile updates
      const isAdmin = adminEmails.includes(user.email.toLowerCase());
      if (user.isAdmin !== isAdmin) {
        user.isAdmin = isAdmin;
      }
      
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

const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Google ID token is required.' });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      console.error('GOOGLE_CLIENT_ID is not set in environment variables');
      return res.status(500).json({ message: 'Google Authentication is currently misconfigured on the server.' });
    }

    // Verify the Google token
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: clientId,
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      return res.status(400).json({ message: 'Invalid token payload.' });
    }

    const { email, name, sub: googleId } = payload;
    const isAdmin = adminEmails.includes(email.toLowerCase());

    // Search for existing user by email
    let user = await User.findOne({ email });

    if (user) {
      // If user exists but doesn't have googleId linked, link it now
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        user.authProvider = 'google';
        modified = true;
      }
      if (user.isAdmin !== isAdmin) {
        user.isAdmin = isAdmin;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    } else {
      // Create new user if not exists
      user = await User.create({
        name,
        email,
        googleId,
        authProvider: 'google',
        isAdmin,
      });
    }

    // Generate local JWT token
    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      address: user.address,
      phone: user.phone,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(400).json({ message: 'Google Authentication failed: ' + error.message });
  }
};

module.exports = { registerUser, loginUser, getMe, updateProfile, getAllUsers, googleLogin };


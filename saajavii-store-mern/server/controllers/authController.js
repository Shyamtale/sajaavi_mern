import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'dummy_client_id');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026', {
    expiresIn: '7d',
  });
};

const setAuthCookie = (res, token) => {
  res.cookie('saajaviii_jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    const emailStr = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: emailStr });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
    const isAdmin = adminEmails.includes(emailStr);

    const user = await User.create({
      name,
      email: emailStr,
      password: hashedPassword,
      isAdmin,
    });

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    return res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        address: user.address,
        phone: user.phone,
      },
      token,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Server error during registration' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    const emailStr = email.trim().toLowerCase();
    const user = await User.findOne({ email: emailStr });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.authProvider === 'google' && !user.password) {
      return res.status(400).json({ error: 'Please sign in with Google' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
    const isCurrentAdmin = adminEmails.includes(emailStr);
    if (user.isAdmin !== isCurrentAdmin) {
      user.isAdmin = isCurrentAdmin;
      await user.save();
    }

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        address: user.address,
        phone: user.phone,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Server error during login' });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch user profile from Google');
    }
    
    const payload = await response.json();
    const { email, name, sub: googleId } = payload;
    
    const emailStr = email.trim().toLowerCase();
    // Check if user exists
    let user = await User.findOne({ email: emailStr });
    
    if (user) {
      // Update provider if needed
      if (user.authProvider !== 'google') {
        user.authProvider = 'google';
        user.googleId = googleId;
        await user.save();
      }
    } else {
      // Create new user
      const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
      const isAdmin = adminEmails.includes(emailStr);
      
      user = await User.create({
        name,
        email: emailStr,
        googleId,
        authProvider: 'google',
        isAdmin,
      });
    }
    
    const jwtToken = generateToken(user._id);
    setAuthCookie(res, jwtToken);
    
    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        address: user.address,
        phone: user.phone,
      },
      token: jwtToken,
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    return res.status(401).json({ error: 'Google authentication failed' });
  }
};

export const logout = (req, res) => {
  res.clearCookie('saajaviii_jwt');
  return res.json({ message: 'Logged out successfully' });
};

export const getMe = (req, res) => {
  return res.json({ user: req.user });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;

    await user.save();
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
};

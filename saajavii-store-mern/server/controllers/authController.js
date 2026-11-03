import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { OAuth2Client } from 'google-auth-library';
import sendEmail from '../utils/sendEmail.js';
import { welcomeTemplate, resetPasswordTemplate } from '../utils/emailTemplates.js';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'dummy_client_id');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026', {
    expiresIn: '7d',
  });
};

const setAuthCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('saajaviii_jwt', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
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

    // Send welcome email asynchronously without blocking registration response
    sendEmail({
      to: user.email,
      subject: 'Welcome to Saajavii Store',
      html: welcomeTemplate(user.name),
      text: `Welcome to Saajavii Store, ${user.name}! Thank you for creating an account with us.`,
    }).catch(err => console.error('Error sending welcome email:', err));

    return res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        address: user.address,
        phone: user.phone,
        savedAddresses: user.savedAddresses || [],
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
        savedAddresses: user.savedAddresses || [],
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
        savedAddresses: user.savedAddresses || [],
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
    const { name, phone, address, savedAddresses } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (savedAddresses !== undefined) user.savedAddresses = savedAddresses;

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

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Please provide an email address' });
    }

    const emailStr = email.trim().toLowerCase();
    const user = await User.findOne({ email: emailStr });

    // For security reasons, do not leak whether an email exists or not
    if (!user) {
      return res.json({ message: 'If an account exists with that email, a password reset link has been sent.' });
    }

    // Generate random 32-byte reset token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Hash token and store in database
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    // Set 15-minute expiration
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    // Construct reset link
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    // Send password reset email
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request - Saajavii Store',
      html: resetPasswordTemplate(user.name, resetUrl),
      text: `Hello ${user.name},\n\nYou requested a password reset. Please visit this link within 15 minutes to reset your password:\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    });

    return res.json({ message: 'If an account exists with that email, a password reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ error: 'Failed to process password reset request' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Hash the token from URL to compare against stored hash
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired password reset token' });
    }

    // Update password and clear reset token fields
    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.json({ message: 'Password reset successful. You can now log in with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
};


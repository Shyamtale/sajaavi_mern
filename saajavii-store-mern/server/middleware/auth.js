import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.saajaviii_jwt;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ error: 'Not authorized, no token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026');
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    // Auto-sync admin emails
    const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
    const isCurrentAdmin = adminEmails.includes(user.email.toLowerCase());
    if (user.isAdmin !== isCurrentAdmin) {
      user.isAdmin = isCurrentAdmin;
      await user.save();
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth Protection Middleware Error:', error);
    return res.status(401).json({ error: 'Not authorized, invalid token' });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ error: 'Access denied: Admin authorization required' });
  }
};

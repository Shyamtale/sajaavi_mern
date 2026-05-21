const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header (Bearer <token>)
      token = req.headers.authorization.split(' ')[1];

      // Decode token using signature logic
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026');

      // Mount user identity securely onto the active Request stream (dropping the password for safety)
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
        const isCurrentAdmin = adminEmails.includes(user.email.toLowerCase());
        if (user.isAdmin !== isCurrentAdmin) {
          user.isAdmin = isCurrentAdmin;
          await user.save();
        }
        req.user = user;
      }
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, cryptographic token signature failed.' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no identity token attached.' });
  }
};

module.exports = { protect };
